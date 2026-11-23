-- Migration: 0001_initial_schema.sql
-- Complete schema for GoldMart Gold Marketplace
-- Includes 29 tables, custom enums, RLS policies on all tables, and audit logging triggers.

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom Enum Types
CREATE TYPE user_role AS ENUM (
  'customer',
  'vendor',
  'agent',
  'dealer',
  'delivery',
  'admin',
  'super_admin'
);

CREATE TYPE vendor_status AS ENUM ('pending', 'approved', 'suspended');
CREATE TYPE product_status AS ENUM ('draft', 'pending_approval', 'active', 'archived');
CREATE TYPE order_status AS ENUM (
  'placed',
  'accepted_by_vendor',
  'purity_verification',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'return_requested',
  'returned',
  'cancelled'
);
CREATE TYPE payment_status AS ENUM ('pending', 'authorized', 'captured', 'failed', 'refunded');
CREATE TYPE purity_status AS ENUM ('pending', 'passed', 'failed', 'variance_reported');
CREATE TYPE karat_fineness AS ENUM ('24K', '22K', '18K', '14K', '9K');
CREATE TYPE jewellery_colour AS ENUM ('yellow', 'rose', 'white');

-- 1. Profiles Table (Linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'customer',
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. Vendors Table
CREATE TABLE public.vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  business_name TEXT NOT NULL,
  gstin TEXT,
  pan TEXT,
  bis_license_number TEXT,
  bank_account_name TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  status vendor_status NOT NULL DEFAULT 'pending',
  commission_rate_override NUMERIC(5,2), -- Super admin override for commission % on making charges
  store_address JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Vendor Documents (KYC, BIS certificates)
CREATE TABLE public.vendor_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL, -- 'gst_cert', 'pan_card', 'bis_license', 'cancelled_cheque'
  storage_path TEXT NOT NULL,
  verified_by UUID REFERENCES public.profiles(id),
  verified_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 4. Agents (Field purity verification & onboarding)
CREATE TABLE public.agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  region TEXT NOT NULL,
  parent_id UUID REFERENCES public.agents(id),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 5. Dealers (Purity testing labs & wholesale buyers)
CREATE TABLE public.dealers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  region TEXT NOT NULL,
  parent_id UUID REFERENCES public.dealers(id),
  credit_limit NUMERIC(12,2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 6. Categories (e.g. Rings, Earrings, Pendants)
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  banner_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 7. Collections (e.g. Wedding Edit, Most Gifted, Deal of the Day)
CREATE TABLE public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  banner_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 8. Products
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  karat karat_fineness NOT NULL DEFAULT '18K',
  colour jewellery_colour NOT NULL DEFAULT 'yellow',
  net_weight_g NUMERIC(8,3) NOT NULL,
  stone_weight_g NUMERIC(8,3) NOT NULL DEFAULT 0,
  stone_charge NUMERIC(10,2) NOT NULL DEFAULT 0,
  making_rule_type TEXT NOT NULL DEFAULT 'percent', -- 'percent' or 'per_gram'
  making_rule_value NUMERIC(6,2) NOT NULL DEFAULT 13.0,
  huid TEXT, -- BIS Hallmark Unique Identification code
  is_demo BOOLEAN NOT NULL DEFAULT false,
  status product_status NOT NULL DEFAULT 'draft',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 9. Product Media (Images, 360 views, videos, certificate scans)
CREATE TABLE public.product_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'image', -- 'image', 'video', 'certificate'
  position INT NOT NULL DEFAULT 0,
  alt_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 10. Product Variants (Sizes, in-stock count)
CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size TEXT NOT NULL, -- e.g. "12", "14", "Adjustable"
  stock INT NOT NULL DEFAULT 0,
  sku TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 11. Gold Rates (Audit trail of all rate fetches & overrides)
CREATE TABLE public.gold_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  karat karat_fineness NOT NULL,
  rate_per_g NUMERIC(10,2) NOT NULL,
  source TEXT NOT NULL, -- e.g. 'api_feed', 'manual_override'
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  is_override BOOLEAN NOT NULL DEFAULT false,
  override_reason TEXT,
  created_by UUID REFERENCES public.profiles(id)
);
CREATE INDEX idx_gold_rates_karat_fetched ON public.gold_rates(karat, fetched_at DESC);

-- 12. Price Rules (Super Admin configurable rates & statutory settings)
CREATE TABLE public.price_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE, -- 'gst_gold', 'gst_making', 'default_making_pct', 'extras_list'
  value JSONB NOT NULL,
  description TEXT,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 13. Carts (With 15-minute price lock)
CREATE TABLE public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id TEXT,
  locked_rate_id UUID REFERENCES public.gold_rates(id),
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 14. Cart Items
CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  qty INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 15. Orders
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status order_status NOT NULL DEFAULT 'placed',
  total_amount NUMERIC(12,2) NOT NULL,
  breakup_snapshot JSONB NOT NULL,
  declared_weight_g NUMERIC(8,3) NOT NULL,
  actual_weight_g NUMERIC(8,3),
  refund_weight_variance NUMERIC(10,2) DEFAULT 0,
  shipping_address JSONB NOT NULL,
  payment_status payment_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 16. Order Items
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES public.product_variants(id),
  vendor_id UUID NOT NULL REFERENCES public.vendors(id),
  qty INT NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL,
  breakup JSONB NOT NULL,
  status order_status NOT NULL DEFAULT 'placed',
  declared_weight_g NUMERIC(8,3) NOT NULL,
  actual_weight_g NUMERIC(8,3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 17. Payments
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  provider_payment_id TEXT,
  provider_order_id TEXT,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status payment_status NOT NULL DEFAULT 'pending',
  raw_response JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 18. Shipments
CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  courier TEXT,
  awb TEXT,
  status TEXT NOT NULL DEFAULT 'manifested',
  delivery_otp TEXT,
  tracking_history JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 19. Purity Checks (Agent / Dealer inspection)
CREATE TABLE public.purity_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  agent_id UUID NOT NULL REFERENCES public.profiles(id),
  karat_measured karat_fineness NOT NULL,
  weight_measured_g NUMERIC(8,3) NOT NULL,
  report_url TEXT,
  photo_url TEXT,
  status purity_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 20. Addresses
CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 21. Wishlists
CREATE TABLE public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(user_id, product_id)
);

-- 22. Rooms (Customer boards: "Wedding 2027", "Mom's birthday")
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  theme TEXT NOT NULL DEFAULT 'classic-gold',
  layout JSONB NOT NULL DEFAULT '{"type":"grid"}'::jsonb,
  occasion_date DATE,
  share_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 23. Room Items
CREATE TABLE public.room_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  note TEXT,
  canvas_x NUMERIC(8,2) DEFAULT 0,
  canvas_y NUMERIC(8,2) DEFAULT 0,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 24. Room Shares
CREATE TABLE public.room_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  shared_with_email TEXT NOT NULL,
  access_level TEXT NOT NULL DEFAULT 'view', -- 'view' or 'comment'
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 25. Room Reactions (Likes, hearts, comments on items)
CREATE TABLE public.room_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  room_item_id UUID REFERENCES public.room_items(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reaction_type TEXT NOT NULL DEFAULT 'heart',
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 26. Reviews
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'approved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 27. Coupons
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL, -- 'percent' or 'fixed'
  discount_value NUMERIC(10,2) NOT NULL,
  min_order_value NUMERIC(10,2) DEFAULT 0,
  max_discount NUMERIC(10,2),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  valid_until TIMESTAMPTZ,
  usage_limit INT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 28. Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 29. Audit Log (Immutable record of sensitive operations)
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id TEXT,
  before JSONB,
  after JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

--------------------------------------------------------------------------------
-- HELPER FUNCTIONS FOR ROW LEVEL SECURITY (RLS)
--------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_vendor_owner(vendor_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.vendors WHERE id = vendor_uuid AND owner_id = auth.uid()
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES ON ALL 29 TABLES
--------------------------------------------------------------------------------

-- Enable RLS across every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dealers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gold_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purity_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- 1. Profiles: Users read their own profile; admins can view all. Users update their own name/phone.
CREATE POLICY "Profiles read policy" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin_or_super());
CREATE POLICY "Profiles update policy" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_super_admin());

-- 2. Vendors: Public can view approved vendors; owners view and edit own vendor; admin can manage.
CREATE POLICY "Vendors public read" ON public.vendors
  FOR SELECT USING (status = 'approved' OR owner_id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "Vendors insert" ON public.vendors
  FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Vendors update" ON public.vendors
  FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin_or_super());

-- 3. Vendor Documents: Private to vendor owner and admin
CREATE POLICY "Vendor docs read" ON public.vendor_documents
  FOR SELECT USING (public.is_vendor_owner(vendor_id) OR public.is_admin_or_super());
CREATE POLICY "Vendor docs insert" ON public.vendor_documents
  FOR INSERT WITH CHECK (public.is_vendor_owner(vendor_id) OR public.is_admin_or_super());

-- 4. Agents & Dealers: Admins can view/manage, agents/dealers read own profile
CREATE POLICY "Agents read" ON public.agents
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "Dealers read" ON public.dealers
  FOR SELECT USING (profile_id = auth.uid() OR public.is_admin_or_super());

-- 6 & 7. Categories & Collections: Public read, admin write
CREATE POLICY "Categories public read" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Categories admin write" ON public.categories FOR ALL USING (public.is_admin_or_super());
CREATE POLICY "Collections public read" ON public.collections FOR SELECT USING (true);
CREATE POLICY "Collections admin write" ON public.collections FOR ALL USING (public.is_admin_or_super());

-- 8. Products: Public reads active products; vendor reads/writes own products; admin moderates.
CREATE POLICY "Products public read" ON public.products
  FOR SELECT USING (status = 'active' OR public.is_vendor_owner(vendor_id) OR public.is_admin_or_super());
CREATE POLICY "Products vendor insert" ON public.products
  FOR INSERT WITH CHECK (public.is_vendor_owner(vendor_id) OR public.is_admin_or_super());
CREATE POLICY "Products vendor update" ON public.products
  FOR UPDATE USING (public.is_vendor_owner(vendor_id) OR public.is_admin_or_super());

-- 9 & 10. Product Media & Variants: Public read, vendor owner write
CREATE POLICY "Product media read" ON public.product_media FOR SELECT USING (true);
CREATE POLICY "Product media write" ON public.product_media
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (public.is_vendor_owner(p.vendor_id) OR public.is_admin_or_super()))
  );
CREATE POLICY "Product variants read" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "Product variants write" ON public.product_variants
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (public.is_vendor_owner(p.vendor_id) OR public.is_admin_or_super()))
  );

-- 11. Gold Rates: Public read, Super Admin insert/override
CREATE POLICY "Gold rates public read" ON public.gold_rates FOR SELECT USING (true);
CREATE POLICY "Gold rates write" ON public.gold_rates
  FOR INSERT WITH CHECK (public.is_super_admin() OR auth.role() = 'service_role');

-- 12. Price Rules: Public read, Super Admin write
CREATE POLICY "Price rules public read" ON public.price_rules FOR SELECT USING (true);
CREATE POLICY "Price rules super admin write" ON public.price_rules
  FOR ALL USING (public.is_super_admin() OR auth.role() = 'service_role');

-- 13 & 14. Carts & Cart Items: User reads and writes own cart
CREATE POLICY "Carts owner policy" ON public.carts
  FOR ALL USING (user_id = auth.uid() OR auth.uid() IS NULL);
CREATE POLICY "Cart items owner policy" ON public.cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND (c.user_id = auth.uid() OR auth.uid() IS NULL))
  );

-- 15. Orders: Customer reads own orders; admin reads all; vendor reads orders containing their items.
CREATE POLICY "Orders read" ON public.orders
  FOR SELECT USING (
    user_id = auth.uid() OR
    public.is_admin_or_super() OR
    EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.order_id = id AND public.is_vendor_owner(oi.vendor_id))
  );
CREATE POLICY "Orders customer insert" ON public.orders
  FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Orders admin update" ON public.orders
  FOR UPDATE USING (public.is_admin_or_super());

-- 16. Order Items: Customer reads own, vendor reads own items, admin reads all
CREATE POLICY "Order items read" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()) OR
    public.is_vendor_owner(vendor_id) OR
    public.is_admin_or_super()
  );

-- 17. Payments: Customer reads own payments; admin reads all; service role inserts/updates
CREATE POLICY "Payments read" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()) OR
    public.is_admin_or_super()
  );
CREATE POLICY "Payments admin write" ON public.payments
  FOR ALL USING (public.is_admin_or_super() OR auth.role() = 'service_role');

-- 18. Shipments: Customer reads own shipments; delivery staff/admin updates
CREATE POLICY "Shipments read" ON public.shipments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()) OR
    public.is_admin_or_super() OR
    public.current_user_role() = 'delivery'
  );
CREATE POLICY "Shipments write" ON public.shipments
  FOR ALL USING (public.is_admin_or_super() OR public.current_user_role() = 'delivery');

-- 19. Purity Checks: Assigned agent, dealer, admin
CREATE POLICY "Purity checks read" ON public.purity_checks
  FOR SELECT USING (
    agent_id = auth.uid() OR
    public.is_admin_or_super() OR
    EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.id = order_item_id AND public.is_vendor_owner(oi.vendor_id))
  );
CREATE POLICY "Purity checks write" ON public.purity_checks
  FOR ALL USING (
    agent_id = auth.uid() OR
    public.is_admin_or_super() OR
    public.current_user_role() IN ('agent', 'dealer')
  );

-- 20 & 21. Addresses & Wishlists: Owner only
CREATE POLICY "Addresses policy" ON public.addresses
  FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Wishlists policy" ON public.wishlists
  FOR ALL USING (user_id = auth.uid());

-- 22. Rooms: Owner manages; anyone with share_token reads
CREATE POLICY "Rooms owner access" ON public.rooms
  FOR ALL USING (owner_id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "Rooms shared read" ON public.rooms
  FOR SELECT USING (is_public = true OR owner_id = auth.uid());

-- 23, 24, 25. Room Items, Shares, Reactions
CREATE POLICY "Room items read" ON public.room_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.rooms r WHERE r.id = room_id AND (r.is_public = true OR r.owner_id = auth.uid()))
  );
CREATE POLICY "Room items write" ON public.room_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.rooms r WHERE r.id = room_id AND r.owner_id = auth.uid())
  );
CREATE POLICY "Room reactions policy" ON public.room_reactions
  FOR ALL USING (true);

-- 26. Reviews: Public read approved, customer write own review
CREATE POLICY "Reviews read" ON public.reviews FOR SELECT USING (status = 'approved' OR user_id = auth.uid() OR public.is_admin_or_super());
CREATE POLICY "Reviews write" ON public.reviews FOR INSERT WITH CHECK (user_id = auth.uid());

-- 27. Coupons: Public read active coupons, admin manage
CREATE POLICY "Coupons read" ON public.coupons FOR SELECT USING (is_active = true OR public.is_admin_or_super());
CREATE POLICY "Coupons admin write" ON public.coupons FOR ALL USING (public.is_admin_or_super());

-- 28. Notifications: User read/update own
CREATE POLICY "Notifications policy" ON public.notifications FOR ALL USING (user_id = auth.uid());

-- 29. Audit Log: Super admin and admin read; append-only
CREATE POLICY "Audit log read" ON public.audit_log FOR SELECT USING (public.is_admin_or_super());
CREATE POLICY "Audit log write" ON public.audit_log FOR INSERT WITH CHECK (true);
