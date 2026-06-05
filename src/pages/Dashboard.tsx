import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import {
  MessageCircle, Notebook, Network, TimerReset, Briefcase, Newspaper,
  ArrowUpRight, Flame, Clock3, Target, FileText, Map,
} from "lucide-react";

const quickActions = [
  { to: "/app/ai", label: "Arth AI", icon: MessageCircle, hint: "Ask · learn · generate", kbd: "G A" },
  { to: "/app/notes", label: "Notes", icon: Notebook, hint: "Write & summarize", kbd: "G N" },
  { to: "/app/documents", label: "Documents", icon: FileText, hint: "PDF intelligence", kbd: "G D" },
  { to: "/app/timer", label: "Focus", icon: TimerReset, hint: "Deep work session", kbd: "G F" },
  { to: "/app/career", label: "Career", icon: Briefcase, hint: "Roadmaps & tools", kbd: "G C" },
  { to: "/app/mindmaps", label: "Mind Maps", icon: Network, hint: "Visualize concepts", kbd: "G M" },
  { to: "/app/news", label: "News", icon: Newspaper, hint: "Commerce briefing", kbd: "G W" },
  { to: "/app/career", label: "Roadmap", icon: Map, hint: "Your path", kbd: "G R" },
];

export default function Dashboard() {
  const { profile } = useAuth();
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = (profile?.full_name || "there").split(" ")[0];

  useEffect(() => {
    supabase.from("notes").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(4)
      .then(({ data }) => setRecentNotes(data || []));
  }, []);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="container max-w-6xl py-10 md:py-14">
      {/* Header */}
      <div className="mb-10 md:mb-14 flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{today}</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mt-2 tracking-tight">
            {greet}, {first}.
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">Your commerce workspace is ready.</p>
        </div>
        <Link to="/app/ai" className="hidden sm:inline-flex items-center gap-2 rounded-md border hairline bg-card hover:bg-card/70 px-3 py-1.5 text-xs text-muted-foreground transition-colors">
          <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} /> Ask Arth anything
          <kbd className="ml-2 font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-foreground/70">⌘ K</kbd>
        </Link>
      </div>

      {/* Stat row */}
      <div className="grid sm:grid-cols-3 gap-px bg-border/60 border hairline rounded-xl overflow-hidden mb-12">
        <Stat icon={Flame} label="Current streak" value="1" unit="day" hint="Keep the rhythm." tint="text-secondary" />
        <Stat icon={Clock3} label="Focused today" value="0" unit="min" hint="Start a session." />
        <Stat icon={Target} label="Career goal" value={profile?.career_goal || "Not set"} hint={profile?.career_goal ? "View roadmap" : "Set in settings"} to="/app/career" />
      </div>

      {/* Quick access */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-[0.18em] font-mono">Quick access</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border/60 border hairline rounded-xl overflow-hidden">
          {quickActions.map((a) => (
            <Link key={a.to + a.label} to={a.to} className="group bg-card hover:bg-card/70 p-5 transition-colors">
              <div className="flex items-start justify-between">
                <a.icon className="h-4 w-4 text-foreground/80 group-hover:text-primary transition-colors" strokeWidth={1.75} />
                <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-foreground transition-colors" strokeWidth={1.75} />
              </div>
              <div className="mt-8 font-medium text-sm">{a.label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{a.hint}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Two-up */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-xl border hairline bg-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-[0.18em] font-mono">Recent notes</h3>
            <Link to="/app/notes" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1">View all <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          {recentNotes.length === 0 ? (
            <div className="py-10 text-center">
              <Notebook className="h-5 w-5 text-muted-foreground/60 mx-auto mb-3" strokeWidth={1.5} />
              <p className="text-sm text-muted-foreground">No notes yet.</p>
              <Link to="/app/notes" className="text-xs text-primary mt-2 inline-block">Create your first note →</Link>
            </div>
          ) : (
            <ul className="-mx-2">
              {recentNotes.map((n) => (
                <li key={n.id}>
                  <Link to="/app/notes" className="flex items-center justify-between rounded-md px-3 py-2.5 hover:bg-muted/50 text-sm group">
                    <span className="truncate">{n.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-foreground" strokeWidth={1.75} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border hairline bg-card p-6">
          <h3 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-[0.18em] font-mono mb-5">Suggested</h3>
          <ul className="space-y-3 text-sm">
            <Suggest to="/app/ai" k="Try Arth AI" v="Explain GST input tax credit" />
            <Suggest to="/app/timer" k="Start a 25-min focus" v="Accountancy practice" />
            <Suggest to="/app/career" k="Build your roadmap" v="CA / CMA / MBA" />
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon, label, value, unit, hint, tint, to,
}: { icon: any; label: string; value: string; unit?: string; hint?: string; tint?: string; to?: string }) {
  const content = (
    <div className="bg-card p-6 h-full">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
        <Icon className={`h-3.5 w-3.5 ${tint || "text-primary"}`} strokeWidth={1.75} /> {label}
      </div>
      <div className="mt-4 font-display text-3xl font-semibold tracking-tight truncate">
        {value}{unit && <span className="text-base font-normal text-muted-foreground ml-1">{unit}</span>}
      </div>
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
  return to ? <Link to={to} className="block hover:bg-card/70 transition-colors">{content}</Link> : content;
}

function Suggest({ to, k, v }: { to: string; k: string; v: string }) {
  return (
    <li>
      <Link to={to} className="flex items-start gap-3 rounded-md -mx-2 px-2 py-2 hover:bg-muted/50 group transition-colors">
        <span className="mt-1 h-1 w-1 rounded-full bg-primary shrink-0" />
        <div className="min-w-0">
          <div className="text-foreground font-medium">{k}</div>
          <div className="text-muted-foreground text-xs truncate">{v}</div>
        </div>
      </Link>
    </li>
  );
}