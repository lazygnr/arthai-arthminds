import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { Badge } from "@/components/ui/badge";
import { blogPosts } from "@/content/blogPosts";

type Post = { id: string; slug: string; title: string; excerpt: string | null; cover_url: string | null; tags: string[]; category: string | null; published_at: string | null; reading_time: number };

const featured = blogPosts[0];

export default function BlogIndex() {
  const [posts, setPosts] = useState<Post[]>([]);
  useEffect(() => {
    document.title = "Arth Minds Blog · Think Arth. Think Ahead.";
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", "Ideas on commerce, learning, technology, careers, and the future of education.");
    supabase.from("blog_posts").select("id,slug,title,excerpt,cover_url,tags,category,published_at,reading_time")
      .eq("status", "published").order("published_at", { ascending: false })
      .then(({ data }) => setPosts(((data as Post[]) || []).filter((p) => !blogPosts.some((s) => s.slug === p.slug))));
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <header className="border-b hairline">
        <div className="container py-4 flex items-center justify-between">
          <Logo size="sm" to="/" />
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">← Home</Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b hairline">
          <div className="pointer-events-none absolute inset-0" style={{ background: "var(--gradient-glow)" }} aria-hidden />
          <div className="container relative py-14 md:py-24">
            <p className="text-eyebrow">Arth Minds</p>
            <h1 className="mt-3 font-display font-semibold tracking-tight text-balance" style={{ fontSize: "clamp(2.5rem, 6.5vw, 4.5rem)", lineHeight: 1.05 }}>
              Think Arth. Think Ahead.
            </h1>
            <p className="mt-5 text-muted-foreground measure text-pretty text-base md:text-lg">
              Notes from the people building a smarter workspace for commerce students.
            </p>
            <p className="mt-8 text-sm text-muted-foreground/80 measure">
              <span className="font-mono uppercase tracking-widest text-[11px] text-foreground/70">Arth Minds Blog</span>
              <br />
              Ideas on commerce, learning, technology, careers, and the future of education.
            </p>
          </div>
        </section>

        <section className="container py-12 md:py-16" aria-label="Featured article">
          <p className="text-eyebrow mb-6">Featured</p>
          <Link
            to={`/blog/${featured.slug}`}
            className="group grid md:grid-cols-2 gap-8 md:gap-12 items-center rounded-3xl border hairline bg-card/50 p-5 sm:p-8 md:p-10 transition-colors hover:border-primary/40"
          >
            <div className="overflow-hidden rounded-2xl border hairline bg-background/40">
              <img
                src={featured.featuredImage}
                alt={featured.featuredAlt}
                loading="eager"
                className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-mono uppercase tracking-widest text-primary">Aug 2026 · 5 min read</p>
              <h2 className="mt-3 font-display font-semibold tracking-tight text-balance" style={{ fontSize: "clamp(1.9rem, 4vw, 3rem)", lineHeight: 1.1 }}>
                {featured.title}
              </h2>
              <p className="mt-4 text-muted-foreground text-pretty" style={{ lineHeight: 1.75 }}>
                {featured.description}
              </p>
              <p className="mt-6 text-xs font-mono uppercase tracking-widest text-muted-foreground">By {featured.author}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm text-primary">
                Read the article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        </section>

        {posts.length > 0 && (
          <section className="container pb-16 md:pb-24" aria-label="Latest articles">
            <p className="text-eyebrow mb-6">Latest</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="group rounded-2xl border hairline bg-card overflow-hidden hover:border-primary/40 transition-colors">
                  {p.cover_url && <div className="aspect-[16/9] overflow-hidden bg-muted"><img src={p.cover_url} alt={p.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform" /></div>}
                  <div className="p-5">
                    {p.category && <div className="text-[10px] font-mono uppercase tracking-widest text-primary mb-2">{p.category}</div>}
                    <h3 className="font-display text-lg font-semibold leading-tight group-hover:text-primary transition-colors">{p.title}</h3>
                    {p.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{p.excerpt}</p>}
                    <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                      <span>{p.published_at ? new Date(p.published_at).toLocaleDateString() : ""}</span>
                      <span>{p.reading_time} min read</span>
                    </div>
                    {p.tags?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {p.tags.slice(0, 3).map((t) => <Badge key={t} variant="outline" className="text-[10px] font-mono">{t}</Badge>)}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
