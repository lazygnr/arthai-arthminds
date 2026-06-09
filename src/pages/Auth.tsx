import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { Emblem } from "@/components/Emblem";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export default function Auth() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState(false);
  const [personalize, setPersonalize] = useState(true);
  const [memory, setMemory] = useState(true);
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "signup" && !terms) {
      toast.error("Please accept the Terms of Use and Privacy Policy to continue.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name } },
        });
        if (error) throw error;
        try {
          localStorage.setItem("arth.consent.personalization", personalize ? "true" : "false");
          localStorage.setItem("arth.consent.memory", memory ? "true" : "false");
        } catch { /* noop */ }
        toast.success("Welcome to Arth. Let's set up your space.");
        nav("/onboarding");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        nav("/app");
      }
    } catch (e: any) {
      toast.error(e.message || "Something went wrong");
    } finally { setLoading(false); }
  };

  const google = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/app" });
    if (res.error) toast.error("Google sign-in failed");
  };

  return (
    <main className="min-h-dvh grid place-items-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md glass rounded-2xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <Emblem size={48} />
          <div className="mt-3"><Logo /></div>
          <p className="mt-3 text-sm text-muted-foreground font-mono">Your 24/7 Commerce Mentor</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <Label>Full name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1.5 bg-background/50" />
            </div>
          )}
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1.5 bg-background/50" />
          </div>
          <div>
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="mt-1.5 bg-background/50" />
          </div>
          <Button disabled={loading} className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground">
            {loading ? "Please wait…" : mode === "signup" ? "Create Arth ID" : "Sign in"}
          </Button>
        </form>

        {mode === "signup" && (
          <section aria-label="Trust and consent" className="mt-6 rounded-xl border hairline bg-card/40 p-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">Trust & Consent</p>
            </div>
            <ConsentRow checked={terms} onChange={setTerms} required label={
              <>I agree to the <Link to="/legal/terms" className="text-foreground hover:underline">Terms of Use</Link> and <Link to="/legal/privacy" className="text-foreground hover:underline">Privacy Policy</Link>.</>
            } />
            <ConsentRow checked={personalize} onChange={setPersonalize} label={
              <>Allow Arth A.I to personalize my experience using my activity and preferences.</>
            } />
            <ConsentRow checked={memory} onChange={setMemory} label={
              <>Allow Arth A.I to remember information that helps improve future conversations.</>
            } />
            <p className="mt-3 text-[11px] text-muted-foreground leading-relaxed">
              You remain in control of your information. Memory and personalization can be modified or removed at any time in Settings.
            </p>
          </section>
        )}

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
        </div>
        <Button onClick={google} variant="outline" className="w-full border-border/60">Continue with Google</Button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "signup" ? "Already have Arth ID?" : "New here?"}{" "}
          <button className="text-primary hover:underline" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
            {mode === "signup" ? "Sign in" : "Create one"}
          </button>
        </p>
        <p className="mt-4 text-center text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">← Back home</Link></p>
      </motion.div>
    </main>
  );
}

function ConsentRow({ checked, onChange, label, required }:
  { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; required?: boolean }) {
  return (
    <label className="flex items-start gap-3 py-1.5 cursor-pointer">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} className="mt-0.5" />
      <span className="text-xs leading-relaxed text-foreground/85">
        {label} {required && <span className="text-primary">*</span>}
      </span>
    </label>
  );
}