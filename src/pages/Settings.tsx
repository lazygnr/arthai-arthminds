import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { SPACES, useStudySpace } from "@/lib/studySpace";

const personalities = [
  { id: "mentor", name: "Mentor", desc: "Calm, encouraging, asks thoughtful questions." },
  { id: "professor", name: "Professor", desc: "Precise, formal, rigorous explanations." },
  { id: "buddy", name: "Study buddy", desc: "Friendly, casual, motivating." },
  { id: "coach", name: "Exam coach", desc: "Direct, drill-focused, time-aware." },
];

export default function Settings() {
  const { user, profile, refreshProfile } = useAuth();
  const { space, setSpace, density, setDensity } = useStudySpace();
  const [personality, setPersonality] = useState(profile?.ai_personality || "mentor");
  const [instructions, setInstructions] = useState(profile?.ai_custom_instructions || "");
  const [career, setCareer] = useState(profile?.career_goal || "");
  const [aiTraining, setAiTraining] = useState<boolean>(() => {
    try { return localStorage.getItem("arth.ai.training.optin") === "true"; } catch { return false; }
  });

  const save = async () => {
    if (!user) return;
    await supabase.from("profiles").update({
      ai_personality: personality, ai_custom_instructions: instructions, career_goal: career,
    }).eq("id", user.id);
    try { localStorage.setItem("arth.ai.training.optin", aiTraining ? "true" : "false"); } catch { /* noop */ }
    await refreshProfile();
    toast.success("Saved");
  };

  return (
    <div className="container max-w-3xl py-10">
      <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Settings</p>
      <h1 className="font-display text-3xl font-semibold mt-2 mb-8">Preferences</h1>

      <section className="rounded-2xl border border-border/60 bg-card p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-1">Study space</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Choose the atmosphere of your workspace. Your choice is remembered on this device.
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          {SPACES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSpace(s.id)}
              aria-pressed={space === s.id}
              className={`text-left rounded-xl border p-3 min-h-[56px] transition-colors ${
                space === s.id ? "border-primary bg-primary/10" : "border-border/60 hover:bg-muted/30"
              }`}
            >
              <div className="font-medium">{s.name}</div>
              <div className="text-xs text-muted-foreground">{s.hint}</div>
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-medium">Comfortable reading width</p>
            <p className="text-xs text-muted-foreground">Turn off for a denser, more compact workspace.</p>
          </div>
          <Switch
            checked={density === "comfortable"}
            onCheckedChange={(v) => setDensity(v ? "comfortable" : "compact")}
            aria-label="Comfortable reading width"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-1">Arth AI personality</h2>
        <p className="text-sm text-muted-foreground mb-4">Choose how Arth speaks with you.</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {personalities.map(p => (
            <button key={p.id} onClick={() => setPersonality(p.id)}
              className={`text-left rounded-xl border p-3 transition-colors ${personality === p.id ? "border-primary bg-primary/10" : "border-border/60 hover:bg-muted/30"}`}>
              <div className="font-medium">{p.name}</div>
              <div className="text-xs text-muted-foreground">{p.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-1">Custom instructions</h2>
        <p className="text-sm text-muted-foreground mb-4">Anything Arth should always keep in mind (e.g. exam date, focus subjects).</p>
        <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={5} placeholder="e.g. I'm preparing for CA Inter in May. Focus on practical examples and Indian context." />
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-1">Career goal</h2>
        <Label className="sr-only">Career goal</Label>
        <Input value={career} onChange={(e) => setCareer(e.target.value)} placeholder="e.g. Chartered Accountant" />
      </section>

      <section className="rounded-2xl border border-border/60 bg-card p-6 mb-6">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold mb-1">Contribute anonymized data to improve Arth A.I</h2>
            <p className="text-sm text-muted-foreground">
              Private user content is not used to train AI systems without your explicit consent. This setting is off by default.
            </p>
          </div>
          <Switch checked={aiTraining} onCheckedChange={setAiTraining} />
        </div>
      </section>

      <Button onClick={save} className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">Save preferences</Button>
    </div>
  );
}