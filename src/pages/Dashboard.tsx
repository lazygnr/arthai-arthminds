import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import {
  MessageCircle, Notebook, TimerReset, Briefcase,
  ArrowUpRight, Flame, Clock3, FileText, Sparkles,
} from "lucide-react";

export default function Dashboard() {
  const { profile } = useAuth();
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = (profile?.full_name || "there").split(" ")[0];

  useEffect(() => {
    supabase.from("notes").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(3)
      .then(({ data }) => setRecentNotes(data || []));
  }, []);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-12 md:py-16 space-y-14 animate-fade-in">
      {/* Greeting */}
      <header>
        <p className="text-eyebrow">{today}</p>
        <h1 className="text-display font-semibold mt-3 text-balance">
          {greet}, <span className="text-muted-foreground/80">{first}.</span>
        </h1>
        <p className="text-muted-foreground mt-3 text-[15px] measure text-pretty">
          A calm space to think, learn and build. Start where you left off, or ask Arth anything.
        </p>
      </header>

      {/* Today's focus — primary CTA */}
      <section>
        <SectionLabel>Today</SectionLabel>
        <Link
          to="/app/ai"
          className="mt-3 flex items-center gap-4 rounded-lg border hairline bg-card px-5 py-4 transition-base hover:border-primary/30 hover:bg-card/80 group"
        >
          <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/10 text-primary">
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-medium">Ask Arth anything</div>
            <div className="text-xs text-muted-foreground mt-0.5 truncate">
              Explain a concept, summarise a chapter, or plan your day.
            </div>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground/70 border hairline rounded px-1.5 py-0.5">⌘ K</kbd>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-fast" strokeWidth={1.75} />
        </Link>
      </section>

      {/* Rhythm strip */}
      <section>
        <SectionLabel>Rhythm</SectionLabel>
        <div className="mt-3 grid grid-cols-3 divide-x hairline border hairline rounded-lg overflow-hidden bg-card">
          <Metric icon={Flame} label="Streak" value="1" unit="day" tint="text-secondary" />
          <Metric icon={Clock3} label="Focused today" value="0" unit="min" />
          <Metric icon={Sparkles} label="Goal" value={profile?.career_goal || "—"} />
        </div>
      </section>

      {/* Continue */}
      <section>
        <SectionLabel>Continue</SectionLabel>
        <div className="mt-3 space-y-1">
          <Row to="/app/notes" icon={Notebook} title="Notes" hint={recentNotes[0]?.title || "Start a fresh page"} />
          <Row to="/app/documents" icon={FileText} title="Documents" hint="Upload a PDF, ask Arth about it" />
          <Row to="/app/timer" icon={TimerReset} title="Focus" hint="A quiet 25-minute session" />
          <Row to="/app/career" icon={Briefcase} title="Career" hint={profile?.career_goal ? "View your roadmap" : "Set your commerce path"} />
        </div>
      </section>

      {/* Recent notes (if any) */}
      {recentNotes.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <SectionLabel>Recent notes</SectionLabel>
            <Link to="/app/notes" className="text-[11px] font-mono text-muted-foreground hover:text-foreground">View all →</Link>
          </div>
          <ul className="mt-3 border hairline rounded-lg overflow-hidden bg-card divide-y hairline">
            {recentNotes.map((n) => (
              <li key={n.id}>
                <Link to="/app/notes" className="flex items-center justify-between px-4 py-3 text-sm hover:bg-muted/40 transition-fast group">
                  <span className="truncate">{n.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-foreground" strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="pt-6 border-t hairline">
        <p className="text-eyebrow">Think Arth. Think Ahead.</p>
      </footer>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-eyebrow">{children}</h2>;
}

function Metric({ icon: Icon, label, value, unit, tint }: { icon: any; label: string; value: string; unit?: string; tint?: string }) {
  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground/70">
        <Icon className={`h-3 w-3 ${tint || "text-primary"}`} strokeWidth={1.75} /> {label}
      </div>
      <div className="mt-2 font-display text-xl font-semibold tracking-tight truncate">
        {value}
        {unit && <span className="text-xs font-normal text-muted-foreground ml-1">{unit}</span>}
      </div>
    </div>
  );
}

function Row({ to, icon: Icon, title, hint }: { to: string; icon: any; title: string; hint: string }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-4 rounded-md px-3 py-3 -mx-3 hover:bg-muted/30 transition-fast group"
    >
      <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-fast" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-medium">{title}</div>
        <div className="text-xs text-muted-foreground truncate">{hint}</div>
      </div>
      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-foreground transition-fast" strokeWidth={1.75} />
    </Link>
  );
}