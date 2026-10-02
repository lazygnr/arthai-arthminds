import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, PenSquare } from "lucide-react";

type Overview = {
  users: number; onboarded: number; new_7d: number; notes: number; documents: number;
  mind_maps: number; messages: number; resumes: number; posts_published: number; posts_draft: number;
  signups_by_day: { day: string; count: number }[];
  recent_users: { full_name: string | null; email: string | null; arth_id: string | null; degree: string | null; career_goal: string | null; onboarded: boolean; created_at: string }[];
};

export function useIsAdmin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user]);
  return isAdmin;
}

export default function Admin() {
  const isAdmin = useIsAdmin();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const load = async () => {
    setError(null);
    const { data, error } = await supabase.rpc("admin_overview" as never);
    if (error) setError(error.message); else setData(data as unknown as Overview);
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  if (isAdmin === null) return <div className="p-6"><Skeleton className="h-40 w-full" /></div>;
  if (!isAdmin) return <div className="p-10 text-center text-sm text-muted-foreground">Admin access required.</div>;

  const stats = data ? [
    ["Students", data.users], ["Finished onboarding", data.onboarded], ["New this week", data.new_7d],
    ["Notes", data.notes], ["Documents", data.documents], ["Mind maps", data.mind_maps],
    ["Document chats", data.messages], ["Resumes", data.resumes],
  ] as const : [];
  const max = Math.max(1, ...(data?.signups_by_day.map((d) => d.count) ?? [1]));
  const users = (data?.recent_users ?? []).filter((u) =>
    `${u.full_name} ${u.email} ${u.arth_id}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Admin</h1>
          <p className="text-sm text-muted-foreground">Sign-ups, usage and content across Arth A.I.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</Button>
          <Button asChild size="sm"><Link to="/app/admin/blog"><PenSquare className="h-4 w-4" /> Manage blog</Link></Button>
        </div>
      </header>

      {error && <div className="rounded-lg border border-destructive/40 p-4 text-sm text-destructive">{error}</div>}

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {!data && !error && Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border hairline p-4">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
          </div>
        ))}
      </section>

      {data && (
        <section className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2 rounded-xl border hairline p-4">
            <div className="text-sm font-medium mb-4">Sign-ups, last 14 days</div>
            <div className="flex items-end gap-1.5 h-32">
              {data.signups_by_day.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1" title={`${d.day}: ${d.count}`}>
                  <div className="w-full rounded-sm bg-primary/80" style={{ height: `${(d.count / max) * 100}%`, minHeight: 2 }} />
                  <span className="text-[9px] text-muted-foreground font-mono">{d.day.slice(8)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border hairline p-4">
            <div className="text-sm font-medium mb-3">Blog</div>
            <div className="flex justify-between text-sm py-1"><span className="text-muted-foreground">Published</span><span>{data.posts_published}</span></div>
            <div className="flex justify-between text-sm py-1"><span className="text-muted-foreground">Drafts</span><span>{data.posts_draft}</span></div>
            <Link to="/app/admin/blog" className="mt-3 inline-block text-sm text-primary">Open blog editor</Link>
          </div>
        </section>
      )}

      {data && (
        <section className="rounded-xl border hairline">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b hairline">
            <div className="text-sm font-medium">Recent students</div>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or Arth ID" className="h-8 max-w-xs" />
          </div>
          <div className="divide-y divide-border/50">
            {users.length === 0 && <div className="p-6 text-sm text-muted-foreground">No students found.</div>}
            {users.map((u, i) => (
              <div key={i} className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <div className="font-medium truncate">{u.full_name || "Unnamed"} {u.arth_id && <span className="text-muted-foreground font-mono text-xs">@{u.arth_id}.arth</span>}</div>
                  <div className="text-xs text-muted-foreground truncate">{u.email}{u.degree ? ` · ${u.degree}` : ""}{u.career_goal ? ` · ${u.career_goal}` : ""}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={u.onboarded ? "default" : "outline"} className="text-[10px]">{u.onboarded ? "Active" : "Onboarding"}</Badge>
                  <span className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-IN")}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
