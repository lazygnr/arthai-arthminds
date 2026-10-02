CREATE OR REPLACE FUNCTION public.admin_overview()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;
  SELECT jsonb_build_object(
    'users', (SELECT count(*) FROM profiles),
    'onboarded', (SELECT count(*) FROM profiles WHERE onboarded),
    'new_7d', (SELECT count(*) FROM profiles WHERE created_at > now() - interval '7 days'),
    'notes', (SELECT count(*) FROM notes),
    'documents', (SELECT count(*) FROM documents),
    'mind_maps', (SELECT count(*) FROM mind_maps),
    'messages', (SELECT count(*) FROM document_messages),
    'resumes', (SELECT count(*) FROM resume_drafts),
    'posts_published', (SELECT count(*) FROM blog_posts WHERE status = 'published'),
    'posts_draft', (SELECT count(*) FROM blog_posts WHERE status <> 'published'),
    'signups_by_day', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'count',
        (SELECT count(*) FROM profiles p WHERE p.created_at::date = d::date)) ORDER BY d), '[]'::jsonb)
      FROM generate_series(current_date - 13, current_date, interval '1 day') d
    ),
    'recent_users', (
      SELECT coalesce(jsonb_agg(x), '[]'::jsonb) FROM (
        SELECT full_name, email, arth_id, degree, career_goal, onboarded, created_at
        FROM profiles ORDER BY created_at DESC LIMIT 25
      ) x
    )
  ) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_overview() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_overview() TO authenticated;