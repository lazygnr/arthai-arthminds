import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Save, Upload, Eye } from "lucide-react";

type Post = {
  id: string; slug: string; title: string; excerpt: string | null;
  content_md: string; cover_url: string | null; tags: string[]; category: string | null;
  status: "draft" | "published"; published_at: string | null; reading_time: number;
};

const EMPTY: Post = {
  id: "", slug: "", title: "", excerpt: "",
  content_md: "", cover_url: "", tags: [], category: "",
  status: "draft", published_at: null, reading_time: 3,
};

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

export default function AdminBlog() {
  const { user, loading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [editing, setEditing] = useState<Post>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user, loading]);

  const load = () => {
    supabase.from("blog_posts").select("*").order("updated_at", { ascending: false })
      .then(({ data }) => setPosts((data as Post[]) || []));
  };
  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  const tagsText = useMemo(() => editing.tags.join(", "), [editing.tags]);

  if (loading || isAdmin === null) {
    return <div className="container py-20"><Skeleton className="h-40 w-full" /></div>;
  }
  if (!user) return <div className="container py-20 text-center"><p className="text-muted-foreground">Please <Link to="/auth" className="text-primary">sign in</Link>.</p></div>;
  if (!isAdmin) return <div className="container py-20 text-center text-muted-foreground">Admin access required.</div>;

  const save = async (publish = false) => {
    if (!editing.title || !editing.slug) { toast.error("Title and slug are required"); return; }
    setSaving(true);
    const payload: any = {
      slug: editing.slug, title: editing.title, excerpt: editing.excerpt || null,
      content_md: editing.content_md, cover_url: editing.cover_url || null,
      tags: editing.tags, category: editing.category || null,
      reading_time: editing.reading_time || 3,
      status: publish ? "published" : editing.status,
      published_at: publish ? new Date().toISOString() : editing.published_at,
      author_id: user.id,
    };
    const { error } = editing.id
      ? await supabase.from("blog_posts").update(payload).eq("id", editing.id)
      : await supabase.from("blog_posts").insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(publish ? "Published" : "Saved");
    setEditing(EMPTY);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this post?")) return;
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const togglePublish = async (p: Post) => {
    const next = p.status === "published" ? "draft" : "published";
    const { error } = await supabase.from("blog_posts").update({
      status: next, published_at: next === "published" ? new Date().toISOString() : null,
    }).eq("id", p.id);
    if (error) return toast.error(error.message);
    toast.success(next === "published" ? "Published" : "Unpublished");
    load();
  };

  return (
    <div className="container max-w-6xl py-10 space-y-8">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Blog admin</h1>
        <p className="text-sm text-muted-foreground mt-1">Create, edit, and publish posts for the Arth Minds Blog.</p>
      </header>

      <Card>
        <CardHeader><CardTitle className="text-base">{editing.id ? "Edit post" : "New post"}</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2 grid md:grid-cols-2 gap-4">
            <div>
              <Label>Title</Label>
              <Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
            </div>
            <div>
              <Label>Slug</Label>
              <Input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} />
            </div>
          </div>
          <div>
            <Label>Category</Label>
            <Input value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="e.g. Commerce, AI, Study" />
          </div>
          <div>
            <Label>Cover image URL</Label>
            <Input value={editing.cover_url || ""} onChange={(e) => setEditing({ ...editing, cover_url: e.target.value })} placeholder="https://…" />
          </div>
          <div className="md:col-span-2">
            <Label>Excerpt</Label>
            <Textarea value={editing.excerpt || ""} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} rows={2} />
          </div>
          <div className="md:col-span-2">
            <Label>Content (Markdown)</Label>
            <Textarea value={editing.content_md} onChange={(e) => setEditing({ ...editing, content_md: e.target.value })} rows={14} className="font-mono text-xs" />
          </div>
          <div>
            <Label>Tags (comma separated)</Label>
            <Input value={tagsText} onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} />
          </div>
          <div>
            <Label>Reading time (min)</Label>
            <Input type="number" min={1} value={editing.reading_time} onChange={(e) => setEditing({ ...editing, reading_time: Number(e.target.value) || 1 })} />
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <Button onClick={() => save(false)} disabled={saving} variant="outline"><Save className="h-4 w-4" /> Save draft</Button>
            <Button onClick={() => save(true)} disabled={saving} className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"><Upload className="h-4 w-4" /> Save & publish</Button>
            {editing.id && <Button variant="ghost" onClick={() => setEditing(EMPTY)}>Cancel</Button>}
          </div>
        </CardContent>
      </Card>

      <section>
        <h2 className="font-display text-lg font-semibold mb-3">All posts</h2>
        {posts === null ? <Skeleton className="h-40 w-full" /> : (
          <div className="rounded-xl border hairline divide-y divide-border/50">
            {posts.length === 0 && <div className="p-6 text-sm text-muted-foreground">No posts yet.</div>}
            {posts?.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{p.title}</span>
                    <Badge variant={p.status === "published" ? "default" : "outline"} className="text-[10px]">{p.status}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground font-mono truncate">/{p.slug}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {p.status === "published" && (
                    <Button asChild variant="ghost" size="sm"><Link to={`/blog/${p.slug}`} target="_blank"><Eye className="h-4 w-4" /></Link></Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => togglePublish(p)}>{p.status === "published" ? "Unpublish" : "Publish"}</Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(p)}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => remove(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}