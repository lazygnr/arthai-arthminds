import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Emblem } from "@/components/Emblem";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, Mail, Eye, EyeOff } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

type Step = "choose" | "signin" | "signup";

export default function Auth() {
  const nav = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState<Step>(() => {
    const params = new URLSearchParams(location.search);
    return params.get("mode") === "signup" ? "signup" : "choose";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const nextPath = (() => {
    const params = new URLSearchParams(location.search);
    const value = params.get("next") || window.localStorage.getItem("arth.auth.next");
    return value?.startsWith("/") && !value.startsWith("//") ? value : "/app";
  })();

  // If already signed in, bounce into the app
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        window.localStorage.removeItem("arth.auth.next");
        nav(nextPath, { replace: true });
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        window.localStorage.removeItem("arth.auth.next");
        nav(nextPath, { replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [nav, nextPath]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("invalid")) {
          toast.error("Incorrect email or password.", {
            description: "New here? Create an Arth ID instead.",
            action: { label: "Create account", onClick: () => setStep("signup") },
          });
        } else if (msg.includes("email not confirmed")) {
          toast.error("Please verify your email before signing in.");
        } else {
          toast.error(error.message);
        }
        return;
      }
      if (data.session) {
        window.localStorage.removeItem("arth.auth.next");
        toast.success("Welcome back.");
        nav(nextPath, { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.message || "Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (password.length < 8) { toast.error("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/onboarding`,
          data: { full_name: name || email.split("@")[0] },
        },
      });
      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("registered") || msg.includes("exists")) {
          toast.error("An Arth ID already exists for this email.", {
            description: "Try signing in instead.",
            action: { label: "Sign in", onClick: () => setStep("signin") },
          });
        } else {
          toast.error(error.message);
        }
        return;
      }
      if (data.session) {
        toast.success("Arth ID created.");
        nav("/onboarding", { replace: true });
      } else {
        toast.success("Check your email to verify your Arth ID.");
        setStep("signin");
      }
    } catch (err: any) {
      toast.error(err?.message || "Sign-up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setGoogleLoading(true);
    window.localStorage.setItem("arth.auth.next", nextPath);
    try {
      const res = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (res.error) throw new Error("Google sign-in failed");
      if (!res.redirected) {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          window.localStorage.removeItem("arth.auth.next");
          nav(nextPath, { replace: true });
        }
      }
    } catch (e: any) {
      toast.error(e?.message || "Google sign-in failed");
    } finally {
      setGoogleLoading(false);
    }
  };

  const sendReset = async (target: string) => {
    if (!target) { toast.error("Enter your email"); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(target, {
      redirectTo: window.location.origin + "/reset-password",
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Password reset link sent.");
    setForgotOpen(false);
  };

  return (
    <main className="min-h-dvh grid place-items-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} aria-hidden />
      <div className="absolute inset-0 -z-10 opacity-[0.35]" aria-hidden style={{
        background: "radial-gradient(60% 40% at 50% 0%, hsl(var(--primary)/0.10), transparent 60%)",
      }} />

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[400px] glass rounded-3xl p-7 sm:p-9"
        aria-label="Sign in to Arth AI"
      >
        <header className="flex flex-col items-center text-center">
          <Emblem size={56} />
          <h1 className="mt-4 font-display text-[22px] leading-tight tracking-tight">Welcome to Arth AI</h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">Your 24/7 Commerce Mentor</p>
        </header>

        <div className="mt-7">
          <AnimatePresence mode="wait" initial={false}>
            {step === "choose" ? (
              <motion.div
                key="choose"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="space-y-3"
              >
                <Button
                  onClick={google}
                  disabled={googleLoading}
                  variant="outline"
                  className="w-full h-11 rounded-xl border-border/60 bg-background/40 hover:bg-background/70 transition-colors"
                >
                  {googleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span className="text-sm font-medium">Continue with Google</span>
                </Button>

                <Button
                  onClick={() => setStep("signin")}
                  className="w-full h-11 rounded-xl bg-foreground text-background hover:bg-foreground/90"
                >
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium">Continue with Email</span>
                </Button>

                <p className="pt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
                  One Arth ID. Multiple ways to sign in.
                </p>
              </motion.div>
            ) : (
              <motion.form
                key={step}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                onSubmit={step === "signup" ? handleSignUp : handleSignIn}
                className="space-y-3.5"
                noValidate
              >
                {step === "signup" && (
                  <div>
                    <Label htmlFor="name" className="text-[12px] text-muted-foreground">Full name</Label>
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 h-11 rounded-xl bg-background/50 border-border/60"
                      placeholder="Your name"
                    />
                  </div>
                )}
                <div>
                  <Label htmlFor="email" className="text-[12px] text-muted-foreground">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value.trim())}
                    className="mt-1.5 h-11 rounded-xl bg-background/50 border-border/60"
                    placeholder="you@college.edu"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-[12px] text-muted-foreground">Password</Label>
                    {step === "signin" && (
                      <button
                        type="button"
                        onClick={() => setForgotOpen(true)}
                        className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <Input
                      id="password"
                      type={showPw ? "text" : "password"}
                      autoComplete={step === "signup" ? "new-password" : "current-password"}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 rounded-xl bg-background/50 border-border/60 pr-10"
                      placeholder="At least 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground rounded-md"
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span className="text-sm font-medium">
                    {step === "signup" ? "Create Arth ID" : "Sign in"}
                  </span>
                </Button>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setStep("choose")}
                    className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(step === "signup" ? "signin" : "signup")}
                    className="text-[12px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {step === "signup" ? "Have an account? Sign in" : "New here? Create Arth ID"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <footer className="mt-8 pt-5 border-t border-border/50">
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            By continuing, you agree to Arth AI's{" "}
            <Link to="/legal/terms" className="text-foreground/80 hover:text-foreground underline underline-offset-2">Terms of Service</Link>{" "}
            and{" "}
            <Link to="/legal/privacy" className="text-foreground/80 hover:text-foreground underline underline-offset-2">Privacy Policy</Link>.
          </p>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">← Back home</Link>
          </p>
        </footer>
      </motion.section>

      <ForgotDialog
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        defaultEmail={email}
        onSubmit={sendReset}
      />
    </main>
  );
}

function ForgotDialog({
  open, onOpenChange, defaultEmail, onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultEmail: string;
  onSubmit: (email: string) => Promise<void>;
}) {
  const [value, setValue] = useState(defaultEmail);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (v) setValue(defaultEmail); }}>
      <DialogContent className="sm:max-w-[400px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display tracking-tight">Reset your password</DialogTitle>
          <DialogDescription>We'll email you a secure link to set a new password.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 pt-2">
          <Label htmlFor="reset-email" className="text-[12px] text-muted-foreground">Email</Label>
          <Input
            id="reset-email"
            type="email"
            value={value}
            onChange={(e) => setValue(e.target.value.trim())}
            className="h-11 rounded-xl bg-background/50"
            placeholder="you@college.edu"
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            disabled={busy}
            onClick={async () => { setBusy(true); await onSubmit(value); setBusy(false); }}
            className="bg-foreground text-background hover:bg-foreground/90"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Send reset link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1a6.2 6.2 0 1 1 0-12.4c1.94 0 3.24.83 3.98 1.54l2.72-2.62C16.96 3.14 14.7 2.2 12 2.2a9.8 9.8 0 1 0 0 19.6c5.66 0 9.4-3.98 9.4-9.58 0-.64-.07-1.14-.16-1.62H12z"/>
      <path fill="#4285F4" d="M21.24 12.22c0-.64-.07-1.14-.16-1.62H12v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1v.01l4.02 3.12c2.34-2.17 3.72-5.36 3.72-9.51z" opacity=".0"/>
    </svg>
  );
}