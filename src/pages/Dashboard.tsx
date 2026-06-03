import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Brain, FileText, Network, Timer, Briefcase, Newspaper, ArrowRight, Flame } from "lucide-react";

const quickActions = [
  { to: "/app/ai", label: "Arth AI", icon: Brain, hint: "Ask, learn, generate" },
  { to: "/app/notes", label: "Notes", icon: FileText, hint: "Write & summarize" },
  { to: "/app/timer", label: "Focus", icon: Timer, hint: "Deep work" },
  { to: "/app/career", label: "Career", icon: Briefcase, hint: "Roadmaps & tools" },
  { to: "/app/news", label: "News", icon: Newspaper, hint: "Daily briefing" },
  { to: "/app/mindmaps", label: "Mind Maps", icon: Network, hint: "Visualize" },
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

  return (
    <div className="container max-w-6xl py-10">
      <div className="mb-10">
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Dashboard</p>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-2">{greet}, {first} 👋</h1>
        <p className="text-muted-foreground mt-2">Your commerce workspace is ready.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted-foreground"><Flame className="h-3.5 w-3.5 text-orange-400" /> Streak</div>
          <div className="mt-3 font-display text-4xl font-semibold">1 <span className="text-base font-normal text-muted-foreground">day</span></div>
          <p className="text-xs text-muted-foreground mt-1">Keep the rhythm.</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Study today</div>
          <div className="mt-3 font-display text-4xl font-semibold">0<span className="text-base font-normal text-muted-foreground">m</span></div>
          <p className="text-xs text-muted-foreground mt-1">Start a focus session.</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="text-xs font-mono uppercase tracking-wider text-muted-foreground">Career goal</div>
          <div className="mt-3 font-display text-xl">{profile?.career_goal || "Set in settings"}</div>
          <Link to="/app/career" className="text-xs text-primary inline-flex items-center gap-1 mt-2">View roadmap <ArrowRight className="h-3 w-3"/></Link>
        </div>
      </div>

      <h2 className="font-display text-lg font-semibold mb-3">Quick access</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-12">
        {quickActions.map((a) => (
          <Link key={a.to} to={a.to} className="group rounded-xl border border-border/60 bg-card hover:bg-card/70 p-4 transition-colors">
            <a.icon className="h-5 w-5 text-primary mb-3" />
            <div className="font-medium">{a.label}</div>
            <div className="text-xs text-muted-foreground">{a.hint}</div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold">Recent notes</h3>
            <Link to="/app/notes" className="text-xs text-primary">View all</Link>
          </div>
          {recentNotes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No notes yet. <Link to="/app/notes" className="text-primary">Create one</Link>.</p>
          ) : (
            <ul className="space-y-2">
              {recentNotes.map((n) => (
                <li key={n.id}><Link to="/app/notes" className="block rounded-lg px-3 py-2 hover:bg-muted/50 text-sm">{n.title}</Link></li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <h3 className="font-display text-lg font-semibold mb-3">Recommended</h3>
          <ul className="space-y-3 text-sm">
            <li className="text-muted-foreground">→ Try Arth AI: <span className="text-foreground">"Explain GST input tax credit"</span></li>
            <li className="text-muted-foreground">→ Start a 25-min Pomodoro for Accountancy</li>
            <li className="text-muted-foreground">→ Build your resume in Career Hub</li>
          </ul>
        </div>
      </div>
    </div>
  );
}