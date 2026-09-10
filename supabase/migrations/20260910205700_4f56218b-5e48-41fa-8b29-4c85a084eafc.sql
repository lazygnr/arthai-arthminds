CREATE TABLE public.news_digest (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  digest_date DATE NOT NULL UNIQUE,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  feed_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.news_digest TO authenticated;
GRANT ALL ON public.news_digest TO service_role;
ALTER TABLE public.news_digest ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in members can read the digest" ON public.news_digest FOR SELECT TO authenticated USING (true);