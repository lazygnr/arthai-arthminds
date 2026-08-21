CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  title text NOT NULL,
  file_path text NOT NULL,
  file_size bigint NOT NULL DEFAULT 0,
  page_count integer NOT NULL DEFAULT 0,
  subject text,
  status text NOT NULL DEFAULT 'uploading',
  error_message text,
  extracted_text text,
  pinned boolean NOT NULL DEFAULT false,
  last_opened_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO authenticated;
GRANT ALL ON public.documents TO service_role;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own documents all" ON public.documents FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_documents_updated BEFORE UPDATE ON public.documents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.document_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_analysis TO authenticated;
GRANT ALL ON public.document_analysis TO service_role;
ALTER TABLE public.document_analysis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own analysis all" ON public.document_analysis FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_document_analysis_updated BEFORE UPDATE ON public.document_analysis FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.document_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  page_number integer NOT NULL DEFAULT 1,
  selected_text text NOT NULL,
  highlight_type text NOT NULL DEFAULT 'important',
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_highlights TO authenticated;
GRANT ALL ON public.document_highlights TO service_role;
ALTER TABLE public.document_highlights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own highlights all" ON public.document_highlights FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.document_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.document_messages TO authenticated;
GRANT ALL ON public.document_messages TO service_role;
ALTER TABLE public.document_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own doc messages all" ON public.document_messages FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_documents_user ON public.documents(user_id, updated_at DESC);
CREATE INDEX idx_highlights_doc ON public.document_highlights(document_id, page_number);
CREATE INDEX idx_doc_messages_doc ON public.document_messages(document_id, created_at);