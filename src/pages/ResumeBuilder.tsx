import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { FileText, Loader2, Plus, Printer, Save, Trash2, X } from "lucide-react";

type Entry = { title: string; org: string; period: string; detail: string };
type ResumeData = {
  name: string; email: string; phone: string; city: string; summary: string;
  education: Entry[]; experience: Entry[]; skills: string; certifications: string;
};

const EMPTY: ResumeData = {
  name: "", email: "", phone: "", city: "", summary: "",
  education: [], experience: [], skills: "", certifications: "",
};

function EntryEditor({ label, items, onChange }: { label: string; items: Entry[]; onChange: (v: Entry[]) => void }) {
  const set = (i: number, k: keyof Entry, v: string) => {
    const next = [...items];
    next[i] = { ...next[i], [k]: v };
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">{label}</h3>
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { title: "", org: "", period: "", detail: "" }])}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Add
        </Button>
      </div>
      {items.map((e, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-border bg-card p-3">
          <div className="flex justify-between gap-2">
            <Input placeholder={label === "Education" ? "B.Com (Hons)" : "Audit Intern"} value={e.title} onChange={(ev) => set(i, "title", ev.target.value)} />
            <Button type="button" variant="ghost" size="icon" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove entry">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder={label === "Education" ? "University / Board" : "Company"} value={e.org} onChange={(ev) => set(i, "org", ev.target.value)} />
            <Input placeholder="2024 to 2027" value={e.period} onChange={(ev) => set(i, "period", ev.target.value)} />
          </div>
          <Textarea placeholder="Key details, scores or achievements" rows={2} value={e.detail} onChange={(ev) => set(i, "detail", ev.target.value)} />
        </div>
      ))}
      {!items.length && <p className="text-xs text-muted-foreground">No entries yet.</p>}
    </div>
  );
}

export default function ResumeBuilder() {
  const { user } = useAuth();
  const [draftId, setDraftId] = useState<string | null>(null);
  const [data, setData] = useState<ResumeData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [printMode, setPrintMode] = useState(false);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data: rows } = await supabase
        .from("resume_drafts")
        .select("id, data")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(1);
      if (rows?.[0]) {
        setDraftId(rows[0].id);
        setData({ ...EMPTY, ...(rows[0].data as Partial<ResumeData>) });
      }
      setLoading(false);
    })();
  }, [user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const payload = { user_id: user.id, title: data.name ? `Resume of ${data.name}` : "My Resume", data: data as never, updated_at: new Date().toISOString() };
    const q = draftId
      ? supabase.from("resume_drafts").update(payload).eq("id", draftId)
      : supabase.from("resume_drafts").insert(payload).select("id").single();
    const res = await q;
    setSaving(false);
    if (res.error) { toast.error("Could not save the draft."); return; }
    if (!draftId && "data" in res && res.data) setDraftId(res.data.id);
    toast.success("Resume draft saved.");
  };

  const clear = () => {
    if (!confirm("Clear every field in this resume draft?")) return;
    setData(EMPTY);
  };

  if (loading) {
    return <div className="flex justify-center py-24"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (printMode) {
    return (
      <div className="print-resume mx-auto max-w-2xl bg-background px-8 py-10 text-foreground">
        <div className="mb-6 flex justify-end gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={() => setPrintMode(false)}>Back to editing</Button>
          <Button size="sm" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print or save as PDF</Button>
        </div>
        <h1 className="text-3xl font-bold">{data.name || "Your Name"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {[data.city, data.email, data.phone].filter(Boolean).join(" | ")}
        </p>
        {data.summary && (<><h2 className="mt-6 border-b border-border pb-1 text-sm font-bold uppercase tracking-wider">Summary</h2><p className="mt-2 text-sm leading-relaxed">{data.summary}</p></>)}
        {data.education.length > 0 && (<><h2 className="mt-6 border-b border-border pb-1 text-sm font-bold uppercase tracking-wider">Education</h2>
          {data.education.map((e, i) => (
            <div key={i} className="mt-3">
              <div className="flex justify-between text-sm font-semibold"><span>{e.title}</span><span className="text-muted-foreground">{e.period}</span></div>
              <p className="text-sm text-muted-foreground">{e.org}</p>
              {e.detail && <p className="mt-1 text-sm">{e.detail}</p>}
            </div>
          ))}</>)}
        {data.experience.length > 0 && (<><h2 className="mt-6 border-b border-border pb-1 text-sm font-bold uppercase tracking-wider">Experience</h2>
          {data.experience.map((e, i) => (
            <div key={i} className="mt-3">
              <div className="flex justify-between text-sm font-semibold"><span>{e.title}</span><span className="text-muted-foreground">{e.period}</span></div>
              <p className="text-sm text-muted-foreground">{e.org}</p>
              {e.detail && <p className="mt-1 text-sm">{e.detail}</p>}
            </div>
          ))}</>)}
        {data.skills && (<><h2 className="mt-6 border-b border-border pb-1 text-sm font-bold uppercase tracking-wider">Skills</h2><p className="mt-2 text-sm">{data.skills}</p></>)}
        {data.certifications && (<><h2 className="mt-6 border-b border-border pb-1 text-sm font-bold uppercase tracking-wider">Certifications</h2><p className="mt-2 text-sm whitespace-pre-line">{data.certifications}</p></>)}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-semibold text-foreground">
            <FileText className="h-6 w-6 text-primary" /> Resume Builder
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Draft once, refine with Arth, then print or save as PDF from your browser.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={clear}><Trash2 className="mr-1 h-4 w-4" /> Clear</Button>
          <Button variant="outline" size="sm" onClick={() => setPrintMode(true)}><Printer className="mr-1 h-4 w-4" /> Preview</Button>
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />} Save
          </Button>
        </div>
      </header>

      <section className="space-y-3 rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold text-foreground">Contact</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Input placeholder="Full name" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} />
          <Input placeholder="City" value={data.city} onChange={(e) => setData({ ...data, city: e.target.value })} />
          <Input placeholder="Email" type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} />
          <Input placeholder="Phone" value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} />
        </div>
        <Textarea placeholder="Two line professional summary, for example: B.Com final year student with strong foundations in financial accounting and GST, seeking an articleship in audit." rows={2} value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} />
      </section>

      <EntryEditor label="Education" items={data.education} onChange={(v) => setData({ ...data, education: v })} />
      <EntryEditor label="Experience" items={data.experience} onChange={(v) => setData({ ...data, experience: v })} />

      <section className="space-y-3 rounded-xl border border-border bg-card p-4">
        <h3 className="text-sm font-semibold text-foreground">Skills</h3>
        <Textarea placeholder="Comma separated, for example: Financial accounting, GST returns, Tally Prime, Excel, Power BI" rows={2} value={data.skills} onChange={(e) => setData({ ...data, skills: e.target.value })} />
        <h3 className="pt-2 text-sm font-semibold text-foreground">Certifications</h3>
        <Textarea placeholder="One per line, for example: NISM Mutual Fund Distributors, ICAI ITT" rows={2} value={data.certifications} onChange={(e) => setData({ ...data, certifications: e.target.value })} />
      </section>
    </div>
  );
}
