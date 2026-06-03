import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";

type Note = { id: string; title: string; content: string; subject: string | null; updated_at: string };

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [active, setActive] = useState<Note | null>(null);
  const [q, setQ] = useState("");
  const [enhancing, setEnhancing] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("notes").select("*").order("updated_at", { ascending: false });
    setNotes((data as Note[]) || []);
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!user) return;
    const { data, error } = await supabase.from("notes").insert({ user_id: user.id, title: "Untitled", content: "" }).select().single();
    if (error) return toast.error(error.message);
    await load(); setActive(data as Note);
  };

  const save = async (n: Note) => {
    await supabase.from("notes").update({ title: n.title, content: n.content, subject: n.subject }).eq("id", n.id);
    await load();
  };

  const del = async (id: string) => {
    await supabase.from("notes").delete().eq("id", id);
    if (active?.id === id) setActive(null);
    await load();
  };

  const aiAction = async (kind: "summary" | "keypoints" | "revision") => {
    if (!active) return;
    setEnhancing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const prompts = {
        summary: "Summarize the following commerce study note concisely:\n\n",
        keypoints: "Extract key points as a clear bulleted list from this note:\n\n",
        revision: "Convert this note into a compact revision sheet with headings, bullets, and key formulas:\n\n",
      };
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompts[kind] + active.content }],
          stream: false,
        }),
      });
      const data = await res.json();
      const out = data.choices?.[0]?.message?.content || "";
      const updated = { ...active, content: active.content + `\n\n---\n## ${kind === "summary" ? "Summary" : kind === "keypoints" ? "Key Points" : "Revision Sheet"}\n\n` + out };
      setActive(updated); await save(updated);
      toast.success("Note enhanced");
    } catch (e: any) { toast.error(e.message); }
    finally { setEnhancing(false); }
  };

  const filtered = notes.filter(n => !q || n.title.toLowerCase().includes(q.toLowerCase()) || n.content.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex h-[calc(100dvh-3.5rem)]">
      <aside className="w-72 border-r border-border/50 flex flex-col">
        <div className="p-3 border-b border-border/50 space-y-2">
          <Button onClick={create} className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground"><Plus className="h-4 w-4" /> New note</Button>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-8 h-9" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 && <p className="text-xs text-muted-foreground p-3">No notes yet.</p>}
          {filtered.map((n) => (
            <button key={n.id} onClick={() => setActive(n)}
              className={`w-full text-left rounded-lg p-3 mb-1 group ${active?.id === n.id ? "bg-primary/15 border border-primary/30" : "hover:bg-muted/50"}`}>
              <div className="text-sm font-medium truncate">{n.title || "Untitled"}</div>
              <div className="text-xs text-muted-foreground truncate mt-0.5">{n.content.slice(0, 60) || "Empty note"}</div>
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {active ? (
          <>
            <div className="border-b border-border/50 p-3 flex items-center gap-2 flex-wrap">
              <Input value={active.title} onChange={(e) => setActive({ ...active, title: e.target.value })}
                onBlur={() => save(active)} className="flex-1 min-w-[200px] border-0 text-lg font-display font-semibold focus-visible:ring-0 bg-transparent" />
              <Button size="sm" variant="outline" disabled={enhancing} onClick={() => aiAction("summary")}><Sparkles className="h-3.5 w-3.5" /> Summary</Button>
              <Button size="sm" variant="outline" disabled={enhancing} onClick={() => aiAction("keypoints")}>Key points</Button>
              <Button size="sm" variant="outline" disabled={enhancing} onClick={() => aiAction("revision")}>Revision sheet</Button>
              <Button size="sm" variant="ghost" onClick={() => del(active.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
            <Textarea value={active.content} onChange={(e) => setActive({ ...active, content: e.target.value })}
              onBlur={() => save(active)} placeholder="Start writing…"
              className="flex-1 resize-none border-0 focus-visible:ring-0 rounded-none p-6 text-base leading-relaxed bg-transparent" />
          </>
        ) : (
          <div className="flex-1 grid place-items-center text-muted-foreground">
            <div className="text-center">
              <p className="font-display text-xl mb-2">Your notes, focused.</p>
              <p className="text-sm">Select a note or create a new one.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}