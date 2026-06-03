import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Sparkles, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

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
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streaming]);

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

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem)]">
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
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-8">
          {messages.length === 0 ? (
            <div className="text-center py-16">
              <h1 className="font-display text-3xl md:text-4xl font-semibold mb-2">How can I help, {(profile?.full_name || "friend").split(" ")[0]}?</h1>
              <p className="text-muted-foreground mb-8">Tutoring, notes, plans, and answers — for commerce.</p>
              <div className="grid sm:grid-cols-2 gap-2 max-w-xl mx-auto">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="text-left text-sm rounded-xl border border-border/60 bg-card p-3 hover:bg-card/70 transition-colors">{s}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
                  <div className={m.role === "user"
                    ? "max-w-[85%] rounded-2xl bg-primary/15 border border-primary/20 px-4 py-2.5"
                    : "max-w-[85%] prose prose-invert prose-sm prose-p:my-2 prose-pre:bg-muted prose-pre:border prose-pre:border-border"}>
                    {m.role === "user" ? <p className="m-0">{m.content}</p> : <ReactMarkdown>{m.content || "…"}</ReactMarkdown>}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-4">
          <div className="relative rounded-2xl border border-border/60 bg-card focus-within:border-primary/60 transition-colors">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask Arth anything about commerce…"
              className="min-h-[60px] max-h-[200px] resize-none border-0 bg-transparent focus-visible:ring-0 pr-14"
            />
            <Button onClick={() => send()} disabled={!input.trim() || streaming} size="icon" className="absolute bottom-2 right-2 h-9 w-9 bg-gradient-to-r from-primary to-secondary">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground font-mono mt-2 text-center">Conversations stored locally on this device.</p>
        </div>
      </div>
    </div>
  );
}