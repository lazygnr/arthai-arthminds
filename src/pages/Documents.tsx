import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extractText, loadPdf, safeName, validatePdf } from "@/lib/pdf";
import {
  FileText, Search, Upload, Trash2, Pin, PinOff, Pencil, Check, X, RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export type DocRow = {
  id: string;
  user_id: string;
  title: string;
  file_path: string;
  file_size: number;
  page_count: number;
  subject: string | null;
  status: "uploading" | "processing" | "ready" | "error";
  error_message: string | null;
  pinned: boolean;
  last_opened_at: string | null;
  updated_at: string;
};

const STATUS_LABEL: Record<DocRow["status"], string> = {
  uploading: "Uploading",
  processing: "Processing",
  ready: "Ready",
  error: "Couldn't process",
};

export default function Documents() {
  const { user } = useAuth();
  const nav = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"opened" | "uploaded" | "name" | "subject">("opened");
  const [dragging, setDragging] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("documents")
      .select("id,user_id,title,file_path,file_size,page_count,subject,status,error_message,pinned,last_opened_at,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });
    setDocs((data as DocRow[]) || []);
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const markBusy = (id: string, on: boolean) =>
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const uploadFile = useCallback(async (file: File) => {
    if (!user) return;
    const invalid = validatePdf(file);
    if (invalid) { toast.error(invalid); return; }

    const { data: row, error } = await supabase
      .from("documents")
      .insert({ user_id: user.id, title: file.name.replace(/\.pdf$/i, ""), file_path: "", file_size: file.size, status: "uploading" })
      .select()
      .single();
    if (error || !row) { toast.error(error?.message || "Upload failed"); return; }

    const id = row.id as string;
    markBusy(id, true);
    await load();

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const path = `${user.id}/${id}/${safeName(file.name)}`;
      const { error: upErr } = await supabase.storage
        .from("documents")
        .upload(path, bytes, { contentType: "application/pdf", upsert: false });
      if (upErr) throw upErr;

      await supabase.from("documents").update({ file_path: path, status: "processing" }).eq("id", id);
      await load();

      let pageCount = 0;
      let text = "";
      try {
        const pdf = await loadPdf(bytes);
        pageCount = pdf.numPages;
        ({ text } = await extractText(pdf));
        await (pdf as unknown as { destroy: () => Promise<void> }).destroy();
      } catch {
        await supabase.from("documents").update({ status: "error", error_message: "We couldn't read this PDF." }).eq("id", id);
        await load();
        toast.error("We couldn't process this document.");
        return;
      }

      await supabase.from("documents")
        .update({ status: "ready", page_count: pageCount, extracted_text: text })
        .eq("id", id);
      await load();
      toast.success(`${file.name} is ready`);
    } catch (e) {
      await supabase.from("documents").update({ status: "error", error_message: "Upload failed." }).eq("id", id);
      await load();
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      markBusy(id, false);
    }
  }, [user, load]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    for (const f of Array.from(e.dataTransfer.files)) void uploadFile(f);
  };

  const del = async (d: DocRow) => {
    if (!confirm(`Delete "${d.title}"? This cannot be undone.`)) return;
    await supabase.from("documents").delete().eq("id", d.id);
    if (d.file_path) await supabase.storage.from("documents").remove([d.file_path]);
    await load();
    toast.success("Document deleted");
  };

  const togglePin = async (d: DocRow) => {
    await supabase.from("documents").update({ pinned: !d.pinned }).eq("id", d.id);
    await load();
  };

  const saveRename = async (d: DocRow) => {
    const title = renameValue.trim();
    if (title) await supabase.from("documents").update({ title }).eq("id", d.id);
    setRenaming(null);
    await load();
  };

  const open = async (d: DocRow) => {
    if (d.status !== "ready") return;
    await supabase.from("documents").update({ last_opened_at: new Date().toISOString() }).eq("id", d.id);
    nav(`/app/documents/${d.id}`);
  };

  const filtered = docs.filter((d) => !q || d.title.toLowerCase().includes(q.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (sort === "name") return a.title.localeCompare(b.title);
    if (sort === "subject") return (a.subject || "").localeCompare(b.subject || "");
    if (sort === "opened") return new Date(b.last_opened_at || 0).getTime() - new Date(a.last_opened_at || 0).getTime();
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  return (
    <div
      className="min-h-[calc(100dvh-3rem)] px-4 sm:px-8 py-8"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }}
      onDrop={onDrop}
    >
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-2xl font-semibold">Document Intelligence</h1>
            <p className="text-sm text-muted-foreground mt-1">Upload PDFs. Read them. Understand them with Arth.</p>
          </div>
          <Button onClick={() => inputRef.current?.click()} className="gap-2">
            <Upload className="h-4 w-4" /> Upload PDF
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            hidden
            onChange={(e) => {
              for (const f of Array.from(e.target.files || [])) void uploadFile(f);
              e.target.value = "";
            }}
          />
        </div>

        {dragging && (
          <div className="mt-6 rounded-md border border-dashed border-primary/50 bg-primary/5 p-8 text-center text-sm text-primary">
            Drop your PDFs here
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents" className="pl-8 h-9" aria-label="Search documents" />
          </div>
          <div className="flex gap-1 text-xs">
            {([["opened", "Recent"], ["uploaded", "Uploaded"], ["name", "Name"], ["subject", "Subject"]] as const).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                className={`rounded-md px-2.5 py-1.5 transition-fast ${sort === k ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-4 divide-y divide-border/40">
          {sorted.length === 0 && (
            <li className="py-14 text-center">
              <p className="text-sm font-medium">{q ? "Nothing matches that search." : "No documents yet."}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {q ? "Try a different word." : "Upload a PDF and Arth will help you study it."}
              </p>
            </li>
          )}
          {sorted.map((d) => (
            <li key={d.id} className="group flex items-center gap-3 py-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-muted/50">
                <FileText className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
              </div>
              <button
                onClick={() => void open(d)}
                disabled={d.status !== "ready"}
                className="min-w-0 flex-1 text-left disabled:cursor-default"
                aria-label={`Open ${d.title}`}
              >
                {renaming === d.id ? (
                  <span className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <Input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") void saveRename(d); if (e.key === "Escape") setRenaming(null); }}
                      className="h-7 text-sm"
                      autoFocus
                    />
                    <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Save name" onClick={() => void saveRename(d)}><Check className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Cancel" onClick={() => setRenaming(null)}><X className="h-3.5 w-3.5" /></Button>
                  </span>
                ) : (
                  <>
                    <p className="truncate text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {d.subject ? `${d.subject} · ` : ""}
                      {d.page_count ? `${d.page_count} pages · ` : ""}
                      {new Date(d.updated_at).toLocaleDateString()} ·{" "}
                      <span className={d.status === "error" ? "text-destructive" : d.status === "ready" ? "" : "text-primary"}>
                        {busyIds.has(d.id) && d.status !== "ready" && d.status !== "error" ? STATUS_LABEL[d.status] + "…" : STATUS_LABEL[d.status]}
                      </span>
                      {d.status === "error" && d.error_message ? `: ${d.error_message}` : ""}
                    </p>
                  </>
                )}
              </button>
              <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-fast">
                {d.status === "error" && (
                  <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Retry upload" onClick={() => inputRef.current?.click()}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                )}
                <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={d.pinned ? "Unpin" : "Pin"} onClick={() => void togglePin(d)}>
                  {d.pinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Rename" onClick={() => { setRenaming(d.id); setRenameValue(d.title); }}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Delete document" onClick={() => void del(d)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
