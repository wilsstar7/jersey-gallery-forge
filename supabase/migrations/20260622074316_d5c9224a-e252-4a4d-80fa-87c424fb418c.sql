
-- Voucher type enum
DO $$ BEGIN
  CREATE TYPE public.voucher_type AS ENUM ('percent','fixed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Vouchers table
CREATE TABLE IF NOT EXISTS public.vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text,
  type public.voucher_type NOT NULL DEFAULT 'percent',
  value numeric(12,2) NOT NULL CHECK (value > 0),
  min_subtotal numeric(12,2) NOT NULL DEFAULT 0,
  max_discount numeric(12,2),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit integer,
  used_count integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.vouchers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.vouchers TO authenticated;
GRANT ALL ON public.vouchers TO service_role;

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "vouchers public read active" ON public.vouchers
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "vouchers admin all" ON public.vouchers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER vouchers_set_updated_at
  BEFORE UPDATE ON public.vouchers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Voucher redemptions
CREATE TABLE IF NOT EXISTS public.voucher_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id uuid NOT NULL REFERENCES public.vouchers(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(voucher_id, order_id)
);

GRANT SELECT ON public.voucher_redemptions TO authenticated;
GRANT ALL ON public.voucher_redemptions TO service_role;

ALTER TABLE public.voucher_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own redemptions select" ON public.voucher_redemptions
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE POLICY "admin redemptions all" ON public.voucher_redemptions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Add voucher_code to orders if missing
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS voucher_code text;

-- Store settings: extra columns for admin editing
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS payment_instructions text;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS operating_hours text;
ALTER TABLE public.store_settings ADD COLUMN IF NOT EXISTS banner_message text;

-- Storage policies for admin write on product-images bucket
DO $$ BEGIN
  CREATE POLICY "product-images public read" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'product-images');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "product-images admin write" ON storage.objects
    FOR ALL TO authenticated
    USING (bucket_id = 'product-images' AND public.has_role(auth.uid(),'admin'))
    WITH CHECK (bucket_id = 'product-images' AND public.has_role(auth.uid(),'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- payment-proofs: ensure admin can read
DO $$ BEGIN
  CREATE POLICY "payment-proofs admin read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'payment-proofs' AND public.has_role(auth.uid(),'admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Owner can read own payment-proofs (if not yet)
DO $$ BEGIN
  CREATE POLICY "payment-proofs owner read" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'payment-proofs' AND owner = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "payment-proofs owner upload" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'payment-proofs' AND owner = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Helper: validate & apply voucher (read-only validation; mutation in server fn)
CREATE OR REPLACE FUNCTION public.validate_voucher(_code text, _subtotal numeric)
RETURNS TABLE(voucher_id uuid, discount numeric, message text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v public.vouchers%ROWTYPE; d numeric := 0;
BEGIN
  SELECT * INTO v FROM public.vouchers WHERE code = upper(_code) AND is_active = true;
  IF NOT FOUND THEN RETURN QUERY SELECT NULL::uuid, 0::numeric, 'Voucher tidak ditemukan'::text; RETURN; END IF;
  IF v.starts_at IS NOT NULL AND v.starts_at > now() THEN
    RETURN QUERY SELECT NULL::uuid, 0::numeric, 'Voucher belum berlaku'::text; RETURN;
  END IF;
  IF v.ends_at IS NOT NULL AND v.ends_at < now() THEN
    RETURN QUERY SELECT NULL::uuid, 0::numeric, 'Voucher kadaluarsa'::text; RETURN;
  END IF;
  IF v.usage_limit IS NOT NULL AND v.used_count >= v.usage_limit THEN
    RETURN QUERY SELECT NULL::uuid, 0::numeric, 'Kuota voucher habis'::text; RETURN;
  END IF;
  IF _subtotal < v.min_subtotal THEN
    RETURN QUERY SELECT NULL::uuid, 0::numeric, ('Minimum belanja Rp '||v.min_subtotal)::text; RETURN;
  END IF;
  IF v.type = 'percent' THEN d := round(_subtotal * v.value / 100, 0);
  ELSE d := v.value; END IF;
  IF v.max_discount IS NOT NULL AND d > v.max_discount THEN d := v.max_discount; END IF;
  IF d > _subtotal THEN d := _subtotal; END IF;
  RETURN QUERY SELECT v.id, d, 'OK'::text;
END $$;

GRANT EXECUTE ON FUNCTION public.validate_voucher(text, numeric) TO anon, authenticated;
