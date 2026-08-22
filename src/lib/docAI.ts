import { supabase } from "@/integrations/supabase/client";

export type Concept = { title: string; explanation: string; page: number };
export type Definition = { term: string; definition: string; page: number };
export type DocNumber = { label: string; value: string; context: string; page: number };
export type DocExample = { title: string; detail: string; page: number };
export type Mcq = { question: string; options: string[]; answer: string };

export type DocAnalysis = {
  summary?: string;
  key_concepts?: Concept[];
  definitions?: Definition[];
  numbers?: DocNumber[];
  examples?: DocExample[];
  revision_notes?: string;
  questions?: { short_answer?: string[]; conceptual?: string[]; exam_style?: string[]; mcq?: Mcq[] };
  faq?: { question: string; answer: string; page: number }[];
  suggested_prompts?: string[];
};

async function authHeader() {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    "Content-Type": "application/json",
    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
  };
}

function fnUrl(name: string) {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`;
}

export async function analyzeDocuments(documents: { title: string; text: string }[]): Promise<DocAnalysis> {
  const res = await fetch(fnUrl("doc-ai"), {
    method: "POST",
    headers: await authHeader(),
    body: JSON.stringify({ mode: "analyze", documents }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof json.error === "string" ? json.error : "Arth couldn't complete the analysis. Try again.";
    if (res.status === 402) throw new Error("AI credits are used up. Add credits in workspace settings to continue.");
    if (res.status === 429) throw new Error("Arth is busy right now. Please try again in a moment.");
    throw new Error(msg);
  }
  return (json.analysis || {}) as DocAnalysis;
}

export async function askDocuments(args: {
  documents: { title: string; text: string }[];
  question: string;
  history?: { role: string; content: string }[];
  allowGeneral?: boolean;
  onDelta?: (acc: string) => void;
}): Promise<string> {
  const res = await fetch(fnUrl("doc-ai"), {
    method: "POST",
    headers: await authHeader(),
    body: JSON.stringify({
      mode: "ask",
      documents: args.documents,
      question: args.question,
      history: args.history || [],
      allowGeneral: !!args.allowGeneral,
    }),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    if (res.status === 402) throw new Error("AI credits are used up. Add credits in workspace settings to continue.");
    if (res.status === 429) throw new Error("Arth is busy right now. Please try again in a moment.");
    throw new Error(typeof json.error === "string" ? json.error : "Arth couldn't answer. Try again.");
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("No response stream.");
  const decoder = new TextDecoder();
  let acc = "";
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const delta = JSON.parse(payload).choices?.[0]?.delta?.content;
        if (delta) { acc += delta; args.onDelta?.(acc); }
      } catch { /* partial json chunk */ }
    }
  }
  return acc;
}

export function analysisToMarkdown(title: string, docId: string, a: DocAnalysis): string {
  const lines: string[] = [`# ${title}`, "", `[Open document](/app/documents/${docId})`, ""];
  if (a.summary) lines.push("## Summary", "", a.summary, "");
  if (a.key_concepts?.length) {
    lines.push("## Key Concepts", "");
    for (const c of a.key_concepts) lines.push(`- **${c.title}** (p${c.page}): ${c.explanation}`);
    lines.push("");
  }
  if (a.definitions?.length) {
    lines.push("## Definitions", "");
    for (const d of a.definitions) lines.push(`- **${d.term}** (p${d.page}): ${d.definition}`);
    lines.push("");
  }
  if (a.numbers?.length) {
    lines.push("## Important Numbers", "");
    for (const n of a.numbers) lines.push(`- **${n.label}: ${n.value}** (p${n.page}). ${n.context}`);
    lines.push("");
  }
  if (a.revision_notes) lines.push("## Revision Notes", "", a.revision_notes, "");
  const qs = a.questions;
  if (qs && (qs.short_answer?.length || qs.conceptual?.length || qs.exam_style?.length)) {
    lines.push("## Practice Questions", "");
    for (const q of qs.short_answer || []) lines.push(`- ${q}`);
    for (const q of qs.conceptual || []) lines.push(`- ${q}`);
    for (const q of qs.exam_style || []) lines.push(`- ${q}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
