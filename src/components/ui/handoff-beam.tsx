import { useEffect, useRef, type RefObject } from "react";

export type HandoffBeamState = "idle" | "listening" | "thinking" | "speaking";

/**
 * Arth A.I. Handoff Beam
 *
 * A calm, premium light that lives along the lower edge of the chat composer.
 * States: idle (resting light), listening (reacts to the student's microphone
 * via the supplied AnalyserNode), thinking (shimmer while Arth processes),
 * speaking (voice-reactive; only wire this when real voice playback exists).
 *
 * Palette: five-colour Arth beam palette (teal + warm gold) as specified for
 * this component. Kept local so global theming tokens stay untouched.
 */

const TEAL = [0.212, 0.812, 0.788]; // #36CFC9
const GOLD = [0.91, 0.714, 0.416]; // #E8B66A

interface HandoffBeamProps {
  state?: HandoffBeamState;
  analyserRef?: RefObject<AnalyserNode | null>;
  className?: string;
}

function mix(a: number[], b: number[], t: number): number[] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function rgba(c: number[], alpha: number): string {
  return `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(
    c[2] * 255
  )}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export default function HandoffBeam({
  state = "idle",
  analyserRef,
  className,
}: HandoffBeamProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<HandoffBeamState>(state);
  const ampRef = useRef(0);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const rafRef = useRef(0);
  const drawRef = useRef<((now: number) => void) | null>(null);

  stateRef.current = state;

  // Respect prefers-reduced-motion: a single static frame, no loop.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    const onChange = () => {
      reducedRef.current = mq.matches;
      if (reducedRef.current) drawRef.current?.(performance.now());
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Redraw the static frame when the state changes under reduced motion.
  useEffect(() => {
    if (reducedRef.current) drawRef.current?.(performance.now());
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 1;
    let H = 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let timeData = new Uint8Array(256);
    let freqData = new Uint8Array(128);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedRef.current) draw(performance.now());
    };

    const readInput = (t: number): { amp: number; bins: Uint8Array | null } => {
      const s = stateRef.current;
      const an = analyserRef?.current ?? null;
      if ((s === "listening" || s === "speaking") && an) {
        if (timeData.length !== an.fftSize) timeData = new Uint8Array(an.fftSize);
        if (freqData.length !== an.frequencyBinCount)
          freqData = new Uint8Array(an.frequencyBinCount);
        an.getByteTimeDomainData(timeData);
        an.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / timeData.length);
        return { amp: Math.min(1, rms * 3.4), bins: freqData };
      }
      // Procedural fallback so states stay meaningful without an analyser.
      if (s === "listening") {
        return {
          amp: Math.max(0, 0.16 + 0.16 * Math.abs(Math.sin(t * 2.2)) * (0.6 + 0.4 * Math.sin(t * 0.6))),
          bins: null,
        };
      }
      if (s === "thinking" || s === "speaking") return { amp: 0.3, bins: null };
      return { amp: 0, bins: null };
    };

    function draw(now: number) {
      const c = ctx!;
      const s = stateRef.current;
      const t = now / 1000;
      c.clearRect(0, 0, W, H);

      const { amp, bins } = readInput(t);
      ampRef.current += (amp - ampRef.current) * 0.18;
      const a = ampRef.current;

      let intensity = 0.3;
      let gold = 0;
      let gather = 0;
      let shimmer = false;
      if (s === "idle") {
        intensity = 0.26 + 0.07 * Math.sin(t * 0.9);
      } else if (s === "listening") {
        intensity = 0.42 + 0.55 * a;
        gold = 0.1 + 0.38 * a;
        gather = a;
      } else if (s === "thinking") {
        intensity = 0.5;
        gold = 0.08;
        gather = 0.35;
        shimmer = true;
      } else if (s === "speaking") {
        intensity = 0.42 + 0.55 * a;
        gold = 0.32 + 0.4 * a;
        gather = a * 0.6;
      }
      intensity = Math.max(0.08, Math.min(1, intensity));
      const color = mix(TEAL, GOLD, gold);

      // Soft haze rising from the bottom edge.
      const hazeTop = H * 0.45;
      const g = c.createLinearGradient(0, hazeTop, 0, H);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(0.75, rgba(color, 0.22 * intensity));
      g.addColorStop(1, rgba(color, 0.5 * intensity));
      c.fillStyle = g;
      c.fillRect(0, hazeTop, W, H - hazeTop);

      // Voice-reactive strands, mirrored around the centre.
      if (bins && (s === "listening" || s === "speaking")) {
        const n = bins.length;
        const mid = W / 2;
        const strandW = Math.max(2, W / 48);
        for (let x = 0; x < mid; x += strandW * 2) {
          const d = Math.abs(x - mid) / Math.max(1, mid);
          const bi = Math.min(n - 1, Math.round(d * (n * 0.55)));
          const b = bins[bi] / 255;
          const hgt = Math.max(1.5, b * (H * 0.5));
          const alpha = 0.35 * intensity * (0.35 + 0.65 * b);
          const sg = c.createLinearGradient(0, H - hgt, 0, H);
          sg.addColorStop(0, rgba(color, 0));
          sg.addColorStop(1, rgba(color, alpha));
          c.fillStyle = sg;
          c.fillRect(x, H - hgt, strandW, hgt);
          c.fillRect(W - x - strandW, H - hgt, strandW, hgt);
        }
      }

      // Thinking shimmer: a slow travelling glow.
      if (shimmer) {
        const cx = W * (0.5 + 0.42 * Math.sin(t * 1.1));
        const rg = c.createRadialGradient(cx, H, 0, cx, H, Math.max(60, W * 0.14));
        rg.addColorStop(0, rgba(mix(TEAL, GOLD, 0.15), 0.35 * intensity));
        rg.addColorStop(1, rgba(color, 0));
        c.fillStyle = rg;
        c.fillRect(0, 0, W, H);
      }

      // Core light line hugging the very bottom edge.
      c.fillStyle = rgba(mix(color, [1, 1, 1], 0.25), 0.75 * intensity);
      c.fillRect(0, H - 2.2, W, 2.2);

      // Gather: concentrate the light toward the centre as voice rises.
      if (gather > 0.01) {
        const edge = Math.max(0.05, 1 - gather * 0.85);
        c.globalCompositeOperation = "destination-in";
        const m = c.createLinearGradient(0, 0, W, 0);
        m.addColorStop(0, `rgba(0,0,0,${edge.toFixed(3)})`);
        m.addColorStop(0.5, "rgba(0,0,0,1)");
        m.addColorStop(1, `rgba(0,0,0,${edge.toFixed(3)})`);
        c.fillStyle = m;
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = "source-over";
      }
    }

    drawRef.current = draw;

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(canvas);
    const onVisibility = () => {
      visibleRef.current = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const loop = (now: number) => {
      if (visibleRef.current && !reducedRef.current) draw(now);
      rafRef.current = requestAnimationFrame(loop);
    };
    if (!reducedRef.current) rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      drawRef.current = null;
    };
  }, [analyserRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ display: "block" }}
    />
  );
}
