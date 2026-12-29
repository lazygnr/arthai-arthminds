import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Emblem } from "@/components/Emblem";
import { Play, Pause, RotateCcw, Snowflake, Flame, Target, Circle, Waves, Sprout, Hourglass } from "lucide-react";
import { notifyFocusComplete, triggerHaptic } from "@/lib/native";

type Theme = "ice" | "bonfire" | "goal" | "ring" | "ocean" | "tree" | "hourglass";
const THEME_KEY = "arth.timer.theme";
const STREAK_KEY = "arth.timer.streak";
const GOAL_KEY = "arth.timer.goalMin";
const TODAY_KEY = "arth.timer.todayMin";
const TODAY_DATE_KEY = "arth.timer.todayDate";

const SESSION = 25 * 60; // 25 min focus

function fmt(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const sec = (s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}
function todayStr() { return new Date().toISOString().slice(0, 10); }

export default function Timer() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(THEME_KEY) as Theme) || "ring");
  const [remaining, setRemaining] = useState(SESSION);
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState(new Date());
  const [streak, setStreak] = useState<number>(() => Number(localStorage.getItem(STREAK_KEY) || 0));
  const [goalMin] = useState<number>(() => Number(localStorage.getItem(GOAL_KEY) || 120));
  const [todayMin, setTodayMin] = useState<number>(() => {
    if (localStorage.getItem(TODAY_DATE_KEY) !== todayStr()) return 0;
    return Number(localStorage.getItem(TODAY_KEY) || 0);
  });
  const tickRef = useRef<number | null>(null);

  useEffect(() => { localStorage.setItem(THEME_KEY, theme); }, [theme]);
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          // session complete
          const newToday = Math.min(goalMin, todayMin + 25);
          setTodayMin(newToday);
          localStorage.setItem(TODAY_KEY, String(newToday));
          localStorage.setItem(TODAY_DATE_KEY, todayStr());
          const newStreak = streak + 1;
          setStreak(newStreak);
          localStorage.setItem(STREAK_KEY, String(newStreak));
          void triggerHaptic("success");
          void notifyFocusComplete();
          return SESSION;
        }
        return r - 1;
      });
    }, 1000);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [running, streak, todayMin, goalMin]);

  const pct = useMemo(() => (SESSION - remaining) / SESSION, [remaining]);
  const goalPct = Math.min(1, todayMin / goalMin);

  const themes: { id: Theme; label: string; icon: any }[] = [
    { id: "ring", label: "Focus Ring", icon: Circle },
    { id: "ice", label: "Ice Cube", icon: Snowflake },
    { id: "bonfire", label: "Bonfire", icon: Flame },
    { id: "ocean", label: "Ocean", icon: Waves },
    { id: "tree", label: "Tree", icon: Sprout },
    { id: "hourglass", label: "Hourglass", icon: Hourglass },
    { id: "goal", label: "Goal Meter", icon: Target },
  ];

  return (
    <div className="container max-w-3xl py-10">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Arth Focus</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {now.toLocaleString([], { weekday: "long", hour: "2-digit", minute: "2-digit" })} · {streak} sessions
          </p>
        </div>
        <Emblem size={48} />
      </header>

      <div className="rounded-3xl border hairline bg-card/60 backdrop-blur p-10 text-center">
        <div className="mx-auto" style={{ width: 240, height: 240 }}>
          {theme === "ring" && <RingVisual pct={pct} />}
          {theme === "ice" && <IceVisual pct={pct} />}
          {theme === "bonfire" && <BonfireVisual pct={pct} />}
          {theme === "ocean" && <OceanVisual pct={pct} />}
          {theme === "tree" && <TreeVisual pct={pct} />}
          {theme === "hourglass" && <HourglassVisual pct={pct} />}
          {theme === "goal" && <GoalVisual pct={goalPct} />}
        </div>
        <div className="mt-6 font-display text-5xl tabular-nums tracking-tight">{fmt(remaining)}</div>
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mt-2">25-minute deep focus</p>

        <div className="mt-6 flex items-center justify-center gap-2">
          <Button onClick={() => { void triggerHaptic("medium"); setRunning((r) => !r); }} className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">
            {running ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Start</>}
          </Button>
          <Button variant="outline" onClick={() => { void triggerHaptic("light"); setRunning(false); setRemaining(SESSION); }}>
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
        </div>

        <div className="mt-6 text-xs text-muted-foreground">
          Today: <span className="text-foreground tabular-nums">{todayMin}</span> / {goalMin} min
        </div>
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Visual theme</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`rounded-xl border p-3 text-left transition-colors ${theme === t.id ? "border-primary/60 bg-primary/5" : "border-border/60 hover:bg-card/70"}`}
            >
              <t.icon className="h-4 w-4 text-primary mb-2" strokeWidth={1.75} />
              <div className="text-sm font-medium">{t.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RingVisual({ pct }: { pct: number }) {
  const r = 100, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <circle cx="120" cy="120" r={r} stroke="hsl(var(--border))" strokeWidth="3" fill="none" />
      <circle cx="120" cy="120" r={r} stroke="hsl(var(--primary))" strokeWidth="3" fill="none"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round"
        transform="rotate(-90 120 120)" style={{ transition: "stroke-dashoffset 1s linear" }} />
    </svg>
  );
}

function IceVisual({ pct }: { pct: number }) {
  const remainingFrac = 1 - pct;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <defs>
        <linearGradient id="ice" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="hsl(190 80% 80%)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="hsl(200 70% 50%)" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <rect x="60" y={60 + (1 - remainingFrac) * 120} width="120" height={remainingFrac * 120}
        rx="14" fill="url(#ice)" style={{ transition: "all 1s linear" }} />
      <rect x="60" y="60" width="120" height="120" rx="14" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
    </svg>
  );
}

function BonfireVisual({ pct }: { pct: number }) {
  const intensity = 1 - pct;
  const flameH = 80 + intensity * 60;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <defs>
        <radialGradient id="flame" cx="0.5" cy="1" r="1">
          <stop offset="0%" stopColor="hsl(20 100% 60%)" />
          <stop offset="60%" stopColor="hsl(35 100% 55%)" stopOpacity="0.7" />
          <stop offset="100%" stopColor="hsl(50 100% 60%)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy={200 - flameH / 2} rx={50 * intensity + 20} ry={flameH / 2}
        fill="url(#flame)" style={{ transition: "all 1s linear" }} />
      <rect x="80" y="200" width="80" height="10" rx="3" fill="hsl(25 40% 30%)" />
    </svg>
  );
}

function OceanVisual({ pct }: { pct: number }) {
  const level = 200 - pct * 120;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <defs>
        <linearGradient id="sea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.55" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.15" />
        </linearGradient>
        <clipPath id="bowl"><circle cx="120" cy="120" r="100" /></clipPath>
      </defs>
      <circle cx="120" cy="120" r="100" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
      <g clipPath="url(#bowl)">
        <path
          d={`M-20 ${level} q 40 -14 80 0 t 80 0 t 80 0 t 80 0 V 240 H -20 Z`}
          fill="url(#sea)"
          style={{ transition: "all 1s linear" }}
        />
      </g>
    </svg>
  );
}

function TreeVisual({ pct }: { pct: number }) {
  const h = 20 + pct * 90;
  const crown = 8 + pct * 42;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <line x1="40" y1="210" x2="200" y2="210" stroke="hsl(var(--border))" strokeWidth="1.5" />
      <rect x="117" y={210 - h} width="6" height={h} rx="3" fill="hsl(25 30% 38%)" style={{ transition: "all 1s linear" }} />
      <circle cx="120" cy={210 - h} r={crown} fill="hsl(var(--primary) / 0.35)" stroke="hsl(var(--primary) / 0.6)" strokeWidth="1.5"
        style={{ transition: "all 1s linear" }} />
    </svg>
  );
}

function HourglassVisual({ pct }: { pct: number }) {
  const top = 60 * (1 - pct);
  const bottom = 60 * pct;
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <path d="M70 40 H170 L128 120 L170 200 H70 L112 120 Z" fill="none" stroke="hsl(var(--border))" strokeWidth="2" />
      <rect x="80" y={100 - top} width="80" height={top} fill="hsl(var(--secondary) / 0.7)" style={{ transition: "all 1s linear" }} />
      <rect x="82" y={200 - bottom} width="76" height={bottom} fill="hsl(var(--secondary) / 0.55)" style={{ transition: "all 1s linear" }} />
    </svg>
  );
}

function GoalVisual({ pct }: { pct: number }) {
  return (
    <svg viewBox="0 0 240 240" className="w-full h-full">
      <rect x="20" y="110" width="200" height="20" rx="10" fill="hsl(var(--muted))" />
      <rect x="20" y="110" width={200 * pct} height="20" rx="10" fill="hsl(var(--primary))"
        style={{ transition: "width 1s linear" }} />
      <text x="120" y="160" textAnchor="middle" fill="hsl(var(--muted-foreground))"
        style={{ font: "600 14px ui-sans-serif" }}>{Math.round(pct * 100)}% of daily goal</text>
    </svg>
  );
}