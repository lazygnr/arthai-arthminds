import { supabase } from "@/integrations/supabase/client";

export type NodeKind = "note" | "document" | "concept";

export type GraphNode = {
  id: string;
  kind: NodeKind;
  ref_id: string | null;
  title: string;
  subject: string | null;
  summary: string | null;
  weight: number;
};

export type GraphEdge = {
  id: string;
  source_id: string;
  target_id: string;
  relation: string;
  weight: number;
};

export type ExtractedConcept = {
  title: string;
  summary?: string;
  subject?: string;
  related?: string[];
};

export type MindMapNode = {
  label: string;
  detail?: string;
  children?: MindMapNode[];
};

export type MindMapData = {
  title?: string;
  summary?: string;
  root?: MindMapNode;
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

async function callKnowledge<T>(body: unknown): Promise<T> {
  const res = await fetch(fnUrl("knowledge-ai"), {
    method: "POST",
    headers: await authHeader(),
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 402) throw new Error("AI credits are used up. Add credits in workspace settings to continue.");
    if (res.status === 429) throw new Error("Arth is busy right now. Please try again in a moment.");
    throw new Error(typeof json.error === "string" ? json.error : "Arth couldn't finish that. Try again.");
  }
  return json as T;
}

export async function generateMindMap(args: {
  topic?: string;
  context?: string;
  depth?: number;
  breadth?: number;
}): Promise<MindMapData> {
  const json = await callKnowledge<{ map: MindMapData }>({ mode: "mindmap", ...args });
  return json.map || {};
}

export async function extractConcepts(title: string, text: string): Promise<ExtractedConcept[]> {
  const json = await callKnowledge<{ concepts: ExtractedConcept[] }>({ mode: "concepts", title, text });
  return Array.isArray(json.concepts) ? json.concepts : [];
}

/* ------------------------------ graph storage ----------------------------- */

export async function loadGraph(): Promise<{ nodes: GraphNode[]; edges: GraphEdge[] }> {
  const [{ data: nodes }, { data: edges }] = await Promise.all([
    supabase.from("knowledge_nodes").select("id,kind,ref_id,title,subject,summary,weight"),
    supabase.from("knowledge_edges").select("id,source_id,target_id,relation,weight"),
  ]);
  return {
    nodes: (nodes as GraphNode[]) || [],
    edges: (edges as GraphEdge[]) || [],
  };
}

async function upsertNode(
  userId: string,
  node: { kind: NodeKind; ref_id?: string | null; title: string; subject?: string | null; summary?: string | null },
): Promise<string | null> {
  const title = node.title.trim().slice(0, 160);
  if (!title) return null;

  const { data: existing } = await supabase
    .from("knowledge_nodes")
    .select("id,weight")
    .eq("kind", node.kind)
    .ilike("title", title)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("knowledge_nodes")
      .update({
        ref_id: node.ref_id ?? null,
        subject: node.subject ?? null,
        summary: node.summary ?? null,
        weight: (existing.weight || 1) + (node.kind === "concept" ? 1 : 0),
      })
      .eq("id", existing.id);
    return existing.id;
  }

  const { data, error } = await supabase
    .from("knowledge_nodes")
    .insert({
      user_id: userId,
      kind: node.kind,
      ref_id: node.ref_id ?? null,
      title,
      subject: node.subject ?? null,
      summary: node.summary ?? null,
    })
    .select("id")
    .single();
  if (error) return null;
  return data.id;
}

async function link(userId: string, sourceId: string, targetId: string, relation: string) {
  if (sourceId === targetId) return;
  await supabase
    .from("knowledge_edges")
    .upsert(
      { user_id: userId, source_id: sourceId, target_id: targetId, relation },
      { onConflict: "user_id,source_id,target_id,relation", ignoreDuplicates: true },
    );
}

/**
 * Reads a note or document, extracts its concepts with Arth, and writes the
 * result into the knowledge graph as one source node linked to concept nodes.
 */
export async function indexSource(args: {
  userId: string;
  kind: "note" | "document";
  refId: string;
  title: string;
  subject?: string | null;
  text: string;
}): Promise<{ concepts: number }> {
  const concepts = await extractConcepts(args.title, args.text);

  const sourceId = await upsertNode(args.userId, {
    kind: args.kind,
    ref_id: args.refId,
    title: args.title,
    subject: args.subject ?? null,
    summary: concepts.map((c) => c.title).slice(0, 5).join(", ") || null,
  });
  if (!sourceId) return { concepts: 0 };

  const byTitle = new Map<string, string>();
  for (const c of concepts) {
    const id = await upsertNode(args.userId, {
      kind: "concept",
      title: c.title,
      subject: c.subject ?? args.subject ?? null,
      summary: c.summary ?? null,
    });
    if (id) {
      byTitle.set(c.title.toLowerCase(), id);
      await link(args.userId, sourceId, id, "covers");
    }
  }

  for (const c of concepts) {
    const from = byTitle.get(c.title.toLowerCase());
    if (!from) continue;
    for (const r of c.related || []) {
      const to = byTitle.get(r.toLowerCase());
      if (to) await link(args.userId, from, to, "related");
    }
  }

  return { concepts: byTitle.size };
}

export async function removeNode(id: string) {
  await supabase.from("knowledge_nodes").delete().eq("id", id);
}

/* ------------------------------- mind maps -------------------------------- */

export function mindMapToMarkdown(title: string, data: MindMapData): string {
  const lines: string[] = [`# ${title}`, ""];
  if (data.summary) lines.push(data.summary, "");
  const walk = (node: MindMapNode, depth: number) => {
    const indent = "  ".repeat(Math.max(depth - 1, 0));
    if (depth === 0) lines.push(`## ${node.label}`, "");
    else lines.push(`${indent}- **${node.label}**${node.detail ? `: ${node.detail}` : ""}`);
    for (const child of node.children || []) walk(child, depth + 1);
    if (depth === 0) lines.push("");
  };
  if (data.root) walk(data.root, 0);
  return lines.join("\n").trim();
}

export function countMindMapNodes(node?: MindMapNode): number {
  if (!node) return 0;
  return 1 + (node.children || []).reduce((sum, c) => sum + countMindMapNodes(c), 0);
}
