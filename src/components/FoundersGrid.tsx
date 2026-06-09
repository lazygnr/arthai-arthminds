import { Linkedin, Quote } from "lucide-react";
import gagan from "@/assets/gagan.jpg.asset.json";
import suhas from "@/assets/suhas.jpg.asset.json";
import { ARTH } from "@/lib/brand";

const founders = [
  {
    name: "Gagan N Ram Rayala",
    role: "Founder & Chief AI Officer",
    photo: gagan.url,
    linkedin: ARTH.founder.linkedin,
    quote:
      "We believe every commerce student deserves access to better learning, guidance, and opportunities.",
  },
  {
    name: "Suhas G",
    role: "Co-Founder & Chief Networking Manager",
    photo: suhas.url,
    linkedin: ARTH.network.linkedin,
    quote:
      "Arth is the companion we wish we had — patient, prepared, and made for the way commerce is actually studied.",
  },
];

export function FoundersGrid() {
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      {founders.map((p) => (
        <article
          key={p.name}
          className="group relative rounded-2xl border hairline bg-card/60 backdrop-blur p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_60px_-30px_hsl(178_62%_48%/0.45)] hover:border-primary/40"
        >
          <div className="flex items-start gap-5">
            <div className="relative h-20 w-20 shrink-0 rounded-2xl overflow-hidden ring-1 ring-border bg-muted">
              <img
                src={p.photo}
                alt={`${p.name} — ${p.role}`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent pointer-events-none" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display font-semibold text-lg leading-tight truncate">{p.name}</div>
              <div className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider mt-1">
                {p.role}
              </div>
              <a
                href={p.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label={`${p.name} on LinkedIn`}
                className="inline-flex items-center gap-1.5 mt-3 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="h-3.5 w-3.5" strokeWidth={1.75} /> LinkedIn
              </a>
            </div>
          </div>
          <blockquote className="mt-5 pt-5 border-t hairline relative">
            <Quote className="absolute -top-0 left-0 h-3 w-3 text-primary/70" />
            <p className="text-sm text-foreground/85 leading-relaxed italic pl-5">
              {p.quote}
            </p>
          </blockquote>
        </article>
      ))}
    </div>
  );
}