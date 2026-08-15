import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { getStaticPost } from "@/data/blogPosts";
import { StaticArticle } from "@/components/blog/StaticArticle";

const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

type Post = { title: string; excerpt: string | null; content_md: string; cover_url: string | null; tags: string[]; category: string | null; published_at: string | null; reading_time: number };

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const staticPost = getStaticPost(slug);

  useEffect(() => {
    if (!slug || staticPost) return;
    supabase.from("blog_posts").select("title,excerpt,content_md,cover_url,tags,category,published_at,reading_time")
      .eq("slug", slug).eq("status", "published").maybeSingle()
      .then(({ data }) => {
        const p = data as Post | null;
        setPost(p);
        if (p) {
          document.title = `${p.title} · Arth Minds Blog`;
          const m = document.querySelector('meta[name="description"]');
          if (m && p.excerpt) m.setAttribute("content", p.excerpt);
        }
      });
  }, [slug, staticPost]);

  useEffect(() => {
    if (!staticPost) return;
    const url = `https://arthai-arthminds.lovable.app/blog/${staticPost.slug}`;
    document.title = `${staticPost.title} | Arth Minds Blog`;
    setMeta('meta[name="description"]', "name", "description", staticPost.description);
    setMeta('meta[property="og:title"]', "property", "og:title", staticPost.title);
    setMeta('meta[property="og:description"]', "property", "og:description", staticPost.description);
    setMeta('meta[property="og:type"]', "property", "og:type", "article");
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setMeta('meta[property="article:published_time"]', "property", "article:published_time", staticPost.dateISO);
    setMeta('meta[property="article:author"]', "property", "article:author", staticPost.author);
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", staticPost.title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", staticPost.description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [staticPost]);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <header className="border-b hairline">
        <div className="container py-4 flex items-center justify-between">
          <Logo size="sm" to="/" />
          <Link to="/blog" className="text-xs text-muted-foreground hover:text-foreground">← All posts</Link>
        </div>
      </header>
      {staticPost ? (
        <main className="flex-1">
          <StaticArticle post={staticPost} />
        </main>
      ) : (
      <main className="flex-1 container max-w-3xl py-12 md:py-16">
        {post === undefined ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : post === null ? (
          <div className="text-center py-20">
            <h1 className="font-display text-2xl">Post not found</h1>
            <Link to="/blog" className="text-primary text-sm mt-3 inline-block">← Back to blog</Link>
          </div>
        ) : (
          <article>
            {post.category && <p className="text-xs font-mono uppercase tracking-widest text-primary">{post.category}</p>}
            <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight mt-2">{post.title}</h1>
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground font-mono">
              <span>{post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</span>
              <span>·</span>
              <span>{post.reading_time} min read</span>
            </div>
            {post.cover_url && (
              <div className="mt-8 rounded-2xl overflow-hidden border hairline">
                <img src={post.cover_url} alt={post.title} className="w-full h-auto object-cover" />
              </div>
            )}
            <div className="prose prose-invert prose-sm md:prose-base mt-8 max-w-none prose-headings:font-display prose-a:text-primary">
              <ReactMarkdown>{post.content_md}</ReactMarkdown>
            </div>
            {post.tags?.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-1.5">
                {post.tags.map((t) => <Badge key={t} variant="outline" className="text-[10px] font-mono">{t}</Badge>)}
              </div>
            )}
          </article>
        )}
      </main>
      )}
      <SiteFooter />
    </div>
  );
}