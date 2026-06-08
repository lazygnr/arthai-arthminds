import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { ShieldCheck } from "lucide-react";

const links = [
  { to: "/legal/terms", label: "Terms of Use" },
  { to: "/legal/privacy", label: "Privacy Policy" },
  { to: "/legal/cookies", label: "Cookie Policy" },
  { to: "/legal/community", label: "Community Guidelines" },
  { to: "/legal/trust", label: "Trust & Safety" },
];

export function LegalLayout({
  eyebrow, title, updated, children,
}: { eyebrow: string; title: string; updated?: string; children: React.ReactNode }) {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b hairline">
        <div className="container flex h-14 items-center justify-between">
          <Logo />
          <Link to="/" className="text-xs font-mono text-muted-foreground hover:text-foreground">← Back to Arth</Link>
        </div>
      </header>

      <div className="container py-16 md:py-24 grid lg:grid-cols-12 gap-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-24">
            <div className="inline-flex items-center gap-2 rounded-full border hairline bg-card/40 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-6">
              <ShieldCheck className="h-3 w-3 text-primary" /> Trust Center
            </div>
            <nav className="flex flex-col gap-1">
              {links.map((l) => (
                <Link key={l.to} to={l.to}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors py-1.5">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        <article className="lg:col-span-9 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">{eyebrow}</p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight text-balance mb-4">{title}</h1>
          {updated && <p className="text-xs text-muted-foreground font-mono mb-10">Last updated · {updated}</p>}
          <div className="prose-arth space-y-6 text-[15px] leading-relaxed text-foreground/85">
            {children}
          </div>
        </article>
      </div>

      <SiteFooter />
    </main>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pt-6 first:pt-0">
      <h2 className="font-display text-xl md:text-2xl font-semibold tracking-tight mb-3 text-foreground">{title}</h2>
      <div className="space-y-3 text-muted-foreground">{children}</div>
    </section>
  );
}