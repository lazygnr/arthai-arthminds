import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import {
  MessageCircle, Notebook, TimerReset, Network,
  ArrowRight, FileText, Newspaper,
} from "lucide-react";

type RecentNote = { id: string; title: string; subject: string | null; updated_at: string };

function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [focus, setFocus] = useState({ today: 0, goal: 120, streak: 0 });
  const [briefing, setBriefing] = useState<{ title: string; category: string }[]>([]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const line =
    hour < 12 ? "Ready for another focused session?"
    : hour < 18 ? "Let's make today's study count."
    : "Your next idea is waiting.";
  const first = (profile?.full_name || "there").split(" ")[0];

  useEffect(() => {
    supabase
      .from("notes")
      .select("id,title,subject,updated_at")
      .order("updated_at", { ascending: false })
      .limit(4)
      .then(({ data }) => { setRecentNotes((data as RecentNote[]) || []); setLoaded(true); });
    supabase
      .from("news_digest")
      .select("items")
      .order("digest_date", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const items = (data?.[0]?.items as { title: string; category: string }[] | undefined) || [];
        setBriefing(items.slice(0, 3));
      });
    const todayKey = new Date().toISOString().slice(0, 10);
    const sameDay = localStorage.getItem("arth.timer.todayDate") === todayKey;
    setFocus({
      today: sameDay ? Number(localStorage.getItem("arth.timer.todayMin") || 0) : 0,
      goal: Number(localStorage.getItem("arth.timer.goalMin") || 120),
      streak: Number(localStorage.getItem("arth.timer.streak") || 0),
    });
  }, []);

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const lastNote = recentNotes[0];
  const goalPct = Math.min(100, Math.round((focus.today / Math.max(1, focus.goal)) * 100));

  return (
    <div className="mx-auto w-full max-w-2xl xl:max-w-5xl px-5 py-12 md:py-16 space-y-14 animate-fade-in">
      {/* Greeting */}
      <header>
        <p className="text-eyebrow">{today}</p>
        <h1 className="text-display font-semibold mt-3 text-balance">
          {greet}, <span className="text-muted-foreground/80">{first}.</span>
        </h1>
        <p className="text-muted-foreground mt-3 text-[15px] measure text-pretty">{line}</p>
      </header>

      {/* Today's focus + briefing share the row on wide screens */}
      <div className="xl:grid xl:grid-cols-12 xl:gap-12 xl:space-y-0">
      <section className={briefing.length > 0 ? "xl:col-span-7" : "xl:col-span-12"}>
        <SectionLabel>Today's focus</SectionLabel>
        <div className="mt-3 rounded-xl border hairline bg-card px-5 py-5 sm:px-6 sm:py-6">
          <h2 className="text-title font-semibold text-balance">
            {lastNote?.subject || profile?.career_goal || "Choose something to learn"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1.5 text-pretty">
            {lastNote
              ? `Continue: ${lastNote.title}`
              : "Ask Arth a question, or open a blank page and start writing."}
          </p>

          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
              <span>{focus.today} min studied today</span>
              <span>{focus.goal} min goal</span>
            </div>
            <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-base" style={{ width: `${goalPct}%` }} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              to={lastNote ? "/app/notes" : "/app/ai"}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-fast hover:opacity-90"
            >
              Continue learning <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
            <Link
              to="/app/timer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border hairline px-4 text-[13px] text-muted-foreground transition-fast hover:text-foreground hover:bg-muted/40"
            >
              Start focus session
            </Link>
          </div>
        </div>
      </section>

      {/* Today's briefing */}
      {briefing.length > 0 && (
        <section className="xl:col-span-5">
          <div className="flex items-center justify-between">
            <SectionLabel>Today's briefing</SectionLabel>
            <Link to="/app/news" className="text-[11px] font-mono text-muted-foreground hover:text-foreground">All news</Link>
          </div>
          <ul className="mt-3 divide-y hairline">
            {briefing.map((b) => (
              <li key={b.title}>
                <Link
                  to="/app/news"
                  className="flex items-center gap-4 px-3 -mx-3 py-3.5 rounded-md hover:bg-muted/30 transition-fast group"
                >
                  <Newspaper className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-fast" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium truncate">{b.title}</div>
                    <div className="text-xs text-muted-foreground">{b.category}</div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-foreground transition-fast" strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      </div>

      {/* Continue learning */}
      <section>
        <div className="flex items-center justify-between">
          <SectionLabel>Continue learning</SectionLabel>
          {recentNotes.length > 0 && (
            <Link to="/app/notes" className="text-[11px] font-mono text-muted-foreground hover:text-foreground">All notes</Link>
          )}
        </div>

        {!loaded ? (
          <div className="mt-3 space-y-1" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 rounded-md bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : recentNotes.length === 0 ? (
          <div className="mt-3 rounded-lg border hairline bg-card px-5 py-6">
            <p className="text-[14px] font-medium">Nothing open yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start a note, upload a document, or ask Arth to explain a topic.
            </p>
          </div>
        ) : (
          <ul className="mt-3 divide-y hairline">
            {recentNotes.map((n) => (
              <li key={n.id}>
                <Link
                  to="/app/notes"
                  className="flex items-center gap-4 px-3 -mx-3 py-3.5 rounded-md hover:bg-muted/30 transition-fast group"
                >
                  <Notebook className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-fast" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium truncate">{n.title || "Untitled"}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {n.subject ? `${n.subject} · ` : ""}Last opened {relative(n.updated_at)}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-foreground transition-fast" strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick actions */}
      <section>
        <SectionLabel>Quick actions</SectionLabel>
        <div className="mt-3 flex flex-wrap gap-2">
          <Action to="/app/ai" icon={MessageCircle} label="Ask Arth" />
          <Action to="/app/notes" icon={Notebook} label="Create note" />
          <Action to="/app/documents" icon={FileText} label="Analyze document" />
          <Action to="/app/timer" icon={TimerReset} label="Start timer" />
          <Action to="/app/mindmaps" icon={Network} label="Create mind map" />
        </div>
      </section>

      <footer className="pt-6 border-t hairline">
        <p className="text-eyebrow">
          Think Arth. Think Ahead.{focus.streak > 0 ? ` · ${focus.streak} focus sessions so far` : ""}
        </p>
      </footer>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="text-eyebrow">{children}</h2>;
}

function Action({ to, icon: Icon, label }: { to: string; icon: any; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-md border hairline bg-card px-3 text-[13px] text-muted-foreground transition-fast hover:text-foreground hover:border-primary/30"
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} /> {label}
    </Link>
  );
}