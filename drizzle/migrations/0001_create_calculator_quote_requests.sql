CREATE TABLE public.calculator_quote_requests (
 id uuid PRIMARY KEY,
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL,
 email text NOT NULL,
 phone text NOT NULL DEFAULT '',
 delivery_location text NOT NULL DEFAULT '',
 note text NOT NULL DEFAULT '',
 source text NOT NULL,
 product_slug text,
 calculation jsonb NOT NULL,
 calculation_summary text NOT NULL,
 status text NOT NULL DEFAULT 'new',
 notification_status text NOT NULL DEFAULT 'pending_domain'
);
GRANT ALL ON public.calculator_quote_requests TO service_role;
ALTER TABLE public.calculator_quote_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX calculator_quote_requests_created_at_idx ON public.calculator_quote_requests (created_at DESC);
COMMENT ON TABLE public.calculator_quote_requests IS 'Private saved calculator and product enquiries; server-only writes, owner access through Cloud Database.';