import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Link2, Share2 } from "lucide-react";
import type { BlogPost } from "@/content/blogPosts";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SITE = "https://arthai-arthminds.lovable.app";

function useHead(post: BlogPost) {
  useEffect(() => {
    const url = `${SITE}/blog/${post.slug}`;
    const prevTitle = document.title;
    document.title = `${post.title} | Arth Minds Blog`;
    const created: HTMLElement[] = [];
    const setMeta = (attr: "name" | "property", key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
        created.push(el);
      }
      el.setAttribute("content", value);
    };
    setMeta("name", "description", post.description);
    setMeta("property", "og:title", post.title);
    setMeta("property", "og:description", post.description);
    setMeta("property", "og:type", "article");
    setMeta("property", "og:url", url);
    setMeta("property", "article:published_time", post.dateISO);
    setMeta("property", "article:author", post.author);
    setMeta("name", "twitter:title", post.title);
    setMeta("name", "twitter:description", post.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
      created.push(canonical);
    }
    canonical.href = url;

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      datePublished: post.dateISO,
      author: { "@type": "Organization", name: post.author },
      publisher: { "@type": "Organization", name: "Arth Minds" },
      mainEntityOfPage: url,
    });
    document.head.appendChild(ld);

    return () => {
      document.title = prevTitle;
      created.forEach((el) => el.remove());
      ld.remove();
    };
  }, [post]);
}

function ShareControls({ post }: { post: BlogPost }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : `${SITE}/blog/${post.slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.description, url });
      } catch { /* dismissed */ }
    } else {
      copy();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={copy} aria-label="Copy link to this article">
        {copied ? <Check className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
        Copy link
      </Button>
      <Button variant="ghost" size="sm" onClick={share} aria-label="Share this article">
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        Share
      </Button>
    </div>
  );
}

function Toc({ post, active }: { post: BlogPost; active: string }) {
  const items = post.content.filter((b) => b.type === "h2") as Extract<BlogPost["content"][number], { type: "h2" }>[];
  return (
    <nav aria-label="On this page" className="sticky top-24">
      <p className="text-eyebrow mb-3">On this page</p>
      <ul className="space-y-2 border-l hairline pl-4">
        {items.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={`block text-[13px] leading-snug transition-colors ${
                active === h.id ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function BlogArticle({ post }: { post: BlogPost }) {
  useHead(post);
  const [active, setActive] = useState("");
  const headingIds = useMemo(
    () => post.content.filter((b) => b.type === "h2").map((b) => (b as { id: string }).id),
    [post],
  );

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    headingIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [headingIds]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px]" style={{ background: "var(--gradient-glow)" }} aria-hidden />
      <div className="container relative py-10 md:py-16">
        <Link to="/blog" className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} /> Arth Minds Blog
        </Link>

        <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:gap-12">
          <article className="min-w-0 mx-auto w-full" style={{ maxWidth: "42rem" }}>
            <header className="animate-in fade-in duration-500">
              <p className="text-eyebrow">{post.eyebrow}</p>
              <h1 className="mt-3 font-display font-semibold tracking-tight text-balance" style={{ fontSize: "clamp(2.6rem, 7vw, 4.75rem)", lineHeight: 1.04 }}>
                {post.title}
              </h1>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
                <span>Published by {post.author}</span>
                <span aria-hidden>·</span>
                <time dateTime={post.dateISO}>{post.date}</time>
                <span aria-hidden>·</span>
                <span>{post.readingTime}</span>
              </div>
              <p className="mt-8 text-lg md:text-xl text-foreground/85 text-pretty" style={{ lineHeight: 1.75 }}>
                {post.intro}
              </p>
              <div className="mt-8 pt-6 border-t hairline">
                <ShareControls post={post} />
              </div>
            </header>

            <div className="mt-10 overflow-hidden rounded-2xl border hairline bg-card">
              <img
                src={post.featuredImage}
                alt={post.featuredAlt}
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>

            <div className="mt-12 space-y-6" style={{ fontSize: "1.0625rem", lineHeight: 1.8 }}>
              {post.content.map((b, i) => {
                if (b.type === "h2") {
                  return (
                    <h2
                      key={i}
                      id={b.id}
                      className="font-display font-semibold tracking-tight scroll-mt-24 pt-10 mt-4 border-t hairline text-pretty"
                      style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.5rem)", lineHeight: 1.15 }}
                    >
                      {b.text}
                    </h2>
                  );
                }
                if (b.type === "em") {
                  return (
                    <p key={i} className="my-8 border-l-2 border-primary/60 pl-5 font-display text-xl md:text-2xl font-medium tracking-tight text-foreground text-pretty" style={{ lineHeight: 1.4 }}>
                      {b.text}
                    </p>
                  );
                }
                if (b.type === "lines") {
                  return (
                    <div key={i} className="my-8 space-y-1.5 text-foreground/85">
                      {b.items.map((l) => <p key={l}>{l}</p>)}
                    </div>
                  );
                }
                if (b.type === "list") {
                  return (
                    <ul key={i} className="my-8 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                      {b.items.map((l) => (
                        <li key={l} className="flex items-start gap-3 text-foreground/85">
                          <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden />
                          <span>{l}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i} className="text-foreground/85 text-pretty">{b.text}</p>;
              })}
            </div>

            <div className="mt-16 text-center">
              <p className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Think Arth. Think Ahead.</p>
              <p className="mt-2 text-muted-foreground">Welcome to Arth AI.</p>
            </div>

            <section className="mt-14 rounded-2xl border hairline bg-card/60 p-8 md:p-10 text-center" aria-label="Explore Arth AI">
              <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Think Arth. Think Ahead.</h2>
              <p className="mt-3 text-muted-foreground">Explore the workspace built for commerce students.</p>
              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Button asChild size="lg">
                  <Link to="/app">Explore Arth AI <ArrowRight className="h-4 w-4" strokeWidth={1.75} /></Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/auth">Get your Arth ID <ArrowRight className="h-4 w-4" strokeWidth={1.75} /></Link>
                </Button>
              </div>
            </section>

            <div className="mt-12 flex items-center justify-between gap-4 border-t hairline pt-6">
              <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} /> Arth Minds Blog
              </Link>
              <ShareControls post={post} />
            </div>
          </article>

          <aside className="hidden lg:block">
            <Toc post={post} active={active} />
          </aside>
        </div>
      </div>
    </div>
  );
}
