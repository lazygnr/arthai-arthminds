import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ARTH } from "@/lib/brand";
import logoAsset from "@/assets/arth-logo.asset.json";
import heroImg from "@/assets/hero-ledger.jpg.asset.json";
import deskImg from "@/assets/desk-night.jpg.asset.json";
import libraryImg from "@/assets/library-dawn.jpg.asset.json";
import rotundaImg from "@/assets/rotunda-stair.jpg.asset.json";
import {
  ArrowRight, Sparkles, Brain, Notebook, Network, TimerReset,
  Briefcase, Newspaper, FileText, Map, GraduationCap, Linkedin, Instagram, Mail,
} from "lucide-react";

const modules = [
  { icon: Brain,      kw: "Tutor",     title: "Arth AI",        desc: "Commerce-tuned mentor for Accountancy, Finance, Economics, Tax & Law." },
  { icon: Notebook,   kw: "Capture",   title: "Arth Notes",     desc: "Write, summarize, generate revision sheets, key points, and flashcards." },
  { icon: FileText,   kw: "Documents", title: "PDF Intelligence", desc: "Drop a PDF. Ask. Summarize. Annotate. Built for case studies and acts." },
  { icon: Network,    kw: "Visualize", title: "Mind Maps",      desc: "See concepts as a structure. Expand branches. Export for revision." },
  { icon: TimerReset, kw: "Focus",     title: "Deep Work",      desc: "Pomodoro and long-session focus. Built for study marathons." },
  { icon: Briefcase,  kw: "Career",    title: "Career Hub",     desc: "Roadmaps for CA, CMA, CS, MBA, Banking, Fintech, and Consulting." },
  { icon: Map,        kw: "Plan",      title: "Roadmaps",       desc: "Semester plans, exam timelines, and weekly targets at a glance." },
  { icon: Newspaper,  kw: "Read",      title: "Commerce News",  desc: "Editorial, distraction-free briefings. Explained for students." },
];

const pillars = [
  { k: "01", t: "A workspace, not a chatbot", d: "Notes, documents, mind maps, focus and career unified in one calm surface." },
  { k: "02", t: "Tuned for commerce",          d: "Built on the commerce syllabus and Indian context. From B.Com to MBA." },
  { k: "03", t: "Optional memory, always yours", d: "Arth remembers your goals only if you turn memory on. Off by default, on by intent." },
];

export default function Landing() {
  return (
    <main className="min-h-dvh bg-background text-foreground overflow-hidden selection:bg-primary/30 selection:text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b hairline">
        <div className="container flex h-14 items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#platform" className="hover:text-foreground transition-colors">Platform</a>
            <a href="#manifesto" className="hover:text-foreground transition-colors">Manifesto</a>
            <a href="#studio" className="hover:text-foreground transition-colors">Studio</a>
            <a href="#team" className="hover:text-foreground transition-colors">Arthitects</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
            <Button asChild size="sm" className="bg-foreground text-background hover:bg-foreground/90">
              <Link to="/auth?mode=signup">Get Arth ID</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Cinematic hero */}
      <section className="relative">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} />
        <div
          className="absolute inset-0 -z-10 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          style={{ backgroundImage: "linear-gradient(hsl(var(--foreground)/0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)/0.4) 1px, transparent 1px)", backgroundSize: "44px 44px" }}
        />
        <div className="container relative pt-20 pb-28 md:pt-28 md:pb-32 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="lg:col-span-7 max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border hairline bg-card/40 px-3 py-1 text-xs text-muted-foreground mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="font-mono tracking-wider uppercase text-[10px]">Arth A.I · v1</span>
            </div>
            <h1 className="font-display font-semibold text-balance text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.04em]">
              Think Arth.<br />
              <span className="text-muted-foreground/70">Think Ahead.</span>
            </h1>
            <p className="mt-8 text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed text-balance">
              The personal intelligence platform built exclusively for commerce students in India from B.Com semesters to CA articleship and MBA placements.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[var(--shadow-elegant)]">
                <Link to="/auth?mode=signup">Create your Arth ID <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="h-12 px-5 text-foreground hover:bg-card">
                <a href="#platform">Explore the platform →</a>
              </Button>
            </div>
            <div className="mt-12 flex items-center gap-6 text-xs text-muted-foreground font-mono">
              <span>B.Com</span><span className="opacity-30">/</span>
              <span>BBA</span><span className="opacity-30">/</span>
              <span>CA</span><span className="opacity-30">/</span>
              <span>CMA</span><span className="opacity-30">/</span>
              <span>CS</span><span className="opacity-30">/</span>
              <span>MBA</span>
            </div>
          </motion.div>

          {/* Editorial hero image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border hairline shadow-[var(--shadow-elegant)]">
              <img
                src={heroImg.url}
                alt="An illuminated ledger on a high floor desk with a hazy financial skyline beyond the glass"
                width={1024} height={1024}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              {/* Floating Arth A.I emblem */}
              <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-background/40 backdrop-blur-md border hairline px-3 py-1.5">
                <span className="relative h-5 w-5 rounded-full overflow-hidden ring-1 ring-border">
                  <img src={logoAsset.url} alt="" className="absolute inset-0 h-full w-full object-cover scale-110" />
                </span>
                <span className="font-display text-[11px] tracking-tight text-foreground/90">Arth A.I</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">Chapter 01</p>
                <p className="font-display text-sm mt-1 text-foreground/90">A ledger, a skyline, a future being written.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Manifesto / pillars */}
      <section id="manifesto" className="border-t hairline">
        <div className="container py-24 md:py-32">
          <div className="grid md:grid-cols-12 gap-12 items-start">
            <div className="md:col-span-5">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">Manifesto</p>
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-balance mb-8">
                Built like a workspace. Felt like a campus.
              </h2>
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border hairline">
                <img src={deskImg.url} alt="A quiet study desk lit by a brass lamp at night" loading="lazy" width={1400} height={1000} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
              </div>
            </div>
            <div className="md:col-span-7 grid sm:grid-cols-1 gap-px bg-border/60 border hairline rounded-2xl overflow-hidden">
              {pillars.map((p) => (
                <div key={p.k} className="bg-card p-8 md:p-10">
                  <div className="text-xs font-mono text-primary mb-4">{p.k}</div>
                  <h3 className="font-display text-xl font-semibold mb-2">{p.t}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-md">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Platform */}
      <section id="platform" className="border-t hairline">
        <div className="container py-24 md:py-32">
          <div className="flex items-end justify-between mb-14 flex-wrap gap-6">
            <div className="max-w-xl">
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">The platform</p>
              <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-balance">An ecosystem, not a chatbot.</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              Eight modules, designed to feel native. Architected to grow with timer, mock tests, jobs, internships, networking, communities, and events.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border/60 border hairline rounded-2xl overflow-hidden">
            {modules.map((m, i) => (
              <motion.div key={m.title}
                initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (i % 4) * 0.04 }}
                className="bg-card p-7 hover:bg-card/70 transition-colors group">
                <div className="flex items-center justify-between mb-8">
                  <m.icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{m.kw}</span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-1.5">{m.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Studio */}
      <section id="studio" className="border-t hairline">
        <div className="container py-24 md:py-32">
          <div className="relative aspect-[21/9] rounded-2xl overflow-hidden border hairline mb-16">
            <img src={libraryImg.url} alt="A grand library reading room at dawn" loading="lazy" width={1400} height={1000} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
            <div className="absolute inset-0 flex items-end p-8 md:p-12">
              <p className="font-display text-2xl md:text-4xl max-w-xl text-balance leading-tight">
                A quiet room. A long table. <span className="text-muted-foreground/70">A future being written.</span>
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-16 md:gap-24">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">About Arth A.I</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold mb-6 tracking-tight text-balance">A workspace that understands commerce.</h2>
              <p className="text-muted-foreground leading-relaxed text-balance">
                Arth A.I is built for students who care about their craft. Tutoring, notes, documents, mind maps, focus, and career unified, calm, intelligent. It is not an AI wrapper. It is a long-session companion designed for the way commerce is actually studied in India.
              </p>
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">About Arth Minds</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold mb-6 tracking-tight text-balance">The studio behind Arth.</h2>
              <p className="text-muted-foreground leading-relaxed text-balance">
                Arth Minds designs intelligent tools for ambitious students. We believe a great education product should feel like a quiet, well-organized desk, not a noisy app. We build for the long hours, the late nights, and the careers being shaped.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="border-t hairline">
        <div className="container py-24 md:py-32">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">Arthitects</p>
            <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight text-balance">The people building Arth.</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {[ARTH.founder, ARTH.network].map((p) => (
              <a key={p.name} href={p.linkedin} target="_blank" rel="noreferrer"
                 className="group glass rounded-2xl p-6 flex items-center justify-between gap-4 hover:bg-card/70 transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="grid h-14 w-14 place-items-center rounded-xl bg-muted font-display font-semibold text-foreground text-lg shrink-0">
                    {p.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-semibold truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{p.role}</div>
                  </div>
                </div>
                <Linkedin className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" strokeWidth={1.75} />
              </a>
            ))}
          </div>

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
      </section>

      {/* CTA */}
      <section className="border-t hairline">
        <div className="relative">
          <div className="absolute inset-0 -z-10">
            <img src={rotundaImg.url} alt="" loading="lazy" width={1600} height={1100} className="h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
          </div>
          <div className="container py-32 md:py-44 text-center max-w-3xl mx-auto">
            <GraduationCap className="h-7 w-7 text-primary mx-auto mb-6" strokeWidth={1.5} />
            <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight text-balance">
              Your future self is already studying.
            </h2>
            <p className="mt-6 text-muted-foreground text-balance max-w-xl mx-auto">
              Join the commerce students building their craft on Arth.
            </p>
            <div className="mt-10 flex justify-center">
              <Button asChild size="lg" className="h-12 px-7 bg-primary text-primary-foreground hover:bg-primary/90 shadow-[var(--shadow-elegant)]">
                <Link to="/auth?mode=signup">Get your Arth ID <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t hairline">
        <div className="container py-12 grid sm:grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <Logo size="sm" />
            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              The personal intelligence platform for commerce students.<br />
              Built by Arth Minds, in India.
            </p>
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Platform</p>
            <ul className="space-y-2 text-sm">
              <li><a href="#platform" className="text-foreground/80 hover:text-foreground">Modules</a></li>
              <li><a href="#manifesto" className="text-foreground/80 hover:text-foreground">Manifesto</a></li>
              <li><Link to="/auth?mode=signup" className="text-foreground/80 hover:text-foreground">Get Arth ID</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Studio</p>
            <ul className="space-y-2 text-sm">
              <li><a href="#studio" className="text-foreground/80 hover:text-foreground">About Arth Minds</a></li>
              <li><a href="#team" className="text-foreground/80 hover:text-foreground">Arthitects</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Connect</p>
            <ul className="space-y-2 text-sm">
              <li><a href={`mailto:${ARTH.email}`} className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Mail className="h-3.5 w-3.5" strokeWidth={1.75} /> {ARTH.email}</a></li>
              <li><a href={ARTH.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Instagram className="h-3.5 w-3.5" strokeWidth={1.75} /> @arth.ai.ig</a></li>
              <li><a href={ARTH.founder.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} /> Gagan</a></li>
              <li><a href={ARTH.network.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} /> Suhas</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t hairline">
          <div className="container py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground font-mono">© {new Date().getFullYear()} Arth Minds · Think Arth. Think Ahead.</p>
            <p className="text-xs text-muted-foreground font-mono inline-flex items-center gap-2"><Sparkles className="h-3 w-3 text-primary" /> Arth A.I</p>
          </div>
        </div>
      </footer>
    </main>
  );
}