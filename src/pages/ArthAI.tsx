import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Sparkles, Trash2, Copy, RefreshCw, Check, Mic, Square, Ban } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Emblem } from "@/components/Emblem";
import HandoffBeam, { type HandoffBeamState } from "@/components/ui/handoff-beam";
import { useVoiceInput } from "@/hooks/use-voice-input";
import { toast } from "sonner";

type Msg = { role: "user" | "assistant"; content: string };
const KEY = "arth.chat.history";

const suggestions = [
  "Explain the matching principle with an example",
  "Summarize GST input tax credit rules",
  "Create a 30-day study plan for CA Foundation",
  "Generate 5 MCQs on financial statements",
];

export default function ArthAI() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Msg[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streaming]);

  // Voice input: transcription lands in the existing input; never auto-sends.
  const [voiceStatus, setVoiceStatus] = useState("");
  const voice = useVoiceInput({
    onUpdate: (text) => setInput(text),
    onEnd: (text) => {
      setInput(text);
      setVoiceStatus("Voice input stopped. Review or edit the transcription, then press Send.");
    },
    onCancel: (base) => {
      setInput(base);
      setVoiceStatus("Voice input cancelled.");
    },
  });
  const startVoice = () => {
    if (!voice.supported) {
      toast.message("Voice input isn't available in this browser", {
        description: "Try Chrome, Edge or Safari. Typing works everywhere.",
      });
      return;
    }
    setVoiceStatus("Listening. Speak now.");
    voice.start(input);
  };
  const beamState: HandoffBeamState = voice.listening
    ? "listening"
    : streaming
      ? "thinking"
      : "idle";

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setStreaming(true);

    // load memories if enabled
    let memories: { key: string; value: string }[] = [];
    if (profile?.memory_enabled) {
      const { data } = await supabase.from("memories").select("key,value").limit(20);
      memories = data || [];
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: next,
          profile: {
            full_name: profile?.full_name, degree: profile?.degree, semester: profile?.semester,
            career_goal: profile?.career_goal, interests: profile?.interests, study_style: profile?.study_style,
            ai_personality: profile?.ai_personality, ai_custom_instructions: profile?.ai_custom_instructions,
          },
          memories,
        }),
      });
      if (!res.ok || !res.body) throw new Error(`Chat error ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      setMessages((m) => [...m, { role: "assistant", content: "" }]);
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const obj = JSON.parse(payload);
            const delta = obj.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMessages((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", content: acc }; return c; });
            }
          } catch { /* ignore */ }
        }
      }
    } catch (e: any) {
      setMessages((m) => [...m, { role: "assistant", content: `⚠️ ${e.message || "Something went wrong"}` }]);
    } finally {
      setStreaming(false);
    }
  };

  const clear = () => { setMessages([]); localStorage.removeItem(KEY); };

  const copyMsg = async (text: string, i: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(i);
      setTimeout(() => setCopiedIdx((c) => (c === i ? null : c)), 1500);
    } catch { toast.error("Couldn't copy"); }
  };

  const regenerate = async () => {
    if (streaming) return;
    // find last user message, drop trailing assistant, re-send
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") { lastUserIdx = i; break; }
    }
    if (lastUserIdx === -1) return;
    const trimmed = messages.slice(0, lastUserIdx);
    const lastUser = messages[lastUserIdx].content;
    setMessages(trimmed);
    await new Promise((r) => setTimeout(r, 0));
    send(lastUser);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-3rem)]">
      <div className="border-b border-border/50 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-display font-semibold">Arth AI</span>
          <span className="text-xs text-muted-foreground font-mono">commerce mentor</span>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clear}><Trash2 className="h-3.5 w-3.5" /> Clear</Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[46rem] mx-auto px-4 md:px-8 py-10">
          {messages.length === 0 ? (
            <div className="py-10 md:py-14">
              <div className="flex flex-col items-center text-center mb-10">
                <Emblem size={72} />
                <h1 className="mt-6 font-display text-3xl md:text-4xl font-semibold tracking-tight text-balance">
                  Welcome to Arth A.I
                </h1>
                <p className="mt-2 text-base md:text-lg text-foreground/80">Your personal commerce mentor.</p>
              </div>

              <div className="max-w-xl mx-auto rounded-2xl border hairline bg-card/60 backdrop-blur p-6 md:p-7 text-center">
                <p className="text-sm md:text-[15px] text-foreground/85 leading-relaxed">
                  I can help you learn concepts, generate notes, analyze documents, prepare for exams, explore careers, and stay updated with business and finance.
                </p>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                  Create your Arth ID to personalize your experience and unlock a smarter learning journey.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                  {!profile && (
                    <Button asChild className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">
                      <Link to="/auth?mode=signup">Create Arth ID</Link>
                    </Button>
                  )}
                  <Button variant="outline" className="border-border/60" onClick={() => document.querySelector<HTMLTextAreaElement>("textarea")?.focus()}>
                    {profile ? "Start a conversation" : "Continue as Guest"}
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/about">Learn More</Link>
                  </Button>
                </div>
              </div>

              <div className="mt-10">
                <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground text-center mb-3">Try asking</p>
                <div className="grid sm:grid-cols-2 gap-2 max-w-xl mx-auto">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => send(s)} className="text-left text-sm rounded-xl border border-border/60 bg-card p-3 hover:bg-card/70 transition-colors">{s}</button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {messages.map((m, i) => {
                const isUser = m.role === "user";
                const isLastAssistant = !isUser && i === messages.length - 1;
                const showShimmer = isLastAssistant && streaming && !m.content;
                return (
                  <div key={i} className={isUser ? "flex justify-end animate-fade-in" : "group animate-fade-in"}>
                    {isUser ? (
                      <div className="max-w-[85%] rounded-2xl bg-primary/10 border border-primary/15 px-4 py-2.5 text-[15px] leading-relaxed">
                        <p className="m-0 whitespace-pre-wrap">{m.content}</p>
                      </div>
                    ) : (
                      <div>
                        {showShimmer ? (
                          <p className="text-sm text-muted-foreground animate-pulse">Thinking…</p>
                        ) : (
                          <div className="prose prose-invert max-w-none prose-sm md:prose-base prose-headings:font-display prose-headings:tracking-tight prose-p:leading-[1.75] prose-p:my-3 prose-li:my-1 prose-pre:bg-muted/70 prose-pre:border prose-pre:border-border/60 prose-pre:rounded-xl prose-code:text-primary prose-code:before:content-none prose-code:after:content-none prose-a:text-primary hover:prose-a:text-primary/80">
                            <ReactMarkdown>{m.content}</ReactMarkdown>
                          </div>
                        )}
                        {!showShimmer && m.content && (
                          <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                              onClick={() => copyMsg(m.content, i)}
                            >
                              {copiedIdx === i ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              <span className="ml-1">{copiedIdx === i ? "Copied" : "Copy"}</span>
                            </Button>
                            {isLastAssistant && !streaming && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                                onClick={regenerate}
                              >
                                <RefreshCw className="h-3 w-3" /> <span className="ml-1">Regenerate</span>
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-4">
          <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card focus-within:border-primary/60 transition-colors">
            {/* Handoff Beam: subtle light along the lower edge; never interactive. */}
            <HandoffBeam
              state={beamState}
              analyserRef={voice.analyserRef}
              className="pointer-events-none absolute inset-x-0 bottom-0 left-0 h-10 w-full"
            />
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={voice.listening ? "Listening, speak now" : "Ask Arth anything about commerce…"}
              aria-label="Message to Arth AI"
              className="relative z-10 min-h-[60px] max-h-[200px] resize-none border-0 bg-transparent focus-visible:ring-0 pr-24"
            />
            <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={voice.listening ? voice.stop : startVoice}
                aria-label={voice.listening ? "Stop listening" : "Start voice input"}
                title={voice.listening ? "Stop listening" : "Voice input"}
                className={
                  voice.listening
                    ? "h-9 w-9 bg-primary text-primary-foreground hover:bg-primary/90"
                    : "h-9 w-9 text-muted-foreground hover:text-foreground"
                }
              >
                {voice.listening ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button
                onClick={() => send()}
                disabled={!input.trim() || streaming || voice.listening}
                size="icon"
                aria-label="Send message"
                className="h-9 w-9 bg-gradient-to-r from-primary to-secondary"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {voice.listening && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                Listening
              </span>
              <button
                type="button"
                onClick={voice.stop}
                className="font-medium text-primary hover:underline"
              >
                Stop listening
              </button>
              <button
                type="button"
                onClick={voice.cancel}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                aria-label="Cancel voice input"
              >
                <Ban className="h-3 w-3" /> Cancel
              </button>
              <span className="hidden opacity-70 sm:inline">
                Speech is transcribed by your browser's speech service
              </span>
            </div>
          )}
          <p className="text-[10px] text-muted-foreground font-mono mt-2 text-center">Conversations stored locally on this device.</p>
          <p aria-live="polite" className="sr-only">{voiceStatus}</p>
        </div>
      </div>
    </div>
  );
}