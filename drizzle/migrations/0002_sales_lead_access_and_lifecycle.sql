CREATE TYPE public.app_role AS ENUM ('sales');
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.sales_access_emails (email text PRIMARY KEY);
GRANT ALL ON public.sales_access_emails TO service_role;
ALTER TABLE public.sales_access_emails ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE FUNCTION public.sync_sales_access() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
 IF NEW.email_confirmed_at IS NOT NULL AND EXISTS (SELECT 1 FROM public.sales_access_emails WHERE email = lower(NEW.email)) THEN
 INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'sales') ON CONFLICT DO NOTHING;
 ELSE
 DELETE FROM public.user_roles WHERE user_id = NEW.id AND role = 'sales';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_sales_access() FROM PUBLIC;
CREATE TRIGGER sync_sales_access AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.sync_sales_access();
GRANT SELECT ON public.calculator_quote_requests TO authenticated;
GRANT UPDATE (status) ON public.calculator_quote_requests TO authenticated;
CREATE POLICY "Sales read enquiries" ON public.calculator_quote_requests FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'sales'));
CREATE POLICY "Sales update enquiries" ON public.calculator_quote_requests FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'sales')) WITH CHECK (public.has_role(auth.uid(), 'sales'));
ALTER TABLE public.calculator_quote_requests ADD CONSTRAINT calculator_quote_status CHECK (status IN ('new', 'contacted', 'quoted', 'won', 'lost'));
ALTER TABLE public.calculator_quote_requests ADD COLUMN status_updated_at timestamptz NOT NULL DEFAULT now();
CREATE FUNCTION public.stamp_quote_status() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN IF NEW.status IS DISTINCT FROM OLD.status THEN NEW.status_updated_at := now(); END IF; RETURN NEW; END $$;
CREATE TRIGGER stamp_quote_status BEFORE UPDATE ON public.calculator_quote_requests FOR EACH ROW EXECUTE FUNCTION public.stamp_quote_status();