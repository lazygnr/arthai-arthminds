import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

const degrees = ["B.Com", "BBA", "CA", "CMA", "CS", "MBA", "Other"];
const goals = ["Chartered Accountant", "Financial Analyst", "Investment Banker", "Auditor", "Entrepreneur", "Marketing Manager"];
const styles = ["Visual", "Reading", "Practice problems", "Discussion"];

export default function Onboarding() {
  const { user, profile, loading, refreshProfile } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    full_name: "", arth_id: "", degree: "", college: "", semester: "",
    career_goal: "", interests: "", study_style: "", memory_enabled: true,
  });
  const next = () => setStep((s) => Math.min(s + 1, 5));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = async () => {
    if (!user) return;
    const fallbackName = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "arth";
    const handle = (data.arth_id || profile?.arth_id || fallbackName).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email ?? profile?.email ?? null,
      full_name: data.full_name || profile?.full_name || user.user_metadata?.full_name || fallbackName,
      arth_id: handle || null,
      degree: data.degree || null,
      college: data.college || null,
      semester: data.semester || null,
      career_goal: data.career_goal || null,
      interests: data.interests ? data.interests.split(",").map(s => s.trim()).filter(Boolean) : null,
      study_style: data.study_style || null,
      memory_enabled: data.memory_enabled,
      onboarded: true,
    }, { onConflict: "id" });
    if (error) { toast.error(error.message); return; }
    await refreshProfile();
    toast.success("Welcome to Arth.");
    nav("/app");
  };

  useEffect(() => {
    if (!loading && !user) nav("/auth", { replace: true });
  }, [loading, user, nav]);

  if (loading) return <main className="min-h-dvh grid place-items-center text-muted-foreground">Preparing your Arth ID…</main>;
  if (!user) return null;

  const steps = [
    { label: "What should we call you?", body: (
      <>
        <Label>Full name</Label>
        <Input className="mt-1.5 bg-background/50" value={data.full_name} onChange={(e) => setData({ ...data, full_name: e.target.value })} />
        <Label className="mt-4 block">Arth ID handle</Label>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-muted-foreground font-mono">@</span>
          <Input className="bg-background/50" placeholder="yourname" value={data.arth_id} onChange={(e) => setData({ ...data, arth_id: e.target.value.toLowerCase() })} />
          <span className="text-muted-foreground font-mono">.arth</span>
        </div>
      </>
    )},
    { label: "Your degree", body: (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {degrees.map(d => (
          <button key={d} type="button" onClick={() => setData({ ...data, degree: d })}
            className={`rounded-xl border p-3 text-sm transition-colors ${data.degree === d ? "border-primary bg-primary/10 text-foreground" : "border-border/60 bg-card hover:bg-card/70"}`}>{d}</button>
        ))}
      </div>
    )},
    { label: "College & semester", body: (
      <>
        <Label>College name</Label>
        <Input className="mt-1.5 bg-background/50" value={data.college} onChange={(e) => setData({ ...data, college: e.target.value })} />
        <Label className="mt-4 block">Current semester</Label>
        <Input className="mt-1.5 bg-background/50" placeholder="e.g. 3" value={data.semester} onChange={(e) => setData({ ...data, semester: e.target.value })} />
      </>
    )},
    { label: "Career goal", body: (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {goals.map(g => (
          <button key={g} type="button" onClick={() => setData({ ...data, career_goal: g })}
            className={`rounded-xl border p-3 text-left text-sm transition-colors ${data.career_goal === g ? "border-primary bg-primary/10" : "border-border/60 bg-card hover:bg-card/70"}`}>{g}</button>
        ))}
      </div>
    )},
    { label: "Study style & interests", body: (
      <>
        <Label>Preferred study style</Label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {styles.map(s => (
            <button key={s} type="button" onClick={() => setData({ ...data, study_style: s })}
              className={`rounded-xl border p-2.5 text-sm ${data.study_style === s ? "border-primary bg-primary/10" : "border-border/60 bg-card"}`}>{s}</button>
          ))}
        </div>
        <Label className="mt-4 block">Interests (comma-separated)</Label>
        <Input className="mt-1.5 bg-background/50" placeholder="Stock market, taxation, startups" value={data.interests} onChange={(e) => setData({ ...data, interests: e.target.value })} />
      </>
    )},
    { label: "Enable Arth Memory?", body: (
      <div className="rounded-xl border border-border/60 bg-card p-5 flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-lg">Personalize Arth</p>
          <p className="text-sm text-muted-foreground mt-1">When on, Arth remembers your goals, weak topics, and preferences to tailor guidance. You can turn this off any time.</p>
        </div>
        <Switch checked={data.memory_enabled} onCheckedChange={(v) => setData({ ...data, memory_enabled: v })} />
      </div>
    )},
  ];

  return (
    <main className="min-h-dvh grid place-items-center px-4 relative">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} />
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between mb-6">
          <Logo />
          <span className="text-xs font-mono text-muted-foreground">{step + 1} / {steps.length}</span>
        </div>
        <div className="h-1 w-full rounded-full bg-muted overflow-hidden mb-8">
          <div className="h-full bg-gradient-to-r from-primary to-secondary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3 }}
            className="glass rounded-2xl p-8">
            <h2 className="font-display text-2xl font-semibold mb-6">{steps[step].label}</h2>
            {steps[step].body}
            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" onClick={back} disabled={step === 0}>Back</Button>
              {step < steps.length - 1
                ? <Button onClick={next} className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">Continue</Button>
                : <Button onClick={finish} className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">Enter Arth</Button>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}