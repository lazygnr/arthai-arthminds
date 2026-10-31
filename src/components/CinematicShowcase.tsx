import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight, Brain, Briefcase, CheckCircle2, FileText, Network, Notebook, TimerReset,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Emblem } from "@/components/Emblem";
import { useIsMobile } from "@/hooks/use-mobile";

const STAGE_MS = 2600;

const FEATURES = [
  { key: "tutor",   label: "Arth AI Tutor",    icon: Brain,      tag: "A commerce mentor that explains, quizzes and remembers your syllabus." },
  { key: "notes",   label: "Arth Notes",       icon: Notebook,   tag: "Write, summarize and turn any topic into revision sheets and flashcards." },
  { key: "pdf",     label: "PDF Intelligence", icon: FileText,   tag: "Drop a PDF, ask questions, and get answers with exact page citations." },
  { key: "mindmap", label: "Mind Maps",        icon: Network,    tag: "See concepts as living structures you can expand and export." },
  { key: "timer",   label: "Arth Timer",       icon: TimerReset, tag: "Pomodoro and deep work sessions built for long study marathons." },
  { key: "career",  label: "Career Hub",       icon: Briefcase,  tag: "Roadmaps for CA, CMA, CS, MBA, banking and fintech, stage by stage." },
] as const;

type FeatureKey = (typeof FEATURES)[number]["key"];

/* ---------- Shared screen primitives (inverted surfaces) ---------- */

const Bar = ({ w, a = 0.14, h = "h-1.5" }: { w: string; a?: number; h?: string }) => (
  <div className={`${h} rounded-full`} style={{ width: w, background: `hsl(var(--background) / ${a})` }} />
);

const Chip = ({ children, active = false }: { children: ReactNode; active?: boolean }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider"
    style={active
      ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
      : { background: "hsl(var(--background) / 0.08)", color: "hsl(var(--background) / 0.7)" }}
  >
    {children}
  </span>
);

const screenCls = "absolute inset-0 flex flex-col justify-center gap-3 p-5 sm:p-7 text-[hsl(var(--background))]";
const enter = { opacity: 0, y: 12, scale: 0.985 };
const centered = { opacity: 1, y: 0, scale: 1 };
const exitState = { opacity: 0, y: -10, scale: 0.99 };
const stageMotion = { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const };

/* ---------- Feature screens ---------- */

function TutorScreen() {
  return (
    <div className={screenCls}>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: "hsl(var(--primary))" }} />
        <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Arth AI Tutor</span>
      </div>
      <div className="ml-auto max-w-[78%] rounded-2xl px-3.5 py-2 text-[11px] leading-snug"
        style={{ background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }}>
        Explain depreciation in one minute.
      </div>
      <div className="max-w-[88%] space-y-2 rounded-2xl rounded-tl-md px-3.5 py-3"
        style={{ background: "hsl(var(--background) / 0.07)" }}>
        <Bar w="92%" /><Bar w="78%" /><Bar w="55%" a={0.1} />
      </div>
      <div className="flex gap-2"><Chip active>Saved to Arth Notes</Chip><Chip>Ask a follow up</Chip></div>
    </div>
  );
}

function NotesScreen() {
  return (
    <div className={screenCls}>
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-semibold">Financial Accounting · Ch 4</span>
        <Chip>Auto summary</Chip>
      </div>
      <div className="space-y-2.5">
        <Bar w="88%" /><Bar w="72%" /><Bar w="80%" a={0.09} />
        <Bar w="64%" a={0.09} />
      </div>
      <div className="flex gap-2"><Chip active>Revision sheet</Chip><Chip>Flashcards</Chip><Chip>Key points</Chip></div>
    </div>
  );
}

function PdfScreen() {
  return (
    <div className={screenCls}>
      <div className="flex items-center gap-2">
        <FileText className="h-3.5 w-3.5" style={{ color: "hsl(var(--primary))" }} />
        <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">GST Act · 46 pages</span>
      </div>
      <div className="flex-1 space-y-2.5 rounded-xl p-4" style={{ background: "hsl(var(--background) / 0.06)" }}>
        <Bar w="40%" h="h-2" a={0.35} />
        <Bar w="94%" /><Bar w="86%" /><Bar w="90%" a={0.5} /><Bar w="58%" a={0.09} />
      </div>
      <div className="flex gap-2"><Chip active>Source · Page 12</Chip><Chip>Highlight</Chip><Chip>Summarize</Chip></div>
    </div>
  );
}

function MindMapScreen() {
  return (
    <div className={screenCls}>
      <div className="flex items-center gap-2">
        <Network className="h-3.5 w-3.5" style={{ color: "hsl(var(--primary))" }} />
        <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Mind Maps</span>
      </div>
      <svg viewBox="0 0 220 96" className="w-full flex-1">
        {[
          [58, 18], [58, 48], [58, 78], [172, 48],
        ].map(([x, y], i) => (
          <line key={i} x1="122" y1="48" x2={x} y2={y} stroke="hsl(var(--background) / 0.25)" strokeWidth="1" />
        ))}
        <rect x="94" y="40" width="56" height="16" rx="8" fill="hsl(var(--primary))" />
        <text x="122" y="51" textAnchor="middle" fontSize="7" fill="hsl(var(--primary-foreground))" fontFamily="ui-sans-serif">Balance Sheet</text>
        {[
          ["Assets", 58, 18], ["Liabilities", 58, 48], ["Equity", 58, 78], ["Ratios", 172, 48],
        ].map(([label, x, y], i) => (
          <g key={i}>
            <rect x={Number(x) - 22} y={Number(y) - 7} width="44" height="14" rx="7" fill="hsl(var(--background) / 0.08)" stroke="hsl(var(--background) / 0.2)" strokeWidth="0.5" />
            <text x={x} y={Number(y) + 2.5} textAnchor="middle" fontSize="6.5" fill="hsl(var(--background) / 0.75)" fontFamily="ui-sans-serif">{label}</text>
          </g>
        ))}
      </svg>
      <div className="flex gap-2"><Chip active>Expand branch</Chip><Chip>Export</Chip></div>
    </div>
  );
}

function TimerScreen() {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className={`${screenCls} items-center text-center`}>
      <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Arth Timer · Deep Work</span>
      <div className="relative">
        <svg width="104" height="104" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="hsl(var(--background) / 0.1)" strokeWidth="4" />
          <circle cx="40" cy="40" r={r} fill="none" stroke="hsl(var(--primary))" strokeWidth="4"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * 0.28}
            transform="rotate(-90 40 40)" />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-lg font-semibold tracking-tight">25:00</span>
        </div>
      </div>
      <div className="flex gap-2"><Chip active>Session 2 of 4</Chip><Chip>Streak · 12 days</Chip></div>
    </div>
  );
}

function CareerScreen() {
  const steps = [
    { t: "CA Foundation", s: "Cleared" },
    { t: "CA Intermediate", s: "In progress" },
    { t: "Articleship", s: "Upcoming" },
    { t: "CA Final", s: "Planned" },
  ];
  return (
    <div className={screenCls}>
      <div className="flex items-center gap-2">
        <Briefcase className="h-3.5 w-3.5" style={{ color: "hsl(var(--primary))" }} />
        <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">Career Hub</span>
      </div>
      <div className="space-y-2.5">
        {steps.map((s, i) => (
          <div key={s.t} className="flex items-center gap-2.5">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full"
              style={i <= 1
                ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
                : { background: "hsl(var(--background) / 0.08)", color: "hsl(var(--background) / 0.5)" }}>
              {i <= 1 ? <CheckCircle2 className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full" style={{ background: "currentColor" }} />}
            </span>
            <span className="text-[11px] font-medium">{s.t}</span>
            <span className="ml-auto text-[9px] font-mono uppercase tracking-wider opacity-50">{s.s}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2"><Chip active>Six month plan</Chip><Chip>Skills</Chip></div>
    </div>
  );
}

const SCREENS: Record<FeatureKey, () => ReactNode> = {
  tutor: TutorScreen,
  notes: NotesScreen,
  pdf: PdfScreen,
  mindmap: MindMapScreen,
  timer: TimerScreen,
  career: CareerScreen,
};

/* ---------- Device frames ---------- */

function LaptopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-3xl select-none" style={{ perspective: "1200px" }}>
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
        {/* Lid */}
        <div className="mx-auto w-[92%] rounded-t-[1.1rem] border border-white/10 p-1.5 pb-0 shadow-[var(--shadow-elegant)]"
          style={{ background: "hsl(var(--foreground))" }}>
          {/* Camera notch bar */}
          <div className="flex justify-center py-1.5">
            <div className="h-1 w-10 rounded-full" style={{ background: "hsl(var(--background) / 0.12)" }} />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-b-[0.7rem]"
            style={{ background: "hsl(var(--foreground))", color: "hsl(var(--background))" }}>
            {children}
          </div>
        </div>
        {/* Base */}
        <div className="relative mx-auto h-3.5 w-full rounded-b-[1.1rem] rounded-t-sm"
          style={{ background: "hsl(var(--foreground) / 0.92)" }}>
          <div className="absolute left-1/2 top-0 h-1.5 w-24 -translate-x-1/2 rounded-b-md"
            style={{ background: "hsl(var(--background) / 0.12)" }} />
        </div>
      </motion.div>
    </div>
  );
}

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-[248px] sm:w-[280px] select-none" style={{ perspective: "1200px" }}>
      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
        <div className="rounded-[2.4rem] border border-white/10 p-2 shadow-[var(--shadow-elegant)]"
          style={{ background: "hsl(var(--foreground))" }}>
          <div className="relative aspect-[9/18.5] overflow-hidden rounded-[1.9rem]"
            style={{ background: "hsl(var(--foreground))", color: "hsl(var(--background))" }}>
            {/* Dynamic island */}
            <div className="absolute left-1/2 top-2 z-20 h-4 w-14 -translate-x-1/2 rounded-full"
              style={{ background: "hsl(var(--background) / 0.14)" }} />
            {/* Status row */}
            <div className="absolute inset-x-0 top-2.5 z-10 flex items-center justify-between px-5 text-[8px] font-medium opacity-70">
              <span>9:41</span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-3 rounded-[2px]" style={{ background: "hsl(var(--background) / 0.4)" }} />
                <span className="h-2 w-4 rounded-[3px] border" style={{ borderColor: "hsl(var(--background) / 0.4)" }} />
              </span>
            </div>
            <div className="absolute inset-0 pt-8">{children}</div>
          </div>
        </div>
        {/* Side buttons */}
        <div className="absolute -right-[3px] top-24 h-10 w-[3px] rounded-r-md" style={{ background: "hsl(var(--foreground))" }} />
        <div className="absolute -left-[3px] top-20 h-6 w-[3px] rounded-l-md" style={{ background: "hsl(var(--foreground))" }} />
      </motion.div>
    </div>
  );
}

/* ---------- Main component ---------- */

export function CinematicShowcase() {
  const reduced = useReducedMotion() ?? false;
  const isMobile = useIsMobile();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-15% 0px" });

  const [stage, setStage] = useState(0);
  const [started, setStarted] = useState(false);
  const [manual, setManual] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduced) { setDone(true); return; }
    if (inView) setStarted(true);
  }, [inView, reduced]);

  useEffect(() => {
    if (!started || manual) return;
    const t = window.setInterval(() => {
      setStage((s) => {
        const next = (s + 1) % FEATURES.length;
        if (next === 0) setDone(true);
        return next;
      });
    }, STAGE_MS);
    return () => window.clearInterval(t);
  }, [started, manual]);

  const pick = (i: number) => {
    setManual(true);
    setStage(i);
  };

  const Active = SCREENS[FEATURES[stage].key];
  const feature = FEATURES[stage];

  return (
    <section ref={sectionRef} className="border-t hairline relative overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-60" style={{ background: "var(--gradient-glow)" }} />

      {/* Product introduction */}
      <div className="container pt-24 md:pt-32">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="flex justify-center mb-8">
            <Emblem size={72} />
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.15 }}
            className="font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-balance">
            Arth AI
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.25 }}
            className="mt-4 text-lg md:text-xl text-foreground/85 text-balance">
            Built for commerce students. Designed to help you think ahead.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-3 text-sm text-muted-foreground">
            One workspace. Six capabilities. Watch them come alive.
          </motion.p>
        </div>
      </div>

      {/* Device showcase */}
      <div className="container mt-14 md:mt-20 pb-4">
        <div
          className="absolute inset-x-0 top-1/3 -z-10 h-[480px] opacity-40 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, hsl(var(--primary) / 0.16), transparent 65%)" }}
        />

        {isMobile ? <PhoneFrame><Active /></PhoneFrame> : <LaptopFrame><Active /></LaptopFrame>}

        {/* Caption + feature chips */}
        <div className="mt-10 max-w-2xl mx-auto text-center min-h-[5.5rem]">
          <AnimatePresence mode="wait">
            <motion.div key={feature.key}
              initial={{ opacity: 0, y: 8 }} animate={centered} exit={exitState} transition={stageMotion}>
              <h3 className="font-display text-xl md:text-2xl font-semibold tracking-tight">{feature.label}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{feature.tag}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {FEATURES.map((f, i) => (
              <button key={f.key} onClick={() => pick(i)} aria-pressed={i === stage}
                className="inline-flex items-center gap-2 rounded-full border hairline px-3.5 py-1.5 text-xs transition-all"
                style={i === stage
                  ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))", borderColor: "transparent" }
                  : { background: "hsl(var(--card) / 0.5)", color: "hsl(var(--foreground) / 0.7)" }}>
                <f.icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Final transition: Arth ID registration */}
      <div className="container mt-14 md:mt-20 pb-24 md:pb-32">
        <motion.div
          initial={false}
          animate={done ? { opacity: 1, scale: 1 } : { opacity: 0.3, scale: 0.985 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative max-w-3xl mx-auto"
        >
          {done && (
            <div className="absolute -inset-3 -z-10 rounded-[2rem] pointer-events-none"
              style={{ background: "radial-gradient(ellipse at center, hsl(var(--primary) / 0.18), transparent 70%)" }} />
          )}
          <div className="rounded-3xl border hairline bg-card/60 backdrop-blur-xl p-8 md:p-10">
            <div className="text-center">
              <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Create your Arth ID</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-lg mx-auto">
                Create your personal learning workspace and access everything Arth AI has to offer.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-[var(--shadow-elegant)]">
                  <Link to="/auth?mode=signup">Create Arth ID <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/auth?mode=signup&provider=google">Continue with Google</Link>
                </Button>
              </div>
              <p className="mt-5 text-center text-xs text-muted-foreground">
                Already have an Arth ID? <Link to="/auth" className="text-foreground hover:underline">Sign In</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
