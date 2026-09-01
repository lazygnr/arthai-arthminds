const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_CHARS = 90_000;

function clip(text: string) {
  if (!text) return "";
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) + "\n\n[content truncated]" : text;
}

function fail(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function gateway(body: unknown) {
  return await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": Deno.env.get("LOVABLE_API_KEY") ?? "",
    },
    body: JSON.stringify(body),
  });
}

function parseJson(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw);
  } catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("bad json");
    return JSON.parse(m[0]);
  }
}

const MINDMAP_SHAPE = `{
  "title": "string, the map title",
  "summary": "one short sentence about the topic",
  "root": {
    "label": "central topic",
    "detail": "one sentence",
    "children": [
      {
        "label": "branch",
        "detail": "one or two sentences explaining it",
        "children": [
          { "label": "sub branch", "detail": "one sentence", "children": [] }
        ]
      }
    ]
  }
}`;

const CONCEPT_SHAPE = `{
  "concepts": [
    { "title": "short concept name", "summary": "one sentence", "subject": "Accountancy | Finance | Economics | Business Studies | Marketing | Taxation | Business Law | Other", "related": ["other concept name in this list"] }
  ]
}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const jwt = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!jwt) return fail(401, "Sign in to use Arth knowledge tools.");
  const userRes = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${jwt}`, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
  });
  if (!userRes.ok) return fail(401, "Your session has expired. Sign in again.");

  if (!Deno.env.get("LOVABLE_API_KEY")) return fail(500, "AI is not configured for this workspace.");

  try {
    const { mode, topic, context, depth, breadth, title, text } = await req.json();

    const base = `You are Arth, a commerce study assistant for Indian students (B.Com, BBA, CA, CMA, CS, MBA). Use Indian context (INR, GST, SEBI, RBI, ICAI, Companies Act) where relevant. Never use em dashes. Reply with JSON only.`;

    if (mode === "mindmap") {
      const subject = typeof topic === "string" ? topic.trim() : "";
      const ctx = typeof context === "string" ? clip(context) : "";
      if (!subject && !ctx) return fail(400, "A topic or some source content is required.");

      const levels = Math.min(Math.max(Number(depth) || 3, 2), 4);
      const perLevel = Math.min(Math.max(Number(breadth) || 5, 3), 8);

      const instruction = ctx
        ? `Build the map strictly from the source content below. Do not add material the source does not support.\n\nSOURCE (${subject || "untitled"}):\n${ctx}`
        : `Build the map from your own knowledge of the topic: ${subject}`;

      const res = await gateway({
        model: "google/gemini-2.5-flash",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `${base}\nProduce a study mind map as JSON matching this shape exactly:\n${MINDMAP_SHAPE}\n\nRules: exactly ${levels} levels deep including the centre. Between 4 and ${perLevel} branches at the first level. Labels must be short, 2 to 5 words, no trailing punctuation. Every node needs a useful "detail" a student can revise from. Leaf nodes use an empty children array.`,
          },
          { role: "user", content: instruction },
        ],
      });
      if (!res.ok) return fail(res.status, await res.text());
      const json = await res.json();
      const parsed = parseJson(json.choices?.[0]?.message?.content ?? "{}");
      return new Response(JSON.stringify({ map: parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (mode === "concepts") {
      const body = typeof text === "string" ? clip(text) : "";
      if (!body.trim()) return fail(400, "There is no content to read yet.");
      const res = await gateway({
        model: "google/gemini-2.5-flash",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `${base}\nExtract the commerce concepts this material is actually about, as JSON matching:\n${CONCEPT_SHAPE}\n\nRules: between 3 and 10 concepts. Titles are canonical concept names (for example "Input Tax Credit", "Depreciation", "Working Capital"), not sentences. "related" may only contain titles that also appear in this same list.`,
          },
          { role: "user", content: `TITLE: ${title || "Untitled"}\n\n${body}` },
        ],
      });
      if (!res.ok) return fail(res.status, await res.text());
      const json = await res.json();
      const parsed = parseJson(json.choices?.[0]?.message?.content ?? "{}");
      return new Response(JSON.stringify({ concepts: parsed.concepts ?? [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return fail(400, "Unknown mode.");
  } catch (e) {
    return fail(500, String(e));
  }
});
