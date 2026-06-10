import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { ARTH } from "@/lib/brand";
import { Sparkles, Mail, Instagram, Linkedin } from "lucide-react";

const legal = [
  { to: "/legal/terms", label: "Terms of Use" },
  { to: "/legal/privacy", label: "Privacy Policy" },
  { to: "/legal/cookies", label: "Cookie Policy" },
  { to: "/legal/community", label: "Community Guidelines" },
  { to: "/legal/trust", label: "Trust & Safety" },
];

export function SiteFooter() {
  return (
    <footer className="border-t hairline bg-background">
      <div className="container py-12 grid sm:grid-cols-2 md:grid-cols-4 gap-10">
        <div>
          <Logo size="sm" />
          <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
            The personal intelligence platform for commerce students.<br />
            Built by Arth Minds, in India.
          </p>
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Legal</p>
          <ul className="space-y-2 text-sm">
            {legal.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-foreground/80 hover:text-foreground">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Studio</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="text-foreground/80 hover:text-foreground">About Arth Minds</Link></li>
            <li><Link to="/about#team" className="text-foreground/80 hover:text-foreground">Arthitects</Link></li>
            <li><Link to="/blog" className="text-foreground/80 hover:text-foreground">Arth Minds Blog</Link></li>
            <li><Link to="/legal/trust" className="text-foreground/80 hover:text-foreground">Trust Center</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-3">Connect</p>
          <ul className="space-y-2 text-sm">
            <li><a href={`mailto:${ARTH.email}`} className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Mail className="h-3.5 w-3.5" strokeWidth={1.75} /> {ARTH.email}</a></li>
            <li><a href={ARTH.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Instagram className="h-3.5 w-3.5" strokeWidth={1.75} /> @arth.ai.ig</a></li>
            <li><a href={ARTH.founder.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"><Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} /> Gagan</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t hairline">
        <div className="container py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground font-mono">© 2026 Arth Minds. All rights reserved.</p>
          <p className="text-xs text-muted-foreground font-mono inline-flex items-center gap-2"><Sparkles className="h-3 w-3 text-primary" /> Think Arth. Think Ahead.</p>
        </div>
      </div>
    </footer>
  );
}