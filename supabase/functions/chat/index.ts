const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { messages, profile, memories, stream = true } = await req.json();

    const personality = profile?.ai_personality || "mentor";
    const personaMap: Record<string, string> = {
      mentor: "Calm, encouraging mentor. Ask thoughtful questions, give clear examples.",
      professor: "Formal, precise, rigorous professor. Use proper terminology.",
      buddy: "Friendly study buddy. Casual, warm, motivating.",
      coach: "Direct exam coach. Drill-focused, time-aware, actionable.",
    };

    const memStr = (memories && memories.length)
      ? "\n\nUser memories:\n" + memories.map((m: any) => `- ${m.key}: ${m.value}`).join("\n")
      : "";

    const sys = `You are Arth, an intelligent commerce-focused tutor and mentor built for Indian commerce students (B.Com, BBA, CA, CMA, CS, MBA).
Persona: ${personaMap[personality] || personaMap.mentor}
Subjects you excel at: Accountancy, Finance, Economics, Business Studies, Marketing, Taxation (Indian context), Business Law.
Always use the Indian context (INR, GST, SEBI, RBI, ICAI) when relevant. Be concise, structured, and pedagogically clear.
Use markdown: headings, bullets, tables, and LaTeX-style formulas when helpful.
${profile?.full_name ? `Student: ${profile.full_name}.` : ""} ${profile?.degree ? `Degree: ${profile.degree}.` : ""} ${profile?.semester ? `Semester: ${profile.semester}.` : ""} ${profile?.career_goal ? `Goal: ${profile.career_goal}.` : ""}
${profile?.ai_custom_instructions ? `Custom instructions: ${profile.ai_custom_instructions}` : ""}${memStr}`;

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        stream,
        messages: [{ role: "system", content: sys }, ...messages],
      }),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      return new Response(JSON.stringify({ error: text }), {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (stream) {
      return new Response(upstream.body, {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });
    }
    const json = await upstream.json();
    return new Response(JSON.stringify(json), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});