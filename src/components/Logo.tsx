import { Link } from "react-router-dom";

export function Logo({ to = "/", size = "md" }: { to?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-lg", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <Link to={to} className="inline-flex items-center gap-2 group">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.6)]">
        <span className="font-display font-bold text-primary-foreground text-sm">A</span>
      </span>
      <span className={`font-display font-semibold tracking-tight ${sizes}`}>
        Arth<span className="text-muted-foreground">.AI</span>
      </span>
    </Link>
  );
}