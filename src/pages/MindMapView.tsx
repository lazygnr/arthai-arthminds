import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MindMapCanvas from "@/components/mindmap/MindMapCanvas";
import { mindMapToMarkdown, type MindMapData } from "@/lib/knowledge";
import { ArrowLeft, Save, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";

type MapRow = {
  id: string; title: string; topic: string | null;
  source_kind: string; source_id: string | null; data: MindMapData;
};

export default function MindMapView() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [map, setMap] = useState<MapRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<{ label: string; detail?: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      const { data } = await supabase
        .from("mind_maps")
        .select("id,title,topic,source_kind,source_id,data")
        .eq("id", id)
        .maybeSingle();
      setMap((data as MapRow) || null);
      setLoading(false);
    })();
  }, [id]);

  const rename = async (title: string) => {
    if (!map) return;
    setMap({ ...map, title });
    await supabase.from("mind_maps").update({ title }).eq("id", map.id);
  };

  const saveToNotes = async () => {
    if (!map || !user) return;
    setSaving(true);
    const md = mindMapToMarkdown(map.title, map.data);
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      title: `${map.title} (Mind Map)`,
      content: md,
      subject: map.topic,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Saved to Arth Notes");
  };

  const download = () => {
    if (!map) return;
    const blob = new Blob([mindMapToMarkdown(map.title, map.data)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${map.title.replace(/[^\w\s-]/g, "").trim() || "mind-map"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const remove = async () => {
    if (!map) return;
    await supabase.from("mind_maps").delete().eq("id", map.id);
    toast.success("Map deleted");
    nav("/app/mindmaps");
  };

  if (loading) {
    return <div className="grid h-[60vh] place-items-center text-sm text-muted-foreground">Opening your map</div>;
  }

  if (!map) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="font-display text-lg">That map is not here.</p>
        <Link to="/app/mindmaps" className="mt-3 inline-block text-sm text-primary">Back to Mind Maps</Link>
      </div>
    );
  }

  const sourceHref = map.source_kind === "document" && map.source_id
    ? `/app/documents/${map.source_id}`
    : map.source_kind === "note" && map.source_id
      ? "/app/notes"
      : null;

  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b hairline px-3 py-2">
        <Button asChild size="sm" variant="ghost">
          <Link to="/app/mindmaps" aria-label="Back to Mind Maps"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <Input
          value={map.title}
          onChange={(e) => setMap({ ...map, title: e.target.value })}
          onBlur={(e) => void rename(e.target.value)}
          className="h-8 w-[220px] border-0 bg-transparent px-1 text-[14px] font-medium focus-visible:ring-0"
          aria-label="Map title"
        />
        <div className="flex-1" />
        {sourceHref && (
          <Button asChild size="sm" variant="ghost">
            <Link to={sourceHref}>Open source</Link>
          </Button>
        )}
        <Button size="sm" variant="outline" disabled={saving} onClick={() => void saveToNotes()}>
          <Save className="h-3.5 w-3.5" /> Save to Notes
        </Button>
        <Button size="sm" variant="ghost" onClick={download} aria-label="Download markdown">
          <Download className="h-3.5 w-3.5" />
        </Button>
        <Button size="sm" variant="ghost" onClick={() => void remove()} aria-label="Delete map">
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-[45vh] flex-1">
          <MindMapCanvas root={map.data?.root} onSelect={setSelected} />
        </div>
        <aside className="w-full shrink-0 border-t hairline p-4 lg:w-[320px] lg:border-l lg:border-t-0">
          {selected ? (
            <>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">Selected</p>
              <h2 className="mt-1.5 font-display text-[17px] font-semibold leading-snug">{selected.label}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {selected.detail || "No extra detail for this branch."}
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4">
                <Link to={`/app/ai?q=${encodeURIComponent(`Explain ${selected.label} with an Indian commerce example`)}`}>
                  Ask Arth about this
                </Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">This map</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {map.data?.summary || "Tap any branch to read its detail. Double click a branch to fold it."}
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
