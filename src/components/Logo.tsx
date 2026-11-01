import { Link } from "react-router-dom";
import logoAsset from "@/assets/arth-logo.asset.json";

export function Logo({ to = "/", size = "md" }: { to?: string; size?: "sm" | "md" | "lg" }) {
  const text = { sm: "text-base", md: "text-lg", lg: "text-2xl" }[size];
  const mark = { sm: "h-7 w-7", md: "h-8 w-8", lg: "h-10 w-10" }[size];
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span className={`relative ${mark} rounded-full overflow-hidden ring-1 ring-border bg-card shadow-[0_4px_20px_-6px_hsl(178_62%_48%/0.5)]`}>
        <img src={logoAsset.url} alt="Arth A.I" className="absolute inset-0 h-full w-full object-cover scale-110" />
      </span>
      <span className={`font-display font-semibold tracking-tight whitespace-nowrap ${text}`}>
        Arth<span className="text-muted-foreground"> A.I</span>
      </span>
    </Link>
  );
}