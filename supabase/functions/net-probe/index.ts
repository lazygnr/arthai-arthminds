import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const TARGETS = [
  "https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.livemint.com%2Frss%2Fcompanies",
  "https://api.codetabs.com/v1/proxy?quest=https%3A%2F%2Fwww.livemint.com%2Frss%2Fcompanies",
  "https://corsproxy.io/?url=https%3A%2F%2Fwww.livemint.com%2Frss%2Fcompanies",
  "https://api.allorigins.win/raw?url=https%3A%2F%2Fwww.livemint.com%2Frss%2Fcompanies",
  "https://www.livemint.com/rss/companies",
  "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
  "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en",
  "https://feeds.feedburner.com/ndtvprofit-latest",
  "https://www.thehindubusinessline.com/feeder/default.rss",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const out: Record<string, string> = {};
  await Promise.all(TARGETS.map(async (u) => {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(12000) });
      const text = await r.text();
      out[u] = `${r.status} len=${text.length} head=${text.slice(0, 60).replace(/\s+/g, " ")}`;
    } catch (e) {
      out[u] = `ERR ${String(e).slice(0, 80)}`;
    }
  }));
  return new Response(JSON.stringify(out, null, 1), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
