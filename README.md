# GoldMart – B2C Gold Jewellery Marketplace (India)

A modern, high-trust B2C gold-jewellery marketplace with dynamic server-side gold pricing, GIVA-inspired interaction architecture, vendor registration, agent purity checks, customer "My Rooms" moodboards, and full administrative auditability.

---

## Phase 0 Foundation Summary

### 1. Proposed Repository Architecture
```text
gold/
├── app/
│   ├── (store)/                 # Customer storefront
│   │   ├── page.tsx             # Home: CMS sections, live gold ticker, deal carousels
│   │   ├── c/[slug]/page.tsx    # Collections & listings with faceted URL filters
│   │   ├── p/[slug]/page.tsx    # Product page (PDP) with live rate breakdown & HUID
│   │   ├── cart/page.tsx        # Cart with 15-minute price lock countdown
│   │   ├── checkout/page.tsx    # 3-step checkout with Razorpay integration
│   │   ├── gold-rate/page.tsx   # Live rate benchmark (24K, 22K, 18K, 14K, 9K) & trends
│   │   └── rooms/               # Interactive "My Rooms" moodboards & canvases
│   ├── (account)/               # Customer account portal
│   │   ├── orders/              # Order history, timeline, invoice download, variance refund
│   │   ├── addresses/           # Address management
│   │   ├── wishlist/            # Wishlist with price-drop alerts
│   │   └── my-rooms/            # User created rooms
│   ├── vendor/                  # Retailer / Vendor portal
│   │   ├── dashboard/           # Sales, pending orders, low stock
│   │   ├── products/            # Product CRUD, bulk CSV import, variant editor
│   │   ├── orders/              # Accept/reject, packing slips, invoices
│   │   └── payouts/             # Commission statements & payout ledger
│   ├── agent/                   # Agent portal (field vendor onboarding & purity checks)
│   ├── dealer/                  # Dealer portal (purity lab reports, wholesale)
│   ├── admin/                   # Operations team portal (moderation, catalog, banners)
│   ├── super-admin/             # Platform owner portal (price rules, rate source, overrides, roles)
│   ├── api/                     # Route handlers & cron endpoints
│   │   ├── cron/gold-rate/      # 15-minute live rate fetcher (Vercel Cron)
│   │   ├── webhooks/razorpay/   # Payment capture & verification
│   │   └── pricing/             # Server-side price calculation endpoint
│   ├── globals.css              # Custom token system (--ink, --paper, --gold, etc.)
│   └── layout.tsx
├── lib/
│   ├── pricing.ts               # Core pricing engine: P = (R_k * W) + M + G_g + G_m + A
│   ├── pricing.test.ts          # Unit tests reproducing exact statutory benchmarks
│   ├── rbac.ts                  # Role-based access control & permission guards
│   ├── supabase/                # SSR client, browser client, service-role admin client
│   └── types/                   # TypeScript database & domain types
├── supabase/
│   ├── migrations/              # 0001_initial_schema.sql (29 tables + RLS on all tables)
│   └── seed/                    # seed.sql (demo users, 30 Bentex-style products, rates)
```

---

## 2. Design System Tokens (app/globals.css)
- `--ink`: `#1F1A17` (Deep neutral text)
- `--paper`: `#FBF8F3` (Warm ivory background)
- `--gold`: `#B8872B` (Accent and primary gold)
- `--gold-deep`: `#8A6119` (Pressed states and deep links)
- `--rose`: `#C9788A` (Secondary accent & wishlist hearts)
- `--line`: `#E6DFD3` (Subtle warm borders)
- `--ok`: `#2E7D4F` | `--warn`: `#B7791F` | `--bad`: `#B42318` (Status badges)

---

## 3. Pricing Engine Specification (`lib/pricing.ts`)
Formula:
$$\text{Price} = (R_k \times W) + M + G_g + G_m + A$$
- **$R_k$**: Rate per gram for karat $k$ derived from fineness ($24K = 99.9\%$, $22K = 91.6\%$, $18K = 75.0\%$, $14K = 58.5\%$, $9K = 37.5\%$)
- **$W$**: Net gold weight in grams
- **$M$**: Making charges ($13\%$ of gold value default, configurable)
- **$G_g$**: Statutory GST on gold value ($3\%$ default)
- **$G_m$**: Statutory GST on making charges ($5\%$ default)
- **$A$**: Admin-defined visible extras (BIS Hallmarking fee, Insured transit box, etc.)

### Verified Test Benchmark (23 Nov 2026 18K @ ₹9,593/g):
| Item | 1.0g Piece | 1.5g Piece |
| :--- | :--- | :--- |
| **Gold Value** | ₹9,593.00 | ₹14,389.50 |
| **Making (13%)** | ₹1,247.09 | ₹1,870.64 |
| **GST Gold (3%)** | ₹287.79 | ₹431.69 |
| **GST Making (5%)** | ₹62.35 | ₹93.53 |
| **Total Statutory** | **₹11,190.23** | **₹16,785.35** |
| *18% Comparison Variant* | ₹12,791.31 | ₹19,186.96 |

Run the unit tests:
```bash
npm test
```

---

## 4. Supabase Database & Security
- **29 Tables** covering user profiles, vendors, vendor KYC documents, agents, dealers, categories, collections, products, product media, product variants, gold rates history, price rules, carts with price lock, orders, order items with snapshot breakups, Razorpay payments, shipments with OTP, purity verification reports, customer addresses, wishlists, rooms, room items, room shares, room reactions, reviews, coupons, notifications, and immutable audit logs.
- **Row Level Security (RLS)** is enabled on **100% of tables**.
- **Public Read** is strictly isolated to approved active products, categories, collections, and published gold rates.
- **Vendor Write Isolation** prevents cross-vendor tampering via `owner_id` verification.
- **Super Admin Isolation** restricts price rules and gold rate overrides exclusively to `super_admin`.

---

## 5. Seed Data Highlights (`supabase/seed/seed.sql`)
- **Demo Users**: Super Admin, Admin, 3 Demo Vendors, 1 Purity Agent, 1 Lab Dealer, 1 Customer.
- **30 DEMO Products**: Modeled as lightweight Bentex-style pieces (0.8g to 5.6g) across 18K & 14K, clearly labeled `DEMO` and tagged `is_demo = true`.
- **Target Retail Price Range**: Falling comfortably within the requested ₹10,000 to ₹18,000 range.
