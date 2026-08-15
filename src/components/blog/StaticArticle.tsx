import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { StaticPost, tocSections } from "@/data/blogPosts";
import { ArticleShare } from "@/components/blog/ArticleShare";

export function StaticArticle({ post }: { post: StaticPost }) {
  const sections = tocSections(post);
  const [active, setActive] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [post.slug]);

  return (
    <article className="container py-10 md:py-16">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-fast"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} /> Arth Minds Blog
      </Link>

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-14">
        <div className="min-w-0">
          <header className="max-w-[760px]">
            <p className="text-eyebrow">Arth Minds Blog</p>
            <h1 className="font-display font-semibold tracking-tight mt-4 text-[clamp(2.6rem,7vw,5rem)] leading-[1.05]">
              {post.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-muted-foreground">
              <span>Published by {post.author}</span>
              <span aria-hidden className="text-muted-foreground/40">·</span>
              <time dateTime={post.dateISO}>{post.date}</time>
              <span aria-hidden className="text-muted-foreground/40">·</span>
              <span>{post.readingTime}</span>
            </div>
            <div className="mt-6">
              <ArticleShare title={post.title} description={post.description} />
            </div>
          </header>

          <div className="relative mt-10 md:mt-14 overflow-hidden rounded-2xl border hairline bg-card">
            <div className="absolute inset-0 pointer-events-none" style={{ background: "var(--gradient-glow)" }} />
            <img
              src={post.featuredImage}
              alt="The Arth A.I. emblem rendered in three dimensions"
              loading="lazy"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="mt-12 max-w-[720px]">
            {post.blocks.map((b, i) => {
              if (b.type === "h2")
                return (
                  <h2
                    key={i}
                    id={b.id}
                    className="scroll-mt-24 font-display font-semibold tracking-tight mt-16 mb-6 text-[clamp(1.65rem,3.4vw,2.5rem)] leading-tight"
                  >
                    {b.text}
                  </h2>
                );
              if (b.type === "lead")
                return (
                  <p key={i} className="text-lg md:text-xl text-foreground/90 leading-[1.75] mb-6 text-pretty">
                    {b.text}
                  </p>
                );
              if (b.type === "emph")
                return (
                  <p
                    key={i}
                    className="my-8 border-l-2 border-primary/60 pl-5 font-display text-xl md:text-2xl leading-snug text-foreground text-pretty"
                  >
                    {b.text}
                  </p>
                );
              if (b.type === "list")
                return (
                  <ul key={i} className="my-6 space-y-2.5">
                    {b.items.map((it) => (
                      <li key={it} className="flex items-start gap-3 text-[1.02rem] leading-[1.75] text-foreground/85">
                        <span aria-hidden className="mt-[0.7em] h-1 w-4 shrink-0 rounded-full bg-primary/60" />
                        {it}
                      </li>
                    ))}
                  </ul>
                );
              return (
                <p key={i} className="text-[1.02rem] leading-[1.8] text-foreground/85 mb-4 text-pretty">
                  {b.text}
                </p>
              );
            })}
          </div>

          <section className="mt-20 max-w-[720px] rounded-2xl border hairline bg-card p-8 md:p-12 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none" style={{ background: "var(--gradient-glow)" }} />
            <div className="relative">
              <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Think Arth. Think Ahead.</h2>
              <p className="text-muted-foreground mt-3">Explore the workspace built for commerce students.</p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link
                  to="/app"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-fast hover:opacity-90"
                >
                  Explore Arth AI <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center justify-center gap-2 rounded-full border hairline px-6 py-3 text-sm font-medium text-foreground transition-fast hover:border-primary/40"
                >
                  Get your Arth ID <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          </section>
        </div>

        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="text-eyebrow">On this page</p>
            <ul className="mt-4 space-y-2.5 border-l hairline pl-4">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={`block text-sm leading-snug transition-fast ${
                      active === s.id ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </article>
  );
}