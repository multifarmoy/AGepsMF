CREATE TABLE public.ai_feature_state (feature text PRIMARY KEY, reason text NOT NULL, status integer NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.ai_feature_state TO authenticated;
GRANT ALL ON public.ai_feature_state TO service_role;
ALTER TABLE public.ai_feature_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Sales read AI availability" ON public.ai_feature_state FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'sales'));