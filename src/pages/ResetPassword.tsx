import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Emblem } from "@/components/Emblem";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ResetPassword() {
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated. You can continue to Arth.");
    nav("/app", { replace: true });
  };

  return (
    <main className="min-h-dvh grid place-items-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} aria-hidden />
      <section className="w-full max-w-[400px] glass rounded-3xl p-7 sm:p-9" aria-label="Reset Arth ID password">
        <header className="flex flex-col items-center text-center">
          <Emblem size={56} />
          <h1 className="mt-4 font-display text-[22px] leading-tight tracking-tight">Set a new password</h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">Protect your Arth ID with a fresh password.</p>
        </header>

        <form onSubmit={submit} className="mt-7 space-y-3.5">
          <div>
            <Label htmlFor="password" className="text-[12px] text-muted-foreground">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 rounded-xl bg-background/50 border-border/60"
              placeholder="At least 8 characters"
            />
          </div>
          <div>
            <Label htmlFor="confirm" className="text-[12px] text-muted-foreground">Confirm password</Label>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1.5 h-11 rounded-xl bg-background/50 border-border/60"
              placeholder="Repeat password"
            />
          </div>
          <Button disabled={loading} type="submit" className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Update password
          </Button>
        </form>

        <footer className="mt-8 pt-5 border-t border-border/50 text-center text-[11px] text-muted-foreground">
          <Link to="/auth" className="hover:text-foreground transition-colors">Back to sign in</Link>
        </footer>
      </section>
    </main>
  );
}