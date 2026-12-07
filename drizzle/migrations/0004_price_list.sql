CREATE TABLE public.price_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL CHECK (brand IN ('Estplast','Finnfoam','Warmotech')),
  product text NOT NULL CHECK (length(product) BETWEEN 1 AND 200),
  thickness_mm integer CHECK (thickness_mm IS NULL OR thickness_mm BETWEEN 1 AND 1000),
  unit text NOT NULL DEFAULT 'm3' CHECK (unit IN ('m2','m3','tk','pakk','jm')),
  price_eur numeric(10,2) NOT NULL CHECK (price_eur >= 0),
  note text CHECK (note IS NULL OR length(note) <= 500),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.price_list TO authenticated;
GRANT ALL ON public.price_list TO service_role;
ALTER TABLE public.price_list ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sales read prices" ON public.price_list FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'sales'));
CREATE POLICY "Sales insert prices" ON public.price_list FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'sales'));
CREATE POLICY "Sales update prices" ON public.price_list FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'sales')) WITH CHECK (public.has_role(auth.uid(),'sales'));
CREATE POLICY "Sales delete prices" ON public.price_list FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'sales'));