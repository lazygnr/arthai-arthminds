import { Users, Lock, Sparkles, GraduationCap } from "lucide-react";

const badges = [
  { icon: Users, label: "Student First" },
  { icon: Lock, label: "Privacy Focused" },
  { icon: Sparkles, label: "Transparent AI" },
  { icon: GraduationCap, label: "Built for Commerce" },
];

export function CredibilityBadges({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      {badges.map((b) => (
        <span
          key={b.label}
          className="inline-flex items-center gap-1.5 rounded-full border hairline bg-card/40 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-foreground/80"
        >
          <b.icon className="h-3 w-3 text-primary" strokeWidth={1.75} />
          {b.label}
        </span>
      ))}
    </div>
  );
}