import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function Memory() {
  const { user, profile, refreshProfile } = useAuth();
  const [mems, setMems] = useState<any[]>([]);
  const [k, setK] = useState(""); const [v, setV] = useState("");

  const load = async () => {
    const { data } = await supabase.from("memories").select("*").order("created_at", { ascending: false });
    setMems(data || []);
  };
  useEffect(() => { load(); }, []);

  const toggle = async (val: boolean) => {
    if (!user) return;
    await supabase.from("profiles").update({ memory_enabled: val }).eq("id", user.id);
    await refreshProfile();
  };

  const add = async () => {
    if (!user || !k || !v) return;
    await supabase.from("memories").insert({ user_id: user.id, key: k, value: v });
    setK(""); setV(""); load();
  };

  const remove = async (id: string) => { await supabase.from("memories").delete().eq("id", id); load(); };

  const clearAll = async () => {
    if (!user) return;
    if (!confirm("Delete all stored memories?")) return;
    await supabase.from("memories").delete().eq("user_id", user.id);
    load(); toast.success("Memory cleared");
  };

  return (
    <div className="container max-w-3xl py-10">
      <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Personalization</p>
      <h1 className="font-display text-3xl font-semibold mt-2 mb-2 flex items-center gap-2"><Sparkles className="h-6 w-6 text-primary"/> Arth Memory</h1>
      <p className="text-muted-foreground mb-8">What Arth knows about you. Transparent and fully under your control.</p>

      <div className="rounded-2xl border border-border/60 bg-card p-5 flex items-center justify-between mb-6">
        <div>
          <div className="font-display text-lg">Enable Arth Memory</div>
          <p className="text-sm text-muted-foreground">Personalize tutoring, plans, and recommendations.</p>
        </div>
        <Switch checked={!!profile?.memory_enabled} onCheckedChange={toggle} />
      </div>

      <div className="rounded-2xl border border-border/60 bg-card p-5 mb-6">
        <h3 className="font-display font-semibold mb-3">Add a memory</h3>
        <div className="grid sm:grid-cols-[1fr_2fr_auto] gap-2">
          <Input placeholder="Key (e.g. weak_topic)" value={k} onChange={(e) => setK(e.target.value)} />
          <Input placeholder="Value (e.g. Cost accounting)" value={v} onChange={(e) => setV(e.target.value)} />
          <Button onClick={add} className="bg-gradient-to-r from-primary to-secondary"><Plus className="h-4 w-4"/> Save</Button>
        </div>
      </div>

      <div className="space-y-2">
        {mems.length === 0 && <p className="text-sm text-muted-foreground">No memories saved yet.</p>}
        {mems.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-card p-3">
            <div>
              <span className="font-mono text-xs text-primary">{m.key}</span>
              <span className="mx-2 text-muted-foreground">→</span>
              <span className="text-sm">{m.value}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => remove(m.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
          </div>
        ))}
      </div>

      {mems.length > 0 && (
        <Button variant="outline" onClick={clearAll} className="mt-6">Delete all memories</Button>
      )}
    </div>
  );
}