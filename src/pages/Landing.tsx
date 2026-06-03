import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ArrowRight, Brain, FileText, Network, Timer, Briefcase, Newspaper, Sparkles } from "lucide-react";

const modules = [
  { icon: Brain, title: "Arth AI", desc: "Commerce-tuned tutor for Accountancy, Finance, Economics, Tax & more." },
  { icon: FileText, title: "Arth Notes", desc: "Write, summarize, generate revision sheets and flashcards." },
  { icon: Network, title: "Mind Maps", desc: "Visualize concepts. Zoom, expand, export." },
  { icon: Timer, title: "Focus Timer", desc: "Pomodoro & deep-work sessions with ambient audio." },
  { icon: Briefcase, title: "Career Hub", desc: "Roadmaps for CA, CMA, MBA, Banking, Fintech." },
  { icon: Newspaper, title: "Commerce News", desc: "Editorial, distraction-free. Explained simply." },
];

const arthitects = ["Jeevan J","Kiran R Gowda","Rejish","Divya Shree","Esther Rani","Dhanvith","Bharath Kumar J","Pallavi","Srujana Ratan"];

export default function Landing() {
  return (
    <main className="min-h-dvh bg-background text-foreground overflow-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-border/40">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#modules" className="hover:text-foreground">Platform</a>
            <a href="#about" className="hover:text-foreground">About</a>
            <a href="#team" className="hover:text-foreground">Arthitects</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/auth">Sign in</Link></Button>
            <Button asChild size="sm" className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"><Link to="/auth?mode=signup">Get Arth ID</Link></Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-glow)" }} />
        <div className="container relative pt-24 pb-32 md:pt-36 md:pb-44">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs text-muted-foreground mb-6">
              <Sparkles className="h-3 w-3 text-primary" /> Commerce Student Operating System
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[1.05] tracking-tight">
              Think Arth.<br /><span className="gradient-text">Think Ahead.</span>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-xl">
              The personal intelligence platform built exclusively for commerce students in India. Learn, build, and grow — in one workspace.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-[var(--shadow-elegant)]">
                <Link to="/auth?mode=signup">Create your Arth ID <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-border/60"><a href="#modules">Explore platform</a></Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground font-mono">Your 24/7 Commerce Mentor</p>
          </motion.div>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="container py-24 border-t border-border/40">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-3">Platform</p>
          <h2 className="font-display text-3xl md:text-5xl font-semibold">An ecosystem, not a chatbot.</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border/40 border border-border/40 rounded-2xl overflow-hidden">
          {modules.map((m, i) => (
            <motion.div key={m.title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="bg-card p-8 hover:bg-card/80 transition-colors group">
              <m.icon className="h-6 w-6 text-primary mb-6" />
              <h3 className="font-display text-xl font-semibold mb-2">{m.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="container py-24 border-t border-border/40 grid md:grid-cols-2 gap-16">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-3">About Arth A.I</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mb-6">A workspace that understands commerce.</h2>
          <p className="text-muted-foreground leading-relaxed">
            Arth A.I is built for commerce students who care about their craft — from B.Com semesters and CA articleship to MBA placements. Tutoring, notes, documents, mind maps, focus, and careers — unified, calm, intelligent.
          </p>
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-secondary mb-3">About Arth Minds</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mb-6">The studio behind Arth A.I.</h2>
          <p className="text-muted-foreground leading-relaxed">
            Arth Minds designs intelligent tools for ambitious students. We believe a great education product should feel like a quiet, well-organized desk — not a noisy app.
          </p>
        </div>
      </section>

      {/* Team */}
      <section id="team" className="container py-24 border-t border-border/40">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-3">Arthitects</p>
          <h2 className="font-display text-3xl md:text-5xl font-semibold">The people building Arth.</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {[
            { name: "Gagan N Ram Rayala", role: "Chief AI Officer", featured: true },
            { name: "Suhas G", role: "Chief Networking Manager", featured: true },
          ].map((p) => (
            <div key={p.name} className="glass rounded-2xl p-6 grain relative overflow-hidden">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary font-display font-semibold text-primary-foreground text-lg">
                  {p.name.split(" ").map(n=>n[0]).slice(0,2).join("")}
                </div>
                <div>
                  <div className="font-display font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{p.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {arthitects.map(n => (
            <div key={n} className="rounded-xl border border-border/50 bg-card/40 p-4 hover:bg-card transition-colors">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted font-display font-semibold text-foreground/80 text-sm mb-3">
                {n.split(" ").map(x=>x[0]).slice(0,2).join("")}
              </div>
              <div className="text-sm font-medium">{n}</div>
              <div className="text-xs text-muted-foreground">Arthitect</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="container py-12 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Logo size="sm" />
        <p className="text-xs text-muted-foreground font-mono">© {new Date().getFullYear()} Arth Minds · Think Arth. Think Ahead.</p>
      </footer>
    </main>
  );
}