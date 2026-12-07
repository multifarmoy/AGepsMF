CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads hero settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (key = 'hero');
CREATE POLICY "Sales manage settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'sales')) WITH CHECK (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales upload hero media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'hero-media' AND public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales delete hero media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'hero-media' AND public.has_role(auth.uid(), 'sales'));