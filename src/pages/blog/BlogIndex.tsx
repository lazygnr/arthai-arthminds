import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

type Post = { id: string; slug: string; title: string; excerpt: string | null; cover_url: string | null; tags: string[]; category: string | null; published_at: string | null; reading_time: number };

export default function BlogIndex() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  useEffect(() => {
    document.title = "Arth Minds Blog · Think Arth. Think Ahead.";
    supabase.from("blog_posts").select("id,slug,title,excerpt,cover_url,tags,category,published_at,reading_time")
      .eq("status", "published").order("published_at", { ascending: false })
      .then(({ data }) => setPosts((data as Post[]) || []));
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
          <p className="text-xs font-mono uppercase tracking-widest text-primary">Arth Minds Blog</p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight mt-2">Notes from the studio.</h1>
          <p className="text-muted-foreground mt-3">Essays on commerce, AI for students, and how we're building Arth A.I.</p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts === null
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)
            : posts.length === 0
              ? <p className="text-muted-foreground text-sm">No posts yet. Check back soon.</p>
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
      </main>
      <SiteFooter />
    </div>
  );
}