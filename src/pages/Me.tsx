import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Emblem } from "@/components/Emblem";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Brain, Target, BookOpen, Award } from "lucide-react";
import { useEffect, useState } from "react";

export default function Me() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ streak: 0, today: 0, goal: 120 });
  useEffect(() => {
    setStats({
      streak: Number(localStorage.getItem("arth.timer.streak") || 0),
      today: Number(localStorage.getItem("arth.timer.todayMin") || 0),
      goal: Number(localStorage.getItem("arth.timer.goalMin") || 120),
    });
  }, []);

  const initials = (profile?.full_name || "A").split(" ").map((n) => n[0]).slice(0, 2).join("");

  return (
    <div className="container max-w-5xl py-10 space-y-8">
      {/* Arth ID Card */}
      <section className="relative overflow-hidden rounded-3xl border hairline bg-gradient-to-br from-card/80 via-card/40 to-background p-8 md:p-10">
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <Emblem size={88} />
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-muted text-2xl font-semibold tracking-tight">
              {initials}
            </div>
          </div>
          <div className="flex-1">
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Arth ID</div>
            <h1 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              {profile?.full_name || "Arth member"}
            </h1>
            <div className="mt-1 font-mono text-primary text-sm">
              @{profile?.arth_id || "yourname"}.arth
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <ShieldCheck className="h-3 w-3" /> Verified Arth Member
            </div>
            <p className="text-sm text-muted-foreground mt-3">Commerce Student Operating System</p>
          </div>
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-4">
        <StatCard label="Focus streak" value={`${stats.streak} sessions`} hint="Keep the rhythm." />
        <StatCard label="Today's focus" value={`${stats.today} / ${stats.goal} min`} hint="Daily goal progress." />
        <StatCard label="Memory" value={profile?.memory_enabled ? "On" : "Off"} hint="Personalized learning." />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <SectionCard icon={Award} title="Achievements">
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>· First Arth ID minted</li>
            <li>· Started your first focus session</li>
            <li>· More badges as you grow.</li>
          </ul>
        </SectionCard>
        <SectionCard icon={BookOpen} title="Learning preferences">
          <p className="text-sm text-muted-foreground">
            Style: <span className="text-foreground">{profile?.study_style || "—"}</span><br />
            Degree: <span className="text-foreground">{profile?.degree || "—"}</span> · Semester: <span className="text-foreground">{profile?.semester || "—"}</span>
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/app/settings">Edit in Settings</Link></Button>
        </SectionCard>
        <SectionCard icon={Brain} title="Memory controls">
          <p className="text-sm text-muted-foreground">Choose what Arth remembers across sessions.</p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/app/memory">Manage memory</Link></Button>
        </SectionCard>
        <SectionCard icon={Target} title="Career goals">
          <p className="text-sm">{profile?.career_goal || <span className="text-muted-foreground">No goal set yet.</span>}</p>
          <Button asChild variant="outline" size="sm" className="mt-3"><Link to="/app/settings">Set career goal</Link></Button>
        </SectionCard>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card className="bg-card/60">
      <CardContent className="p-5">
        <div className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">{label}</div>
        <div className="font-display text-2xl mt-1">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{hint}</div>
      </CardContent>
    </Card>
  );
}
function SectionCard({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <Card className="bg-card/60">
      <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Icon className="h-4 w-4 text-primary" strokeWidth={1.75} /> {title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}