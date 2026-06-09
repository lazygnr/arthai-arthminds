import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Emblem } from "@/components/Emblem";
import { FoundersGrid } from "@/components/FoundersGrid";
import { CredibilityBadges } from "@/components/CredibilityBadges";
import { SiteFooter } from "@/components/SiteFooter";
import { ARTH } from "@/lib/brand";

export default function About() {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b hairline">
        <div className="container flex h-14 items-center justify-between">
          <Logo />
          <Link to="/" className="text-xs font-mono text-muted-foreground hover:text-foreground">← Back to Arth</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container pt-20 pb-16 md:pt-28 md:pb-20 text-center">
        <div className="flex justify-center mb-6"><Emblem size={64} /></div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">About Arth Minds</p>
        <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight text-balance max-w-3xl mx-auto">
          A studio building the commerce student's operating system.
        </h1>
        <p className="mt-6 text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Arth A.I is built by Arth Minds — a small team designing calm, intelligent tools for ambitious commerce students in India.
        </p>
        <CredibilityBadges className="mt-8" />
      </section>

      {/* Founder's Letter */}
      <section className="border-t hairline">
        <div className="container py-20 md:py-24 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">Founder's Letter</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight mb-8">From Gagan, Founder of Arth A.I</h2>
          <div className="space-y-5 text-lg leading-relaxed text-foreground/90">
            <p>
              When we started Arth A.I, our goal was simple — to create the tool we wished every commerce student had. A mentor, study companion, and guide available whenever needed.
            </p>
            <p className="text-muted-foreground">
              We grew up answering long nights of accounting problems, hunting through dozens of tabs for clarity, and wishing our questions had one calm place to land. Arth is that place.
            </p>
            <p className="text-muted-foreground">
              We are building it slowly, deliberately, and with care for the people who'll use it. Thank you for being early.
            </p>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <Emblem size={40} glow={false} />
            <div>
              <div className="font-display font-semibold">Gagan N Ram Rayala</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Founder & Chief AI Officer</div>
            </div>
          </div>
        </div>
      </section>

      {/* Founders */}
      <section className="border-t hairline">
        <div className="container py-20 md:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">Leadership</p>
            <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">The people behind Arth.</h2>
          </div>
          <FoundersGrid />

          <div className="mt-16">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">Arthitects</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {ARTH.arthitects.map((n) => (
                <div key={n} className="rounded-xl border hairline bg-card/40 p-4 hover:bg-card transition-colors">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-muted font-display font-semibold text-foreground/80 text-sm mb-3">
                    {n.split(" ").map(x => x[0]).slice(0, 2).join("")}
                  </div>
                  <div className="text-sm font-medium truncate">{n}</div>
                  <div className="text-xs text-muted-foreground">Arthitect</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}