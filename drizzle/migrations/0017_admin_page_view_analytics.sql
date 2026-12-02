CREATE TABLE public.page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_session_id uuid NOT NULL,
  page_path text NOT NULL,
  referrer_host text,
  device_type text NOT NULL DEFAULT 'unknown',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT page_views_page_path_valid CHECK (char_length(page_path) BETWEEN 1 AND 300 AND left(page_path, 1) = '/' AND left(page_path, 2) <> '//'),
  CONSTRAINT page_views_device_type_valid CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
  CONSTRAINT page_views_referrer_host_length CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 255)
);
GRANT INSERT (visitor_session_id, page_path, referrer_host, device_type) ON TABLE public.page_views TO anon, authenticated;
GRANT SELECT ON TABLE public.page_views TO authenticated;
GRANT ALL ON TABLE public.page_views TO service_role;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can record anonymous page views"
  ON public.page_views FOR INSERT TO anon, authenticated
  WITH CHECK (true);
CREATE POLICY "Only admins can read page views"
  ON public.page_views FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX page_views_created_at_idx ON public.page_views (created_at DESC);
CREATE INDEX page_views_path_created_at_idx ON public.page_views (page_path, created_at DESC);