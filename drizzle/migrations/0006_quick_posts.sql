CREATE TABLE public.quick_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  tag text NOT NULL DEFAULT 'uudis' CHECK (tag IN ('uudis','artikkel','juhend')),
  image_url text,
  body text NOT NULL CHECK (char_length(body) <= 8000),
  link text,
  published boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.quick_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quick_posts TO authenticated;
GRANT ALL ON public.quick_posts TO service_role;
ALTER TABLE public.quick_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published" ON public.quick_posts FOR SELECT TO anon, authenticated USING (published OR public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales insert" ON public.quick_posts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales update" ON public.quick_posts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales delete" ON public.quick_posts FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'sales'));