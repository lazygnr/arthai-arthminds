import logoAsset from "@/assets/arth-logo.asset.json";

export function Emblem({
  size = 56,
  glow = true,
  className = "",
}: { size?: number; glow?: boolean; className?: string }) {
  return (
    <span
      className={`relative inline-block rounded-2xl overflow-hidden ring-1 ring-border bg-card ${glow ? "shadow-[0_10px_40px_-10px_hsl(178_62%_48%/0.55)]" : ""} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <img src={logoAsset.url} alt="" className="absolute inset-0 h-full w-full object-cover scale-110" />
      {glow && (
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary/0 via-primary/0 to-primary/10" />
      )}
    </span>
  );
}