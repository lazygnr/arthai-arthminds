import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { staticPosts } from "@/data/blogPosts";
import { ArrowRight } from "lucide-react";

type Post = { id: string; slug: string; title: string; excerpt: string | null; cover_url: string | null; tags: string[]; category: string | null; published_at: string | null; reading_time: number };

export default function BlogIndex() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const featured = staticPosts[0];
  useEffect(() => {
    document.title = "Arth Minds Blog | Think Arth. Think Ahead.";
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", "Ideas on commerce, learning, technology, careers, and the future of education.");
    supabase.from("blog_posts").select("id,slug,title,excerpt,cover_url,tags,category,published_at,reading_time")
      .eq("status", "published").order("published_at", { ascending: false })
      .then(({ data }) => setPosts(((data as Post[]) || []).filter((p) => !staticPosts.some((s) => s.slug === p.slug))));
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <header className="border-b hairline">
        <div className="container py-4 flex items-center justify-between">
          <Logo size="sm" to="/" />
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">← Home</Link>
        </div>
      </header>
      <main className="flex-1 container py-12 md:py-16">
        <div className="max-w-2xl">
          <p className="text-eyebrow">Arth Minds</p>
          <h1 className="font-display font-semibold tracking-tight mt-3 text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.05]">
            Think Arth. Think Ahead.
          </h1>
          <p className="text-muted-foreground mt-4 text-base md:text-lg leading-relaxed text-pretty">
            Notes from the people building a smarter workspace for commerce students.
          </p>
          <p className="text-sm text-muted-foreground/80 mt-3">
            Ideas on commerce, learning, technology, careers, and the future of education.
          </p>
        </div>

        {featured && (
          <section aria-label="Featured article" className="mt-12 md:mt-16">
            <p className="text-eyebrow">Featured</p>
            <Link
              to={`/blog/${featured.slug}`}
              className="group mt-4 block overflow-hidden rounded-2xl border hairline bg-card transition-base hover:border-primary/40"
            >
              <div className="grid md:grid-cols-2">
                <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px] overflow-hidden bg-muted">
                  <img
                    src={featured.featuredImage}
                    alt="The Arth A.I. emblem rendered in three dimensions"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "var(--gradient-glow)" }} />
                </div>
                <div className="p-7 md:p-10 flex flex-col justify-center">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
                    {featured.date} · {featured.readingTime}
                  </p>
                  <h2 className="font-display text-2xl md:text-4xl font-semibold tracking-tight mt-3 group-hover:text-primary transition-colors">
                    {featured.title}
                  </h2>
                  <p className="text-muted-foreground mt-4 leading-relaxed text-pretty">{featured.description}</p>
                  <p className="mt-6 text-xs font-mono text-muted-foreground">By {featured.author}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm text-primary">
                    Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                  </span>
                </div>
              </div>
            </Link>
          </section>
        )}

        {(posts === null || posts.length > 0) && (
        <div className="mt-16">
          <p className="text-eyebrow">Latest</p>
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts === null
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)
            : posts.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="group rounded-2xl border hairline bg-card overflow-hidden hover:border-primary/40 transition-colors">
                  {p.cover_url && <div className="aspect-[16/9] overflow-hidden bg-muted"><img src={p.cover_url} alt={p.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform" /></div>}
                  <div className="p-5">
                    {p.category && <div className="text-[10px] font-mono uppercase tracking-widest text-primary mb-2">{p.category}</div>}
                    <h2 className="font-display text-lg font-semibold leading-tight group-hover:text-primary transition-colors">{p.title}</h2>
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
        </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}