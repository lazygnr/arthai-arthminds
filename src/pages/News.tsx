import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { BookmarkPlus, Check, ExternalLink, Newspaper, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type NewsItem = {
  title: string;
  summary: string;
  takeaway: string;
  category: "Markets" | "Economy" | "Policy" | "Corporate";
  source: string;
  link: string;
};

type Digest = { digest_date: string; items: NewsItem[]; feed_count: number; created_at: string };

const CATEGORIES = ["All", "Markets", "Economy", "Policy", "Corporate"] as const;

export default function News() {
  const { toast } = useToast();
  const [digest, setDigest] = useState<Digest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [savedLinks, setSavedLinks] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/news-digest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: "{}",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 402) throw new Error("AI credits are used up. Add credits in workspace settings to continue.");
        if (res.status === 429) throw new Error("Arth is busy right now. Please try again in a moment.");
        throw new Error(typeof json.error === "string" ? json.error : "Could not load today's briefing.");
      }
      setDigest(json.digest ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load today's briefing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveToNotes = async (item: NewsItem) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const content = `## ${item.title}\n\n${item.summary}\n\n**Why it matters:** ${item.takeaway}\n\nSource: [${item.source}](${item.link})`;
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      title: item.title.slice(0, 120),
      content,
      tags: ["news", item.category.toLowerCase()],
    });
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
    } else {
      setSavedLinks((s) => new Set(s).add(item.link));
      toast({ title: "Saved to Arth Notes" });
    }
  };

  const items = digest?.items ?? [];
  const filtered = category === "All" ? items : items.filter((i) => i.category === category);

  return (
    <div className="container max-w-3xl py-10 px-4">
      <header className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold flex items-center gap-3">
            <Newspaper className="h-6 w-6 text-primary" /> Commerce News
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            {digest
              ? `Today's briefing, ${new Date(digest.digest_date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}. Summarised from ${digest.feed_count} live sources.`
              : "Real headlines, explained simply for commerce students."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="shrink-0 gap-2">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </header>

      {loading && !digest && (
        <div className="rounded-2xl border border-border/60 bg-card p-10 text-center text-muted-foreground text-sm">
          Arth is reading today's business news. This can take a moment on the first load of the day.
        </div>
      )}

      {error && !digest && (
        <div className="rounded-2xl border border-destructive/40 bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={load}>Try again</Button>
        </div>
      )}

      {digest && (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  category === c
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing in this category today.</p>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => (
                <article key={item.link} className="rounded-2xl border border-border/60 bg-card p-6">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 font-medium">{item.category}</span>
                    <span>{item.source}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold leading-snug">{item.title}</h2>
                  <p className="text-sm text-foreground/80 leading-relaxed mt-2">{item.summary}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-2">
                    <span className="font-medium text-foreground/70">Why it matters:</span> {item.takeaway}
                  </p>
                  <div className="flex items-center gap-2 mt-4">
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"
                    >
                      Read the full story <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="text-border">·</span>
                    <button
                      onClick={() => saveToNotes(item)}
                      disabled={savedLinks.has(item.link)}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-60"
                    >
                      {savedLinks.has(item.link) ? <Check className="h-3 w-3" /> : <BookmarkPlus className="h-3 w-3" />}
                      {savedLinks.has(item.link) ? "Saved" : "Save to Notes"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground mt-8">
            Headlines come from live public feeds and are summarised by Arth. Always check the original source before relying on a story. Want to go deeper? <Link to="/app/ai" className="text-primary hover:underline">Ask Arth</Link> about any topic.
          </p>
        </>
      )}
    </div>
  );
}
