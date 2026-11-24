-- Migration: 0002_suwarna_setu_dynamic.sql
-- Extends initial GoldMart schema for full Suwarna Setu B2C + B2B Marketplace dynamic persistence

-- 1. Extend Enum Types safely
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'vendor_staff';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'finance_admin';

ALTER TYPE vendor_status ADD VALUE IF NOT EXISTS 'rejected';
ALTER TYPE vendor_status ADD VALUE IF NOT EXISTS 'changes_requested';

-- 2. Extend Profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT DEFAULT 'Mumbai',
  ADD COLUMN IF NOT EXISTS vendor_id UUID REFERENCES public.vendors(id) ON DELETE SET NULL;

-- 3. Extend Vendors
ALTER TABLE public.vendors
  ADD COLUMN IF NOT EXISTS city TEXT DEFAULT 'Mumbai',
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3,1) NOT NULL DEFAULT 4.8,
  ADD COLUMN IF NOT EXISTS total_sales_inr NUMERIC(14,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_note TEXT;

-- 4. Extend Products for Gold + Silver + Wastage + Collections
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS metal_type TEXT NOT NULL DEFAULT 'gold',
  ADD COLUMN IF NOT EXISTS silver_purity TEXT,
  ADD COLUMN IF NOT EXISTS wastage_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_deal_of_day BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT false;

-- 5. Extend Orders for Suwarna Setu Lifecycle, Settlements & Weight Variance
ALTER TABLE public.orders
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS customer_city TEXT DEFAULT 'Mumbai',
  ADD COLUMN IF NOT EXISTS vendor_name TEXT,
  ADD COLUMN IF NOT EXISTS product_title TEXT,
  ADD COLUMN IF NOT EXISTS karat TEXT DEFAULT '18K',
  ADD COLUMN IF NOT EXISTS huid TEXT,
  ADD COLUMN IF NOT EXISTS commission_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS lifecycle_stage TEXT NOT NULL DEFAULT 'confirmed',
  ADD COLUMN IF NOT EXISTS settlement_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS refund_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS purity_status TEXT NOT NULL DEFAULT 'pending_dispatch',
  ADD COLUMN IF NOT EXISTS agent_name TEXT DEFAULT 'Pending dispatch',
  ADD COLUMN IF NOT EXISTS return_reason TEXT;

-- 6. Silver Rates Table
CREATE TABLE IF NOT EXISTS public.silver_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purity TEXT NOT NULL CHECK (purity IN ('999', '925')),
  rate_per_g NUMERIC(10,2) NOT NULL,
  source TEXT NOT NULL DEFAULT 'IBJA Silver Feed',
  is_override BOOLEAN NOT NULL DEFAULT false,
  override_reason TEXT,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  created_by UUID REFERENCES public.profiles(id)
);
CREATE INDEX IF NOT EXISTS idx_silver_rates_purity_fetched ON public.silver_rates(purity, fetched_at DESC);

ALTER TABLE public.silver_rates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Silver rates public read" ON public.silver_rates;
CREATE POLICY "Silver rates public read" ON public.silver_rates FOR SELECT USING (true);
DROP POLICY IF EXISTS "Silver rates write" ON public.silver_rates;
CREATE POLICY "Silver rates write" ON public.silver_rates
  FOR INSERT WITH CHECK (public.is_admin_or_super() OR auth.role() = 'service_role');

-- 7. Super Admin Dynamic Pricing Parameters Table
CREATE TABLE IF NOT EXISTS public.dynamic_pricing_parameters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug_id TEXT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  calculation_type TEXT NOT NULL CHECK (calculation_type IN ('flat', 'percent_gold', 'percent_making', 'per_gram')),
  value NUMERIC(12,2) NOT NULL DEFAULT 0,
  applies_to_karat TEXT NOT NULL DEFAULT 'ALL',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_mandatory BOOLEAN NOT NULL DEFAULT true,
  created_by_name TEXT DEFAULT 'Super Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.dynamic_pricing_parameters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Pricing params public read" ON public.dynamic_pricing_parameters;
CREATE POLICY "Pricing params public read" ON public.dynamic_pricing_parameters FOR SELECT USING (true);
DROP POLICY IF EXISTS "Pricing params super admin write" ON public.dynamic_pricing_parameters;
CREATE POLICY "Pricing params super admin write" ON public.dynamic_pricing_parameters
  FOR ALL USING (public.is_super_admin() OR auth.role() = 'service_role');

-- 8. IndiaMART-style B2C / B2B RFQ Inquiries Table
CREATE TABLE IF NOT EXISTS public.rfq_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_code TEXT NOT NULL UNIQUE,
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  buyer_city TEXT NOT NULL DEFAULT 'Mumbai',
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_title TEXT NOT NULL,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE SET NULL,
  vendor_name TEXT NOT NULL,
  karat TEXT NOT NULL DEFAULT '18K',
  desired_weight_g NUMERIC(8,3) NOT NULL DEFAULT 1.0,
  quantity INT NOT NULL DEFAULT 1,
  budget_inr NUMERIC(12,2) NOT NULL DEFAULT 15000,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'quoted', 'closed')),
  quoted_amount_inr NUMERIC(12,2),
  vendor_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.rfq_inquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "RFQ read policy" ON public.rfq_inquiries;
CREATE POLICY "RFQ read policy" ON public.rfq_inquiries
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "RFQ insert policy" ON public.rfq_inquiries;
CREATE POLICY "RFQ insert policy" ON public.rfq_inquiries
  FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "RFQ update policy" ON public.rfq_inquiries;
CREATE POLICY "RFQ update policy" ON public.rfq_inquiries
  FOR UPDATE USING (
    buyer_id = auth.uid() OR
    public.is_admin_or_super() OR
    (vendor_id IS NOT NULL AND public.is_vendor_owner(vendor_id)) OR
    auth.role() = 'service_role'
  );

-- 9. Auto-create Profile Row on Supabase Auth Sign-Up
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, phone, email, city)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone',
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'city', 'Mumbai')
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
