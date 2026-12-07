CREATE TABLE public.content_overrides (
  page_key text NOT NULL,
  lang text NOT NULL CHECK (lang IN ('et','en','ru','lv')),
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  PRIMARY KEY (page_key, lang)
);
GRANT SELECT ON public.content_overrides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_overrides TO authenticated;
GRANT ALL ON public.content_overrides TO service_role;
ALTER TABLE public.content_overrides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads content edits" ON public.content_overrides FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Sales insert content edits" ON public.content_overrides FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales update content edits" ON public.content_overrides FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'sales')) WITH CHECK (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales delete content edits" ON public.content_overrides FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'sales'));