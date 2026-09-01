const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_CHARS = 120_000;

function clip(text: string) {
  if (!text) return "";
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) + "\n\n[document truncated]" : text;
}

const ANALYSIS_SHAPE = `{
  "summary": "string",
  "key_concepts": [{ "title": "string", "explanation": "string", "page": 1 }],
  "definitions": [{ "term": "string", "definition": "string", "page": 1 }],
  "numbers": [{ "label": "string", "value": "string", "context": "string", "page": 1 }],
  "examples": [{ "title": "string", "detail": "string", "page": 1 }],
  "revision_notes": "markdown string",
  "questions": {
    "short_answer": ["string"],
    "conceptual": ["string"],
    "exam_style": ["string"],
    "mcq": [{ "question": "string", "options": ["string"], "answer": "string" }]
  },
  "faq": [{ "question": "string", "answer": "string", "page": 1 }],
  "suggested_prompts": ["string"]
}`;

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

function fail(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const jwt = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!jwt) return fail(401, "Sign in to use Arth document intelligence.");
  const userRes = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${jwt}`, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
  });
  if (!userRes.ok) return fail(401, "Your session has expired. Sign in again.");

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return fail(500, "AI is not configured for this workspace.");


  try {
    const { mode, documents, question, history, allowGeneral } = await req.json();

    const docs: { title: string; text: string }[] = Array.isArray(documents) ? documents : [];
    if (!docs.length) return fail(400, "No document content was provided.");

    const corpus = docs
      .map((d) => `### DOCUMENT: ${d.title}\n${clip(d.text)}`)
      .join("\n\n");

    const grounding = `The document text below is annotated with page markers written as [[page N]]. Use them to cite pages accurately. Never invent a page number: only cite a page marker that appears in the text.`;

    if (mode === "analyze") {
      const res = await gateway({
        model: "google/gemini-2.5-flash",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are Arth, a commerce study assistant for Indian students (B.Com, BBA, CA, CMA, CS, MBA). Analyse the supplied document and reply with JSON only, matching this shape exactly:\n${ANALYSIS_SHAPE}\n\n${grounding}\nUse only what the document actually contains. If a section has nothing, return an empty array or empty string. Use Indian context (INR, GST, SEBI, RBI, ICAI) where the document does. Do not use em dashes.`,
          },
          { role: "user", content: corpus },
        ],
      });
      if (!res.ok) return fail(res.status, await res.text());
      const json = await res.json();
      const raw = json.choices?.[0]?.message?.content ?? "{}";
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const m = raw.match(/\{[\s\S]*\}/);
        if (!m) return fail(502, "Arth could not complete the analysis. Try again.");
        parsed = JSON.parse(m[0]);
      }
      return new Response(JSON.stringify({ analysis: parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (mode === "ask") {
      if (typeof question !== "string" || !question.trim()) return fail(400, "A question is required.");
      const sys = allowGeneral
        ? `You are Arth, a commerce tutor. Answer using the documents first. Where you go beyond them, clearly label that part as "Beyond this document". ${grounding}`
        : `You are Arth, a commerce tutor. Answer ONLY with information supported by the documents below. ${grounding} End each factual claim with a citation like (Source: Page 14). If the documents do not contain the answer, reply exactly: "I couldn't find that information in this document." and nothing else. Do not use em dashes.`;

      const res = await gateway({
        model: "google/gemini-2.5-flash",
        stream: true,
        messages: [
          { role: "system", content: `${sys}\n\nDOCUMENTS:\n${corpus}` },
          ...(Array.isArray(history) ? history.slice(-8) : []),
          { role: "user", content: question },
        ],
      });
      if (!res.ok) return fail(res.status, await res.text());
      return new Response(res.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
      });
    }

    return fail(400, "Unknown mode.");
  } catch (e) {
    return fail(500, String(e));
  }
});
