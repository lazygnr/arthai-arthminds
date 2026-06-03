import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function ComingSoon({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="container max-w-3xl py-20">
      <div className="rounded-2xl border border-border/60 bg-card p-10 text-center">
        <div className="mx-auto h-12 w-12 grid place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary mb-5">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <p className="text-muted-foreground mt-2 mb-6">{hint || "Arriving soon in your Arth workspace."}</p>
        <Link to="/app" className="text-primary text-sm">← Back to dashboard</Link>
      </div>
    </div>
  );
}