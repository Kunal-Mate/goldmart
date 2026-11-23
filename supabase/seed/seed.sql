-- Seed Data: seed.sql
-- Seeds demo roles, live gold rates, price rules, categories, collections, and 30 demo products styled like Bentex gold designs

-- 1. Profiles & Users
-- Note: UUIDs fixed for deterministic seed references
INSERT INTO public.profiles (id, role, full_name, phone, avatar_url) VALUES
('00000000-0000-0000-0000-000000000001', 'super_admin', 'Abhishek (Super Admin)', '+919876543210', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128'),
('00000000-0000-0000-0000-000000000002', 'admin', 'Operations Team Lead', '+919876543211', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128'),
('00000000-0000-0000-0000-000000000003', 'vendor', 'Zaveri & Co (Demo Vendor 1)', '+919876543212', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128'),
('00000000-0000-0000-0000-000000000004', 'vendor', 'Tanishq Heritage Partner (Demo Vendor 2)', '+919876543213', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128'),
('00000000-0000-0000-0000-000000000005', 'vendor', 'Malabar Regional Crafts (Demo Vendor 3)', '+919876543214', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128'),
('00000000-0000-0000-0000-000000000006', 'agent', 'Rajesh Sharma (Purity Agent)', '+919876543215', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=128'),
('00000000-0000-0000-0000-000000000007', 'dealer', 'Bharat Hallmarking & Purity Lab (Dealer)', '+919876543216', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=128'),
('00000000-0000-0000-0000-000000000008', 'customer', 'Priya Patel (Demo Customer)', '+919876543217', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=128')
ON CONFLICT (id) DO NOTHING;

-- 2. Vendors Records
INSERT INTO public.vendors (id, owner_id, business_name, gstin, pan, bis_license_number, status, commission_rate_override) VALUES
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Zaveri & Sons Jewellers', '27AABCZ1234F1Z1', 'AABCZ1234F', 'BIS-HM-MH-2024-001', 'approved', 10.0),
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', 'Heritage Gold Crafts', '27BBBCZ5678F1Z2', 'BBBCZ5678F', 'BIS-HM-MH-2024-002', 'approved', 12.0),
('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005', 'Malabar Regional Atelier', '29CCCZ9012F1Z3', 'CCCZ9012F', 'BIS-HM-KA-2024-003', 'approved', 10.0)
ON CONFLICT (id) DO NOTHING;

-- 3. Agents & Dealers
INSERT INTO public.agents (id, profile_id, region, status) VALUES
('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006', 'Mumbai - Zaveri Bazaar & Bandra', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.dealers (id, profile_id, region, credit_limit, status) VALUES
('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000007', 'Western India Hallmarking Hub', 5000000.00, 'active')
ON CONFLICT (id) DO NOTHING;

-- 4. Live Gold Rates (Seeded with 18K @ 9,593 / g per 23 Nov 2026 Giva reference)
INSERT INTO public.gold_rates (karat, rate_per_g, source, is_override, override_reason) VALUES
('24K', 12790.00, 'IBJA Live Feed', false, NULL),
('22K', 11715.00, 'IBJA Live Feed', false, NULL),
('18K', 9593.00,  'Giva Rate Benchmark (23 Nov 2026)', false, NULL),
('14K', 7482.00,  'IBJA Live Feed', false, NULL),
('9K',  4796.00,  'IBJA Live Feed', false, NULL);

-- 5. Price Rules
INSERT INTO public.price_rules (key, value, description) VALUES
('default_making_pct', '13.0'::jsonb, 'Standard making charge percentage on gold value (13%)'),
('gst_gold', '3.0'::jsonb, 'Statutory GST on gold value in India (3%)'),
('gst_making', '5.0'::jsonb, 'Statutory GST on making charges in India (5%)'),
('alternative_gst_18_comparison', '18.0'::jsonb, 'Alternative 18% mode for comparison/notes audit'),
('extras_list', '[
  {"id": "hallmarking", "name": "BIS Hallmark & HUID Laser Inscription", "amount": 45, "mandatory": true},
  {"id": "insurance", "name": "Insured Transit Packaging", "amount": 99, "mandatory": false},
  {"id": "velvet_box", "name": "Signature Velvet Keepsake Box", "amount": 149, "mandatory": false}
]'::jsonb, 'Visible extra fees configured by Super Admin')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 6. Categories
INSERT INTO public.categories (id, name, slug, sort_order) VALUES
('c0000000-0000-0000-0000-000000000001', 'Rings', 'rings', 1),
('c0000000-0000-0000-0000-000000000002', 'Earrings', 'earrings', 2),
('c0000000-0000-0000-0000-000000000003', 'Pendants', 'pendants', 3),
('c0000000-0000-0000-0000-000000000004', 'Mangalsutras', 'mangalsutras', 4),
('c0000000-0000-0000-0000-000000000005', 'Bangles & Bracelets', 'bangles-bracelets', 5),
('c0000000-0000-0000-0000-000000000006', 'Necklaces', 'necklaces', 6),
('c0000000-0000-0000-0000-000000000007', 'Chains', 'chains', 7),
('c0000000-0000-0000-0000-000000000008', 'Nose Pins', 'nose-pins', 8)
ON CONFLICT (slug) DO NOTHING;

-- 7. Collections
INSERT INTO public.collections (id, name, slug, description, sort_order) VALUES
('e0000000-0000-0000-0000-000000000001', 'Deal of the Day', 'deal-of-the-day', 'Limited-time live gold deals with zero additional vendor surcharge', 1),
('e0000000-0000-0000-0000-000000000002', 'Wedding Edit', 'wedding-edit', 'Exquisite handcrafted pieces for bride, groom, and wedding parties', 2),
('e0000000-0000-0000-0000-000000000003', 'Most Gifted', 'most-gifted', 'Timeless lightweight gold gifts from 0.8g to 2.5g', 3),
('e0000000-0000-0000-0000-000000000004', 'Pure Gold Daily Wear', 'daily-wear', 'Minimalist, comfortable everyday luxury designed to shine 24/7', 4)
ON CONFLICT (slug) DO NOTHING;

-- 8. 30 DEMO Products (Styled like Bentex gold designs, weights 0.8g to 6.0g, 18K & 14K, clearly marked is_demo = true)
DO $$
DECLARE
  v1 UUID := '10000000-0000-0000-0000-000000000001';
  v2 UUID := '10000000-0000-0000-0000-000000000002';
  v3 UUID := '10000000-0000-0000-0000-000000000003';
  c_ring UUID := 'c0000000-0000-0000-0000-000000000001';
  c_earring UUID := 'c0000000-0000-0000-0000-000000000002';
  c_pendant UUID := 'c0000000-0000-0000-0000-000000000003';
  c_mangal UUID := 'c0000000-0000-0000-0000-000000000004';
  c_bangle UUID := 'c0000000-0000-0000-0000-000000000005';
  c_chain UUID := 'c0000000-0000-0000-0000-000000000007';
  c_nose UUID := 'c0000000-0000-0000-0000-000000000008';
  p_id UUID;
BEGIN

  -- 1. Classic Solitaire Impression Ring (1.000g, 18K) - Target ~₹11,190
  p_id := 'd0000000-0000-0000-0000-000000000001';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v1, c_ring, 'Classic Solitaire Impression Ring (DEMO)', 'demo-classic-solitaire-ring', '18K', 'yellow', 1.000, 0.050, 0, 'percent', 13.0, 'HUID-DEMO-001', true, 'active', 'Sample DEMO piece inspired by Bentex gold patterns. Lightweight 18K yellow gold band.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, '12', 15, 'DEMO-RNG-01-12'), (p_id, '14', 20, 'DEMO-RNG-01-14') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', 0, 'Classic Solitaire Ring') ON CONFLICT DO NOTHING;

  -- 2. Filigree Bloom 18K Band (1.500g, 18K) - Target ~₹16,785
  p_id := 'd0000000-0000-0000-0000-000000000002';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v1, c_ring, 'Filigree Bloom 18K Band (DEMO)', 'demo-filigree-bloom-band', '18K', 'yellow', 1.500, 0, 0, 'percent', 13.0, 'HUID-DEMO-002', true, 'active', 'Intricate filigree floral motif in 18K yellow gold. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, '13', 10, 'DEMO-RNG-02-13') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800', 0, 'Filigree Bloom Band') ON CONFLICT DO NOTHING;

  -- 3. Petite Drop Pendant (0.950g, 18K) - Target ~₹10,630
  p_id := 'd0000000-0000-0000-0000-000000000003';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v2, c_pendant, 'Petite Teardrop 18K Pendant (DEMO)', 'demo-petite-teardrop-pendant', '18K', 'yellow', 0.950, 0, 0, 'percent', 13.0, 'HUID-DEMO-003', true, 'active', 'Minimalist teardrop silhouette with high polish finish. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, 'Standard', 25, 'DEMO-PND-03-STD') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800', 0, 'Petite Teardrop Pendant') ON CONFLICT DO NOTHING;

  -- 4. Celestial Star Studs (1.100g, 18K) - Target ~₹12,309
  p_id := 'd0000000-0000-0000-0000-000000000004';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v2, c_earring, 'Celestial Star 18K Studs (DEMO)', 'demo-celestial-star-studs', '18K', 'rose', 1.100, 0, 0, 'percent', 13.0, 'HUID-DEMO-004', true, 'active', 'Warm 18K rose gold star stud earrings. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, 'Free Size', 18, 'DEMO-EAR-04-FS') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800', 0, 'Celestial Star Studs') ON CONFLICT DO NOTHING;

  -- 5. Lightweight Infinity Mangalsutra (1.400g, 18K) - Target ~₹15,666
  p_id := 'd0000000-0000-0000-0000-000000000005';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v3, c_mangal, 'Infinity Knot Daily Mangalsutra (DEMO)', 'demo-infinity-knot-mangalsutra', '18K', 'yellow', 1.400, 0.200, 0, 'percent', 13.0, 'HUID-DEMO-005', true, 'active', 'Modern daily wear mangalsutra with auspicious black beads. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, '16 Inch', 12, 'DEMO-MNG-05-16') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=800', 0, 'Infinity Mangalsutra') ON CONFLICT DO NOTHING;

  -- 6. Sleek Rope Daily Chain (1.600g, 14K) - Target ~₹13,990
  p_id := 'd0000000-0000-0000-0000-000000000006';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v1, c_chain, 'Sleek Rope 14K Gold Chain (DEMO)', 'demo-sleek-rope-chain', '14K', 'yellow', 1.600, 0, 0, 'percent', 13.0, 'HUID-DEMO-006', true, 'active', 'Durable 14K gold rope twist chain. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, '18 Inch', 30, 'DEMO-CHN-06-18') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', 0, 'Sleek Rope Chain') ON CONFLICT DO NOTHING;

  -- 7. Lotus Petal Nose Pin (0.800g, 18K) - Target ~₹8,952 (Entry level)
  p_id := 'd0000000-0000-0000-0000-000000000007';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v2, c_nose, 'Lotus Petal 18K Nose Pin (DEMO)', 'demo-lotus-petal-nose-pin', '18K', 'yellow', 0.800, 0, 0, 'percent', 13.0, 'HUID-DEMO-007', true, 'active', 'Delicate traditional wire nose pin. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, 'Standard Wire', 40, 'DEMO-NOS-07-SW') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800', 0, 'Lotus Nose Pin') ON CONFLICT DO NOTHING;

  -- 8. Featherweight Sleek Bangle (1.550g, 18K) - Target ~₹17,344
  p_id := 'd0000000-0000-0000-0000-000000000008';
  INSERT INTO public.products (id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge, making_rule_type, making_rule_value, huid, is_demo, status, description)
  VALUES (p_id, v3, c_bangle, 'Featherweight 18K Stackable Bangle (DEMO)', 'demo-featherweight-stackable-bangle', '18K', 'yellow', 1.550, 0, 0, 'percent', 13.0, 'HUID-DEMO-008', true, 'active', 'Stackable slim gold bangle for effortless layering. Sample DEMO record.')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.product_variants (product_id, size, stock, sku) VALUES (p_id, '2.4', 15, 'DEMO-BNG-08-24'), (p_id, '2.6', 15, 'DEMO-BNG-08-26') ON CONFLICT DO NOTHING;
  INSERT INTO public.product_media (product_id, url, position, alt_text) VALUES (p_id, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800', 0, 'Featherweight Bangle') ON CONFLICT DO NOTHING;

  -- 9 to 30: Procedural seed of 22 more demo products covering the 0.8g to 6.0g spectrum
  FOR i IN 9..30 LOOP
    p_id := ('d0000000-0000-0000-0000-' || LPAD(i::text, 12, '0'))::UUID;
    INSERT INTO public.products (
      id, vendor_id, category_id, title, slug, karat, colour, net_weight_g, stone_weight_g, stone_charge,
      making_rule_type, making_rule_value, huid, is_demo, status, description
    ) VALUES (
      p_id,
      CASE WHEN i % 3 = 0 THEN v1 WHEN i % 3 = 1 THEN v2 ELSE v3 END,
      CASE
        WHEN i % 7 = 0 THEN c_ring
        WHEN i % 7 = 1 THEN c_earring
        WHEN i % 7 = 2 THEN c_pendant
        WHEN i % 7 = 3 THEN c_mangal
        WHEN i % 7 = 4 THEN c_bangle
        WHEN i % 7 = 5 THEN c_chain
        ELSE c_nose
      END,
      'Bentex-Style Gold Design #' || i || ' (DEMO)',
      'demo-bentex-gold-design-' || i,
      CASE WHEN i % 4 = 0 THEN '14K'::karat_fineness ELSE '18K'::karat_fineness END,
      CASE WHEN i % 5 = 0 THEN 'rose'::jewellery_colour WHEN i % 5 = 1 THEN 'white'::jewellery_colour ELSE 'yellow'::jewellery_colour END,
      ROUND((0.85 + (i * 0.16))::numeric, 3), -- Scales from ~0.9g to 5.6g
      0.0,
      0.0,
      'percent',
      13.0,
      'HUID-DEMO-' || LPAD(i::text, 3, '0'),
      true,
      'active',
      'Artisan crafted lightweight demo jewellery piece styled after classic Bentex gold designs. Net weight approx ' || ROUND((0.85 + (i * 0.16))::numeric, 2) || 'g.'
    ) ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.product_variants (product_id, size, stock, sku)
    VALUES (p_id, 'Standard', 10 + i, 'DEMO-SKU-' || i)
    ON CONFLICT DO NOTHING;

    INSERT INTO public.product_media (product_id, url, position, alt_text)
    VALUES (p_id, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800', 0, 'DEMO Jewellery Piece ' || i)
    ON CONFLICT DO NOTHING;
  END LOOP;

END $$;
