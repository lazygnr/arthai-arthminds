import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { indexSource, loadGraph, removeNode, type GraphEdge, type GraphNode } from "@/lib/knowledge";
import { Loader2, RefreshCw, Search, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

type Sim = { id: string; x: number; y: number; vx: number; vy: number; r: number; node: GraphNode };

const KIND_COLOR: Record<string, string> = {
  note: "hsl(var(--primary))",
  document: "hsl(var(--secondary))",
  concept: "hsl(var(--muted-foreground))",
};

const FILTERS = [
  { id: "all", label: "Everything" },
  { id: "concept", label: "Concepts" },
  { id: "note", label: "Notes" },
  { id: "document", label: "Documents" },
] as const;

export default function KnowledgeGraph() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [tick, setTick] = useState(0);

  const simRef = useRef<Sim[]>([]);
  const frameRef = useRef<number>();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 560 });

  const refresh = useCallback(async () => {
    const graph = await loadGraph();
    setNodes(graph.nodes);
    setEdges(graph.edges);
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, [loading]);

  const visible = useMemo(() => {
    const matchQ = (n: GraphNode) => !q || n.title.toLowerCase().includes(q.toLowerCase());
    const matchKind = (n: GraphNode) => filter === "all" || n.kind === filter;
    const kept = nodes.filter((n) => matchKind(n) && matchQ(n));
    const ids = new Set(kept.map((n) => n.id));
    return { nodes: kept, edges: edges.filter((e) => ids.has(e.source_id) && ids.has(e.target_id)) };
  }, [nodes, edges, q, filter]);

  const degree = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of visible.edges) {
      map.set(e.source_id, (map.get(e.source_id) || 0) + 1);
      map.set(e.target_id, (map.get(e.target_id) || 0) + 1);
    }
    return map;
  }, [visible.edges]);

  // Force simulation
  useEffect(() => {
    const { w, h } = size;
    const prev = new Map(simRef.current.map((s) => [s.id, s]));
    simRef.current = visible.nodes.map((n, i) => {
      const old = prev.get(n.id);
      const angle = (i / Math.max(visible.nodes.length, 1)) * Math.PI * 2;
      return {
        id: n.id,
        x: old?.x ?? w / 2 + Math.cos(angle) * (120 + (i % 5) * 26),
        y: old?.y ?? h / 2 + Math.sin(angle) * (120 + (i % 5) * 26),
        vx: 0,
        vy: 0,
        r: n.kind === "concept" ? 6 + Math.min((degree.get(n.id) || 0), 8) : 9,
        node: n,
      };
    });

    let alpha = 1;
    const step = () => {
      const sims = simRef.current;
      const byId = new Map(sims.map((s) => [s.id, s]));
      for (let i = 0; i < sims.length; i++) {
        for (let j = i + 1; j < sims.length; j++) {
          const a = sims[i], b = sims[j];
          let dx = b.x - a.x, dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 1; }
          const force = (2600 * alpha) / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * force, fy = (dy / d) * force;
          a.vx -= fx; a.vy -= fy; b.vx += fx; b.vy += fy;
        }
      }
      for (const e of visible.edges) {
        const a = byId.get(e.source_id), b = byId.get(e.target_id);
        if (!a || !b) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
        const force = (d - 110) * 0.015 * alpha;
        const fx = (dx / d) * force, fy = (dy / d) * force;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
      for (const s of sims) {
        s.vx += (size.w / 2 - s.x) * 0.0016 * alpha;
        s.vy += (size.h / 2 - s.y) * 0.0016 * alpha;
        s.vx *= 0.82; s.vy *= 0.82;
        s.x = Math.min(Math.max(s.x + s.vx, 24), Math.max(size.w - 24, 40));
        s.y = Math.min(Math.max(s.y + s.vy, 24), Math.max(size.h - 24, 40));
      }
      alpha *= 0.985;
      setTick((t) => t + 1);
      if (alpha > 0.02) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [visible.nodes, visible.edges, size, degree]);

  const rebuild = async () => {
    if (!user) return;
    setBuilding(true);
    try {
      const [{ data: noteRows }, { data: docRows }] = await Promise.all([
        supabase.from("notes").select("id,title,content,subject").order("updated_at", { ascending: false }).limit(25),
        supabase.from("documents").select("id,title,extracted_text").eq("status", "ready").order("updated_at", { ascending: false }).limit(15),
      ]);

      const sources = [
        ...((noteRows as { id: string; title: string; content: string; subject: string | null }[]) || [])
          .filter((n) => (n.content || "").trim().length > 120)
          .map((n) => ({ kind: "note" as const, refId: n.id, title: n.title || "Untitled note", subject: n.subject, text: n.content })),
        ...((docRows as { id: string; title: string; extracted_text: string | null }[]) || [])
          .filter((d) => (d.extracted_text || "").trim().length > 200)
          .map((d) => ({ kind: "document" as const, refId: d.id, title: d.title, subject: null, text: d.extracted_text || "" })),
      ];

      if (!sources.length) {
        toast.error("Write a note or upload a document first, then build the graph.");
        return;
      }

      let done = 0;
      for (const s of sources) {
        try {
          await indexSource({ userId: user.id, ...s });
          done += 1;
        } catch {
          // skip a source that fails, keep building the rest
        }
      }
      await refresh();
      toast.success(`Graph updated from ${done} source${done === 1 ? "" : "s"}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not build the graph.");
    } finally {
      setBuilding(false);
    }
  };

  const drop = async (node: GraphNode) => {
    await removeNode(node.id);
    setSelected(null);
    await refresh();
  };

  const neighbours = useMemo(() => {
    if (!selected) return [];
    const ids = new Set<string>();
    for (const e of edges) {
      if (e.source_id === selected.id) ids.add(e.target_id);
      if (e.target_id === selected.id) ids.add(e.source_id);
    }
    return nodes.filter((n) => ids.has(n.id));
  }, [selected, edges, nodes]);

  const sims = simRef.current;
  const byId = new Map(sims.map((s) => [s.id, s]));

  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b hairline px-3 py-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in graph"
            className="h-8 w-[180px] pl-8 text-[13px]" />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border/60 p-0.5">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`rounded-md px-2 py-1 text-[11px] transition-fast ${
                filter === f.id ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <span className="hidden text-[11px] font-mono text-muted-foreground sm:inline">
          {visible.nodes.length} nodes · {visible.edges.length} links
        </span>
        <Button size="sm" variant="outline" disabled={building} onClick={() => void rebuild()}>
          {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          {building ? "Reading your work" : "Build graph"}
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div ref={wrapRef} className="relative min-h-[45vh] flex-1 bg-muted/10">
          {loading ? (
            <div className="grid h-full place-items-center text-sm text-muted-foreground">Loading your graph</div>
          ) : visible.nodes.length === 0 ? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div>
                <Share2 className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-medium">
                  {nodes.length ? "Nothing matches that filter." : "Your knowledge graph is empty."}
                </p>
                <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                  {nodes.length
                    ? "Try another word or switch the filter."
                    : "Arth reads your notes and documents, pulls out the concepts, and links what belongs together."}
                </p>
              </div>
            </div>
          ) : (
            <svg width={size.w} height={size.h} className="absolute inset-0" data-tick={tick}>
              {visible.edges.map((e) => {
                const a = byId.get(e.source_id), b = byId.get(e.target_id);
                if (!a || !b) return null;
                const dim = selected && selected.id !== a.id && selected.id !== b.id;
                return (
                  <line key={e.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                    stroke="hsl(var(--border))" strokeWidth={e.relation === "covers" ? 1.2 : 0.8}
                    opacity={dim ? 0.25 : 0.8} />
                );
              })}
              {sims.map((s) => {
                const dim = selected && selected.id !== s.id && !neighbours.some((n) => n.id === s.id);
                return (
                  <g key={s.id} opacity={dim ? 0.3 : 1} className="cursor-pointer"
                    onClick={() => setSelected(s.node)}>
                    <circle cx={s.x} cy={s.y} r={s.r} fill={KIND_COLOR[s.node.kind]}
                      stroke={selected?.id === s.id ? "hsl(var(--foreground))" : "transparent"} strokeWidth={1.5} />
                    <text x={s.x} y={s.y + s.r + 11} textAnchor="middle"
                      className="pointer-events-none fill-foreground text-[9px]"
                      style={{ fontSize: 9 }}>
                      {s.node.title.length > 22 ? `${s.node.title.slice(0, 21)}…` : s.node.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        <aside className="w-full shrink-0 border-t hairline p-4 lg:w-[320px] lg:border-l lg:border-t-0">
          {selected ? (
            <>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">{selected.kind}</p>
              <h2 className="mt-1.5 font-display text-[17px] font-semibold leading-snug">{selected.title}</h2>
              {selected.subject && <p className="mt-1 text-[11px] font-mono text-muted-foreground">{selected.subject}</p>}
              {selected.summary && (
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{selected.summary}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {selected.kind === "document" && selected.ref_id && (
                  <Button asChild size="sm" variant="outline">
                    <Link to={`/app/documents/${selected.ref_id}`}>Open document</Link>
                  </Button>
                )}
                {selected.kind === "note" && (
                  <Button asChild size="sm" variant="outline"><Link to="/app/notes">Open in Notes</Link></Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <Link to={`/app/ai?q=${encodeURIComponent(`Explain ${selected.title} for an Indian commerce student`)}`}>
                    Ask Arth
                  </Link>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => void drop(selected)} aria-label="Remove from graph">
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>

              {neighbours.length > 0 && (
                <div className="mt-5">
                  <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
                    Connected ({neighbours.length})
                  </p>
                  <ul className="mt-2 space-y-1">
                    {neighbours.map((n) => (
                      <li key={n.id}>
                        <button onClick={() => setSelected(n)}
                          className="w-full truncate rounded-md px-2 py-1.5 text-left text-[12px] hover:bg-muted/50">
                          {n.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Knowledge graph</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Every note and document you keep becomes a node. Arth pulls the concepts out of them and links what belongs together, so you can see your syllabus instead of scrolling it.
              </p>
              <div className="mt-4 space-y-1.5 text-[12px] text-muted-foreground">
                {FILTERS.slice(1).map((f) => (
                  <div key={f.id} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: KIND_COLOR[f.id] }} />
                    {f.label}
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] text-muted-foreground">Tap any node to see what it connects to.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
