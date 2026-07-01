import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Paperclip, ArrowUp, Sparkles, FileText, Network, Presentation, ClipboardList, Newspaper, GraduationCap, CalendarDays, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Emblem } from "@/components/Emblem";

const SUGGESTIONS = [
  { icon: BookOpen, text: "Explain Financial Accounting" },
  { icon: Sparkles, text: "Generate Smart Notes" },
  { icon: FileText, text: "Analyze my PDF" },
  { icon: Network, text: "Create a Mind Map" },
  { icon: Presentation, text: "Build a PPT Outline" },
  { icon: ClipboardList, text: "Create a Mock Test" },
  { icon: Newspaper, text: "Explain today's business news" },
  { icon: GraduationCap, text: "Help me choose between CA and MBA" },
  { icon: CalendarDays, text: "Plan my study schedule" },
];

type Msg = { role: "user" | "assistant"; text: string };

const WELCOME: Msg = {
  role: "assistant",
  text:
    "Welcome to Arth AI 👋\n\nI'm here to help you understand commerce, simplify complex topics, generate notes, analyze documents, prepare for exams, explore careers, and stay updated with the latest business and finance news.\n\nWhat would you like to learn today?",
};

export function LandingChatPreview() {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [userCount, setUserCount] = useState(0);
  const [gateOpen, setGateOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    if (userCount >= 2) { setGateOpen(true); return; }
    setMessages((m) => [...m, { role: "user", text: t }]);
    setInput("");
    const next = userCount + 1;
    setUserCount(next);
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text:
            next >= 2
              ? "Great question. Create your Arth ID to continue this conversation with full context, saved history, and personalized guidance."
              : "Here's a quick take. For a complete answer with saved notes, mind maps, and follow ups tailored to your syllabus, create your Arth ID and continue in the full workspace.",
        },
      ]);
      if (next >= 2) setTimeout(() => setGateOpen(true), 400);
    }, 500);
  };

  return (
    <section className="border-t hairline relative">
      <div className="absolute inset-0 -z-10 opacity-60" style={{ background: "var(--gradient-glow)" }} />
      <div className="container py-24 md:py-32">
        {/* Intro */}
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="flex justify-center mb-8">
            <Emblem size={72} />
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.15 }} className="font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-balance">
            Arth AI
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.25 }} className="mt-4 text-lg md:text-xl text-foreground/85 text-balance">
            Built for commerce students. Designed to help you think ahead.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.4 }} className="mt-3 text-sm text-muted-foreground">
            Your personal commerce mentor, available whenever you need guidance.
          </motion.p>
        </div>

        {/* Chat card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.35 }}
          className="mt-14 max-w-3xl mx-auto"
        >
          <div className="rounded-3xl border hairline bg-card/60 backdrop-blur-xl shadow-[var(--shadow-elegant)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b hairline">
              <div className="flex items-center gap-3">
                <Emblem size={28} glow={false} />
                <div className="text-sm font-medium">Arth AI</div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Preview</span>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="px-6 py-8 space-y-6 max-h-[420px] overflow-y-auto">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
                    className={m.role === "user" ? "flex justify-end" : "flex gap-3 items-start"}>
                    {m.role === "assistant" && <Emblem size={28} glow={false} className="shrink-0 mt-1" />}
                    <div className={m.role === "user"
                      ? "max-w-[80%] rounded-2xl px-4 py-3 bg-primary text-primary-foreground text-sm leading-relaxed whitespace-pre-line"
                      : "max-w-[85%] text-sm leading-relaxed text-foreground/90 whitespace-pre-line"}>
                      {m.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Suggestions */}
              {messages.length === 1 && (
                <div className="pt-2">
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s, i) => (
                      <motion.button
                        key={s.text}
                        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 * i }}
                        onClick={() => send(s.text)}
                        className="group inline-flex items-center gap-2 rounded-full border hairline bg-background/60 px-3.5 py-1.5 text-xs text-foreground/80 hover:bg-card hover:text-foreground transition-colors"
                      >
                        <s.icon className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                        {s.text}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="px-4 pb-4">
              <form
                onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="flex items-center gap-2 rounded-2xl border hairline bg-background/70 px-3 py-2"
              >
                <button type="button" className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-colors" aria-label="Attach">
                  <Paperclip className="h-4 w-4" />
                </button>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Arth AI anything..."
                  className="flex-1 bg-transparent border-0 outline-none text-sm placeholder:text-muted-foreground py-2"
                />
                <button type="submit" aria-label="Send"
                  className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
                  disabled={!input.trim()}>
                  <ArrowUp className="h-4 w-4" />
                </button>
              </form>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Save your conversations, notes, and progress with an Arth ID.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Arth ID signup card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-10 max-w-3xl mx-auto"
        >
          <div className="rounded-3xl border hairline bg-card/60 backdrop-blur-xl p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-start gap-8">
              <div className="flex-1">
                <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Create your Arth ID</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-lg">
                  Create your personal learning workspace and access everything Arth AI has to offer.
                </p>
                <ul className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-foreground/85">
                  {[
                    "Save conversations",
                    "Generate and organize Arth Notes",
                    "Upload and analyze PDFs and documents",
                    "Track study streaks",
                    "Use Arth Timer",
                    "Access Career Hub",
                    "Continue learning across all your devices",
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 rounded-full bg-primary shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="md:w-64 flex flex-col gap-3">
                <Button asChild size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link to="/auth?mode=signup">Create Arth ID</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link to="/auth?mode=signup&provider=google">Continue with Google</Link>
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-1">
                  Already have an Arth ID? <Link to="/auth" className="text-foreground hover:underline">Sign In</Link>
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trust indicators */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border/60 border hairline rounded-2xl overflow-hidden max-w-6xl mx-auto">
          {[
            { t: "Smart Learning", d: "Understand concepts instead of memorizing them." },
            { t: "Document Intelligence", d: "Upload PDFs and ask questions instantly." },
            { t: "Personalized Workspace", d: "Everything you learn stays organized with your Arth ID." },
            { t: "Career Ready", d: "Explore career paths, opportunities, and resources built for commerce students." },
          ].map((c) => (
            <div key={c.t} className="bg-card p-6">
              <h4 className="font-display text-base font-semibold mb-2">{c.t}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>

        {/* Footer copy */}
        <div className="mt-24 text-center max-w-2xl mx-auto">
          <h3 className="font-display text-3xl md:text-5xl font-semibold tracking-[-0.03em] text-balance">
            Think Arth. Think Ahead.
          </h3>
          <p className="mt-4 text-base text-foreground/80">The Commerce Student Operating System.</p>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Built by Arth Minds to help commerce students learn smarter, stay informed, and build meaningful careers through intelligent guidance and accessible technology.
          </p>
        </div>
      </div>

      {/* Gate modal */}
      <Dialog open={gateOpen} onOpenChange={setGateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex justify-center mb-3"><Emblem size={48} /></div>
            <DialogTitle className="text-center font-display text-2xl">Continue your journey with Arth AI</DialogTitle>
            <DialogDescription className="text-center">
              Create your free Arth ID to unlock:
            </DialogDescription>
          </DialogHeader>
          <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-foreground/85 mx-auto">
            {["Saved conversations","Personalized learning","Arth Notes","PDF Intelligence","Arth Timer","Study streaks","Career Hub","Learning history"].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-primary" />{f}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2">
            <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/auth?mode=signup">Create Arth ID</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link to="/auth?mode=signup&provider=google">Continue with Google</Link>
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link to="/auth">Sign In</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}