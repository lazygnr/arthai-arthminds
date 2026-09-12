import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const FEEDS: { url: string; source: string; category: string }[] = [
  { url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms", source: "Economic Times", category: "Markets" },
  { url: "https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms", source: "Economic Times", category: "Economy" },
  { url: "https://www.livemint.com/rss/companies", source: "Mint", category: "Corporate" },
  { url: "https://www.rbi.org.in/pressreleases_rss.xml", source: "RBI", category: "Policy" },
];

function fail(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function tag(xml: string, name: string): string {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  if (!m) return "";
  return m[1].replace(/<!\\[CDATA\\[|\\]\\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\\s+/g, " ").trim();
}

function parseItems(xml: string, _feedSource: string, category: string) {
  const items: { title: string; link: string; source: string; category: string }[] = [];
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const b of blocks.slice(0, 8)) {
    const title = tag(b, "title").replace(/ - [^-]+$/, "").trim();
    const link = tag(b, "link");
    const source = tag(b, "source") || _feedSource;
    if (title && link) items.push({ title, link, source, category });
  }
  return items;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const jwt = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!jwt) return fail(401, "Sign in to read the Arth news digest.");
  const anonRes = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${jwt}`, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
  });
  if (!anonRes.ok) return fail(401, "Your session has expired. Sign in again.");

  const svc = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  const today = new Date().toISOString().slice(0, 10);
  const { data: cached } = await svc
    .from("news_digest")
    .select("digest_date, items, feed_count, created_at")
    .eq("digest_date", today)
    .maybeSingle();
  if (cached && Array.isArray(cached.items) && cached.items.length) {
    return new Response(JSON.stringify({ digest: cached, cached: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return fail(500, "AI is not configured for this workspace.");

  try {
    const settled = await Promise.allSettled(
      FEEDS.map(async (f) => {
        const bridge = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(f.url)}`;
        const r = await fetch(bridge);
        if (!r.ok) throw new Error(`feed ${f.source} ${r.status}`);
        const data = await r.json();
        if (data.status !== "ok" || !Array.isArray(data.items)) throw new Error(`feed ${f.source} bad payload`);
        return (data.items as { title?: string; link?: string }[]).slice(0, 8)
          .filter((it) => it.title && it.link)
          .map((it) => ({ title: String(it.title), link: String(it.link), source: f.source, category: f.category }));
      }),
    );
    const raw = settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []));
    const feedCount = settled.filter((s) => s.status === "fulfilled" && s.value.length).length;
    console.log("feeds:", settled.map((s, i) => s.status === "fulfilled" ? `${FEEDS[i].source}:${s.value.length}` : `${FEEDS[i].source}:ERR ${s.reason}`).join(", "));
    if (!raw.length) {
      const detail = settled.map((s, i) => s.status === "fulfilled" ? `${FEEDS[i].category}:${s.value.length}` : `${FEEDS[i].category}:ERR ${String(s.reason).slice(0, 80)}`).join(" | ");
      console.log("feed failure detail:", detail);
      return fail(502, `The news sources are unreachable right now. Try again later. [${detail}]`);
    }

    const picked = raw.slice(0, 14);
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are Arth, a commerce tutor for Indian students. You are given real headlines with source links. For each item return a JSON object with key "items": an array where each element has:
- "title": a clean, accurate headline (rewrite only for clarity, never change facts)
- "summary": 2 to 3 sentences in plain student language explaining what happened
- "takeaway": one sentence on why this matters for a commerce student
- "category": exactly one of "Markets", "Economy", "Policy", "Corporate"
- "source": the source name given
- "link": the exact link given, unchanged
Rules: use only facts in the provided headlines. Never invent numbers, names or events. Do not use em dashes. If a headline is not about commerce, finance, the economy or business, skip it. Keep at most 12 items.`,
          },
          { role: "user", content: JSON.stringify(picked) },
        ],
      }),
    });
    if (!res.ok) return fail(res.status, await res.text());
    const json = await res.json();
    const rawOut = json.choices?.[0]?.message?.content ?? "{}";
    let items: unknown[] = [];
    try {
      const parsed = JSON.parse(rawOut);
      items = Array.isArray(parsed.items) ? parsed.items : [];
    } catch {
      const m = rawOut.match(/\{[\s\S]*\}/);
      if (m) {
        try { items = JSON.parse(m[0]).items || []; } catch { /* fall through */ }
      }
    }
    if (!items.length) return fail(502, "Arth could not summarise today's news. Try again in a moment.");

    // Safety: keep only items whose link came from the real feeds (no invented URLs).
    const validLinks = new Set(picked.map((p) => p.link));
    const clean = items.filter((it: any) => it && typeof it.title === "string" && validLinks.has(it.link));
    if (!clean.length) return fail(502, "Arth could not summarise today's news. Try again in a moment.");

    const { data: saved, error } = await svc
      .from("news_digest")
      .upsert({ digest_date: today, items: clean, feed_count: feedCount }, { onConflict: "digest_date" })
      .select("digest_date, items, feed_count, created_at")
      .single();
    if (error) return fail(500, error.message);

    return new Response(JSON.stringify({ digest: saved, cached: false }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return fail(500, String(e));
  }
});
