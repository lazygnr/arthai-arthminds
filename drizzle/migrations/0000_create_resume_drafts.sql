CREATE TABLE public.resume_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'My Resume',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_drafts TO authenticated;
GRANT ALL ON public.resume_drafts TO service_role;

ALTER TABLE public.resume_drafts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own resume drafts"
ON public.resume_drafts
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_resume_drafts_user ON public.resume_drafts (user_id, updated_at DESC);