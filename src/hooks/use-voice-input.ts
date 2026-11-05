import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";

/**
 * Voice-to-text for the Arth AI composer, built on the browser Web Speech API.
 *
 * - Continuous recognition with interim and final results.
 * - Text the student already typed is preserved: it is captured as the base
 *   when listening starts, and recognition output is appended to it.
 * - The microphone AudioContext, analyser and stream are released as soon as
 *   listening ends (the analyser only feeds the Handoff Beam visual).
 * - No audio or transcript content is logged.
 */

type RecognitionResultEvent = {
  resultIndex: number;
  results: {
    length: number;
    [i: number]: {
      isFinal: boolean;
      [j: number]: { transcript: string };
    };
  };
};

type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

export type VoiceInput = {
  supported: boolean;
  listening: boolean;
  analyserRef: RefObject<AnalyserNode | null>;
  start: (baseText: string) => void;
  stop: () => void;
  cancel: () => void;
};

type SpeechRecognitionCtor = new () => RecognitionLike;

const getSpeechCtor = (): SpeechRecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

const getAudioContextCtor = (): (typeof AudioContext) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext || w.webkitAudioContext || null;
};

const join = (...parts: string[]) =>
  parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(" ");

export function useVoiceInput(opts: {
  lang?: string;
  onUpdate?: (text: string) => void;
  onEnd?: (text: string) => void;
  onCancel?: (baseText: string) => void;
} = {}): VoiceInput {
  const [supported] = useState<boolean>(() => !!getSpeechCtor());
  const [listening, setListening] = useState(false);

  const optsRef = useRef(opts);
  optsRef.current = opts;

  const recRef = useRef<RecognitionLike | null>(null);
  const activeRef = useRef(false);
  const manualEndRef = useRef(false);
  const cancelledRef = useRef(false);
  const baseRef = useRef("");
  const finalRef = useRef("");
  const interimRef = useRef("");

  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const releaseMic = useCallback(() => {
    analyserRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const ctx = audioCtxRef.current;
    audioCtxRef.current = null;
    if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
  }, []);

  const start = useCallback(
    (baseText: string) => {
      if (!supported || activeRef.current) return;
      const Ctor = getSpeechCtor();
      if (!Ctor) return;
      activeRef.current = true;
      manualEndRef.current = false;
      cancelledRef.current = false;
      baseRef.current = baseText;
      finalRef.current = "";
      interimRef.current = "";

      const rec: RecognitionLike = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = optsRef.current.lang || navigator.language || "en-IN";

      rec.onstart = () => setListening(true);

      rec.onresult = (e) => {
        let finals = "";
        let interim = "";
        // Rebuild from the full result list each event: the browser's result
        // array is authoritative, so this prevents duplicated words when
        // interim results graduate to final ones.
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          const t = r && r[0] ? r[0].transcript : "";
          if (!t) continue;
          if (r.isFinal) finals = join(finals, t);
          else interim = join(interim, t);
        }
        finalRef.current = finals;
        interimRef.current = interim;
        optsRef.current.onUpdate?.(join(baseRef.current, finals, interim));
      };

      rec.onerror = (e) => {
        const code = e?.error;
        if (code === "not-allowed" || code === "service-not-allowed") {
          toast.error("Microphone access is blocked", {
            description:
              "Allow microphone access for this site in your browser settings, then tap the mic again.",
          });
        } else if (code === "no-speech") {
          toast.message("Nothing was heard", {
            description: "Tap the microphone and try speaking again.",
          });
        } else if (code === "network") {
          toast.error("Speech service is unreachable", {
            description: "Check your internet connection and try again.",
          });
        } else if (code === "audio-capture") {
          toast.error("No microphone found", {
            description: "Connect a microphone, then tap the mic button again.",
          });
        }
        // "aborted" is expected when the student cancels, so it stays silent.
      };

      rec.onend = () => {
        activeRef.current = false;
        releaseMic();
        if (recRef.current === rec) recRef.current = null;
        if (manualEndRef.current) return;
        // Recognition can end on its own (silence, service limits). Preserve
        // everything transcribed so far, including trailing interim text.
        setListening(false);
        const text = join(baseRef.current, finalRef.current, interimRef.current);
        interimRef.current = "";
        optsRef.current.onEnd?.(text);
      };

      recRef.current = rec;
      try {
        rec.start();
      } catch {
        // Already started; ignore.
      }

      // Voice-reactive analyser for the Handoff Beam (best effort). If this
      // fails, recognition continues and the beam falls back procedurally.
      if (navigator.mediaDevices?.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            if (!activeRef.current) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            streamRef.current = stream;
            const Ctx = getAudioContextCtor();
            if (!Ctx) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            const ctx = new Ctx();
            audioCtxRef.current = ctx;
            const src = ctx.createMediaStreamSource(stream);
            const an = ctx.createAnalyser();
            an.fftSize = 256;
            an.smoothingTimeConstant = 0.7;
            src.connect(an);
            analyserRef.current = an;
          })
          .catch(() => {
            // Permission or device issue: recognition surfaces its own error.
          });
      }
    },
    [supported, releaseMic]
  );

  const stop = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    manualEndRef.current = true;
    try {
      recRef.current?.stop();
    } catch {
      // noop
    }
    recRef.current = null;
    releaseMic();
    setListening(false);
    const text = join(baseRef.current, finalRef.current, interimRef.current);
    interimRef.current = "";
    optsRef.current.onEnd?.(text);
  }, [releaseMic]);

  const cancel = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    manualEndRef.current = true;
    cancelledRef.current = true;
    try {
      recRef.current?.abort();
    } catch {
      // noop
    }
    recRef.current = null;
    releaseMic();
    setListening(false);
    finalRef.current = "";
    interimRef.current = "";
    optsRef.current.onCancel?.(baseRef.current);
  }, [releaseMic]);

  // Release everything if the component unmounts mid-session.
  useEffect(
    () => () => {
      activeRef.current = false;
      try {
        recRef.current?.abort();
      } catch {
        // noop
      }
      releaseMic();
    },
    [releaseMic]
  );

  return { supported, listening, analyserRef, start, stop, cancel };
}
