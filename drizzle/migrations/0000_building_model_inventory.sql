CREATE TABLE public.building_model_inventory (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 ehr_code text,
 etak_id text,
 ads_oid text,
 address text NOT NULL,
 has_lod2 boolean,
 has_bim boolean,
 lod2_source_url text,
 bim_source_url text,
 verified_at timestamptz,
 CONSTRAINT building_inventory_reference CHECK (ehr_code IS NOT NULL OR etak_id IS NOT NULL OR ads_oid IS NOT NULL),
 CONSTRAINT lod2_evidence CHECK (has_lod2 IS DISTINCT FROM TRUE OR lod2_source_url IS NOT NULL),
 CONSTRAINT bim_evidence CHECK (has_bim IS DISTINCT FROM TRUE OR bim_source_url IS NOT NULL)
);
GRANT SELECT ON public.building_model_inventory TO anon, authenticated;
GRANT ALL ON public.building_model_inventory TO service_role;
ALTER TABLE public.building_model_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public verified model inventory" ON public.building_model_inventory FOR SELECT TO anon, authenticated USING (verified_at IS NOT NULL);
CREATE INDEX building_inventory_ehr_idx ON public.building_model_inventory(ehr_code);
CREATE INDEX building_inventory_ads_idx ON public.building_model_inventory(ads_oid);
CREATE INDEX building_inventory_etak_idx ON public.building_model_inventory(etak_id);