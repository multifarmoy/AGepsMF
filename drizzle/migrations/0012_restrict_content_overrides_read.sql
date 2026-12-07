DROP POLICY IF EXISTS "Anyone reads content edits" ON public.content_overrides;
CREATE POLICY "Anyone reads guide text edits" ON public.content_overrides FOR SELECT TO anon, authenticated USING (page_key LIKE 'guide:%');
CREATE POLICY "Sales read all content edits" ON public.content_overrides FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'sales'::app_role));
REVOKE SELECT ON public.content_overrides FROM anon;
GRANT SELECT (page_key, lang, title, description, body, updated_at) ON public.content_overrides TO anon;