CREATE TABLE public.cms_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  published boolean NOT NULL DEFAULT false,
  show_in_footer boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  hero_image text,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid,
  updated_by uuid
);

GRANT SELECT ON public.cms_pages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_pages TO authenticated;
GRANT ALL ON public.cms_pages TO service_role;

ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published pages"
  ON public.cms_pages FOR SELECT TO anon, authenticated
  USING (published = true);

CREATE POLICY "Sales can read all pages"
  ON public.cms_pages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'sales'));

CREATE POLICY "Sales can create pages"
  ON public.cms_pages FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'sales'));

CREATE POLICY "Sales can update pages"
  ON public.cms_pages FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'sales'))
  WITH CHECK (public.has_role(auth.uid(), 'sales'));

CREATE POLICY "Sales can delete pages"
  ON public.cms_pages FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'sales'));
