-- Seed Data: seed.sql
-- Seeds Suwarna Setu live gold & silver rates, dynamic pricing parameters, categories, collections, vendors, 33 products, and initial RFQs

-- 1. Live Gold Rates (Seeded with 18K @ 9,593 / g)
INSERT INTO public.gold_rates (karat, rate_per_g, source, is_override, override_reason) VALUES
('24K', 12790.00, 'IBJA Live Feed', false, NULL),
('22K', 11715.00, 'IBJA Live Feed', false, NULL),
('18K', 9593.00,  'IBJA Live Feed', false, NULL),
('14K', 7482.00,  'IBJA Live Feed', false, NULL),
('9K',  4796.00,  'IBJA Live Feed', false, NULL);

-- 2. Live Silver Rates
INSERT INTO public.silver_rates (purity, rate_per_g, source, is_override, override_reason) VALUES
('999', 98.50, 'IBJA Silver Feed', false, NULL),
('925', 91.20, 'IBJA Silver Feed', false, NULL);

-- 3. Price Rules
INSERT INTO public.price_rules (key, value, description) VALUES
('default_making_pct', '13.0'::jsonb, 'Standard making charge percentage on metal value (13%)'),
('min_making_pct', '8.0'::jsonb, 'Minimum vendor making percentage guardrail (8%)'),
('max_making_pct', '25.0'::jsonb, 'Maximum vendor making percentage guardrail (25%)'),
('gst_gold', '3.0'::jsonb, 'Statutory GST on precious metal value in India (3%)'),
('gst_making', '5.0'::jsonb, 'Statutory GST on making charges in India (5%)'),
('vendor_commission_pct', '10.0'::jsonb, 'Default platform commission % on making fee'),
('alternative_gst_18_comparison', 'false'::jsonb, 'Show 18% GST simulation comparison note')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 4. Dynamic Pricing Parameters (Super Admin configurable)
INSERT INTO public.dynamic_pricing_parameters (slug_id, name, description, calculation_type, value, applies_to_karat, is_active, is_mandatory, created_by_name) VALUES
('param-hallmark', 'BIS Hallmark & HUID Inscription', 'Statutory laser HUID stamping & assay certification fee per piece', 'flat', 45.00, 'ALL', true, true, 'Vikramaditya Rao'),
('param-transit', 'Tamper-Proof Transit Insurance', 'Doorstep insured logistics coverage (currently absorbed by platform)', 'flat', 0.00, 'ALL', true, true, 'Vikramaditya Rao')
ON CONFLICT (slug_id) DO NOTHING;

-- 5. Categories
INSERT INTO public.categories (id, name, slug, sort_order) VALUES
('c0000000-0000-0000-0000-000000000001', 'Rings', 'rings', 1),
('c0000000-0000-0000-0000-000000000002', 'Earrings', 'earrings', 2),
('c0000000-0000-0000-0000-000000000003', 'Pendants', 'pendants', 3),
('c0000000-0000-0000-0000-000000000004', 'Mangalsutras', 'mangalsutras', 4),
('c0000000-0000-0000-0000-000000000005', 'Bangles & Bracelets', 'bangles-bracelets', 5),
('c0000000-0000-0000-0000-000000000006', 'Necklaces', 'necklaces', 6),
('c0000000-0000-0000-0000-000000000007', 'Chains', 'chains', 7),
('c0000000-0000-0000-0000-000000000008', 'Nose Pins', 'nose-pins', 8),
('c0000000-0000-0000-0000-000000000009', 'Silver Jewellery', 'silver', 9),
('c0000000-0000-0000-0000-000000000010', 'Coins & Bars', 'coins', 10)
ON CONFLICT (slug) DO NOTHING;

-- 6. Collections
INSERT INTO public.collections (id, name, slug, description, sort_order) VALUES
('e0000000-0000-0000-0000-000000000001', 'Deal of the Day', 'deal-of-the-day', 'Limited-time live gold deals with zero additional vendor surcharge', 1),
('e0000000-0000-0000-0000-000000000002', 'Wedding Edit', 'wedding-edit', 'Exquisite handcrafted pieces for bride, groom, and wedding parties', 2),
('e0000000-0000-0000-0000-000000000003', 'Most Gifted', 'most-gifted', 'Timeless lightweight gold gifts from 0.8g to 2.5g', 3),
('e0000000-0000-0000-0000-000000000004', 'Pure Gold Daily Wear', 'daily-wear', 'Minimalist, comfortable everyday luxury designed to shine 24/7', 4)
ON CONFLICT (slug) DO NOTHING;

-- Note: Vendors & products tied to auth users can be created dynamically via /api/auth/register and /vendor,
-- or linked after creating the corresponding auth.users entries in Supabase Auth.
