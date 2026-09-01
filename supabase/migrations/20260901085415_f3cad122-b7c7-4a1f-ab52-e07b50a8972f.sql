CREATE TABLE public.knowledge_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('note','document','concept')),
  ref_id uuid,
  title text NOT NULL,
  subject text,
  summary text,
  weight integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.knowledge_nodes TO authenticated;
GRANT ALL ON public.knowledge_nodes TO service_role;
ALTER TABLE public.knowledge_nodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own knowledge nodes" ON public.knowledge_nodes FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE UNIQUE INDEX knowledge_nodes_unique_title ON public.knowledge_nodes (user_id, kind, lower(title));
CREATE INDEX knowledge_nodes_user_idx ON public.knowledge_nodes (user_id);
CREATE INDEX knowledge_nodes_ref_idx ON public.knowledge_nodes (user_id, kind, ref_id);
CREATE TRIGGER trg_knowledge_nodes_updated BEFORE UPDATE ON public.knowledge_nodes
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.knowledge_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_id uuid NOT NULL REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE,
  relation text NOT NULL DEFAULT 'related',
  weight integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.knowledge_edges TO authenticated;
GRANT ALL ON public.knowledge_edges TO service_role;
ALTER TABLE public.knowledge_edges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own knowledge edges" ON public.knowledge_edges FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE UNIQUE INDEX knowledge_edges_unique ON public.knowledge_edges (user_id, source_id, target_id, relation);
CREATE INDEX knowledge_edges_user_idx ON public.knowledge_edges (user_id);

CREATE TABLE public.mind_maps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'Untitled map',
  topic text,
  source_kind text NOT NULL DEFAULT 'topic' CHECK (source_kind IN ('topic','note','document')),
  source_id uuid,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.mind_maps TO authenticated;
GRANT ALL ON public.mind_maps TO service_role;
ALTER TABLE public.mind_maps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own mind maps" ON public.mind_maps FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX mind_maps_user_idx ON public.mind_maps (user_id, updated_at DESC);
CREATE TRIGGER trg_mind_maps_updated BEFORE UPDATE ON public.mind_maps
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();