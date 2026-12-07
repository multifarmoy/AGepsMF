CREATE TABLE public.page_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL CHECK (kind IN ('view','download','outbound')),
  path text NOT NULL CHECK (char_length(path) BETWEEN 1 AND 300 AND left(path, 1) = '/'),
  target text CHECK (target IS NULL OR char_length(target) <= 500),
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 200),
  lang text CHECK (lang IS NULL OR lang IN ('et','en','ru','fi','lv'))
);
CREATE INDEX page_events_created_at_idx ON public.page_events (created_at DESC);
GRANT INSERT ON public.page_events TO anon, authenticated;
GRANT SELECT ON public.page_events TO authenticated;
GRANT ALL ON public.page_events TO service_role;
ALTER TABLE public.page_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone records anonymous page events" ON public.page_events FOR INSERT TO anon, authenticated WITH CHECK (path NOT LIKE '/admin%');
CREATE POLICY "Sales read page events" ON public.page_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'sales'));

CREATE TABLE public.integration_secrets (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT ALL ON public.integration_secrets TO service_role;
ALTER TABLE public.integration_secrets ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.integration_secrets IS 'Server-only integration credentials (e.g. Facebook page token). No client policies; accessed with the service role after a sales-role check.';