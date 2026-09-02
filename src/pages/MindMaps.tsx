import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Network, Search, Trash2, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { countMindMapNodes, generateMindMap, type MindMapData } from "@/lib/knowledge";

type MapRow = {
  id: string; title: string; topic: string | null;
  source_kind: string; source_id: string | null;
  data: MindMapData; updated_at: string;
};

type SourceOption = { id: string; label: string; kind: "note" | "document" };

export default function MindMaps() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [maps, setMaps] = useState<MapRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [mode, setMode] = useState<"topic" | "note" | "document">("topic");
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState<SourceOption[]>([]);
  const [docs, setDocs] = useState<SourceOption[]>([]);
  const [sourceId, setSourceId] = useState("");
  const [depth, setDepth] = useState("3");

  const load = async () => {
    const { data } = await supabase
      .from("mind_maps")
      .select("id,title,topic,source_kind,source_id,data,updated_at")
      .order("updated_at", { ascending: false });
    setMaps((data as MapRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    void (async () => {
      const [{ data: n }, { data: d }] = await Promise.all([
        supabase.from("notes").select("id,title").order("updated_at", { ascending: false }).limit(50),
        supabase.from("documents").select("id,title").eq("status", "ready").order("updated_at", { ascending: false }).limit(50),
      ]);
      setNotes(((n as { id: string; title: string }[]) || []).map((x) => ({ id: x.id, label: x.title || "Untitled", kind: "note" })));
      setDocs(((d as { id: string; title: string }[]) || []).map((x) => ({ id: x.id, label: x.title, kind: "document" })));
    })();
  }, []);

  const sourceOptions = mode === "note" ? notes : mode === "document" ? docs : [];

  const create = async () => {
    if (!user) return;
    if (mode === "topic" && !topic.trim()) { toast.error("Enter a topic first."); return; }
    if (mode !== "topic" && !sourceId) { toast.error(`Choose a ${mode} to map.`); return; }

    setBusy(true);
    try {
      let context = "";
      let title = topic.trim();

      if (mode === "note") {
        const { data } = await supabase.from("notes").select("title,content,subject").eq("id", sourceId).single();
        context = data?.content || "";
        title = data?.title || "Note map";
        if (!context.trim()) throw new Error("That note is empty. Add some content first.");
      } else if (mode === "document") {
        const { data } = await supabase.from("documents").select("title,extracted_text").eq("id", sourceId).single();
        context = data?.extracted_text || "";
        title = data?.title || "Document map";
        if (!context.trim()) throw new Error("That document has no readable text yet.");
      }

      const map = await generateMindMap({
        topic: title,
        context: context || undefined,
        depth: Number(depth),
      });
      if (!map.root) throw new Error("Arth couldn't build a map from that. Try again.");

      const { data: row, error } = await supabase
        .from("mind_maps")
        .insert({
          user_id: user.id,
          title: map.title || title || "Untitled map",
          topic: title || null,
          source_kind: mode,
          source_id: mode === "topic" ? null : sourceId,
          data: map as unknown as Record<string, unknown>,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);

      toast.success("Mind map ready");
      nav(`/app/mindmaps/${row.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await supabase.from("mind_maps").delete().eq("id", id);
    setMaps((m) => m.filter((x) => x.id !== id));
    toast.success("Map deleted");
  };

  const filtered = useMemo(
    () => maps.filter((m) => !q || m.title.toLowerCase().includes(q.toLowerCase()) || (m.topic || "").toLowerCase().includes(q.toLowerCase())),
    [maps, q],
  );

  return (
    <div className="mx-auto w-full max-w-[980px] px-5 py-8 md:py-10">
      <header className="mb-7">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Mind Maps</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Turn a topic, a note, or a PDF into a map you can actually revise from.
        </p>
      </header>

      <section className="rounded-xl border border-border/60 bg-card p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-[150px_1fr_120px]">
          <Select value={mode} onValueChange={(v) => { setMode(v as typeof mode); setSourceId(""); }}>
            <SelectTrigger aria-label="Map source"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="topic">From a topic</SelectItem>
              <SelectItem value="note">From a note</SelectItem>
              <SelectItem value="document">From a document</SelectItem>
            </SelectContent>
          </Select>

          {mode === "topic" ? (
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Example: Ratio analysis, GST input tax credit, Contract Act essentials"
              onKeyDown={(e) => { if (e.key === "Enter") void create(); }}
            />
          ) : (
            <Select value={sourceId} onValueChange={setSourceId}>
              <SelectTrigger aria-label="Choose source">
                <SelectValue placeholder={sourceOptions.length ? `Choose a ${mode}` : `No ${mode}s yet`} />
              </SelectTrigger>
              <SelectContent>
                {sourceOptions.map((o) => (
                  <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={depth} onValueChange={setDepth}>
            <SelectTrigger aria-label="Map depth"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 levels</SelectItem>
              <SelectItem value="3">3 levels</SelectItem>
              <SelectItem value="4">4 levels</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[11px] text-muted-foreground">
            Maps built from a note or a document stay grounded in that source.
          </p>
          <Button onClick={() => void create()} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Building" : "Generate map"}
          </Button>
        </div>
      </section>

      <div className="relative mt-8 mb-3">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your maps" className="h-9 pl-8" />
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Loading your maps</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 py-14 text-center">
          <Network className="mx-auto h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium">{q ? "Nothing matches that." : "No maps yet."}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {q ? "Try a different word." : "Generate your first map from a topic above."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {filtered.map((m) => (
            <li key={m.id} className="group relative rounded-xl border border-border/60 bg-card p-4 transition-fast hover:border-border">
              <Link to={`/app/mindmaps/${m.id}`} className="block">
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted">
                    <Network className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium">{m.title}</p>
                    <p className="mt-0.5 text-[11px] font-mono text-muted-foreground">
                      {countMindMapNodes(m.data?.root)} nodes · {m.source_kind === "topic" ? "topic" : `from ${m.source_kind}`}
                    </p>
                  </div>
                </div>
                {m.data?.summary && (
                  <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">{m.data.summary}</p>
                )}
              </Link>
              <button
                aria-label={`Delete ${m.title}`}
                onClick={() => void remove(m.id)}
                className="absolute right-2 top-2 rounded-md p-1.5 text-muted-foreground opacity-0 transition-fast hover:bg-muted group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
