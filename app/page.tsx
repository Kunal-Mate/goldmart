'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Scale,
  Lock,
  MessageSquarePlus,
  MapPin,
  Star,
  X,
  TrendingUp,
} from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR, Karat } from '../lib/pricing';
import { MOCK_CATEGORIES } from '../lib/data/mock-catalog';
import { ProductCard } from '../components/ProductCard';

export default function HomePage() {
  const {
    goldRates,
    silverRates,
    rateUpdatedAt,
    products,
    vendorsList,
    computeProductPrice,
    submitInquiry,
    currentUser,
  } = useMarketplace();

  const [collectionTab, setCollectionTab] = useState<'bestsellers' | 'silver-coins' | 'deals' | 'under15k'>('bestsellers');
  const [rfqOpen, setRfqOpen] = useState(false);

  // IndiaMART-style Custom Quote / RFQ Form state
  const [rfqVendorId, setRfqVendorId] = useState('v-01');
  const [rfqProductTitle, setRfqProductTitle] = useState('Custom 18K Bridal Ring / Mangalsutra Set');
  const [rfqKarat, setRfqKarat] = useState<Karat>('18K');
  const [rfqWeight, setRfqWeight] = useState(2.5);
  const [rfqQty, setRfqQty] = useState(1);
  const [rfqBudget, setRfqBudget] = useState(32000);
  const [rfqName, setRfqName] = useState(currentUser?.fullName || '');
  const [rfqPhone, setRfqPhone] = useState(currentUser?.phone || '');
  const [rfqCity, setRfqCity] = useState(currentUser?.city || 'Mumbai');
  const [rfqNotes, setRfqNotes] = useState('');

  const activeProducts = useMemo(() => products.filter((p) => p.status !== 'paused'), [products]);

  const displayedProducts = useMemo(() => {
    if (collectionTab === 'silver-coins') {
      return activeProducts
        .filter((p) => p.metalType === 'silver' || p.categorySlug === 'coins' || p.categorySlug === 'silver')
        .slice(0, 8);
    }
    if (collectionTab === 'deals') {
      return activeProducts.filter((p) => p.isDealOfDay).slice(0, 8);
    }
    if (collectionTab === 'under15k') {
      return activeProducts
        .filter((p) => computeProductPrice(p).totalDisplay <= 15000)
        .slice(0, 8);
    }
    return activeProducts.filter((p) => p.isBestSeller).slice(0, 8);
  }, [activeProducts, collectionTab, computeProductPrice]);

  const approvedVendors = useMemo(
    () => vendorsList.filter((v) => v.status === 'approved'),
    [vendorsList]
  );

  const featuredProduct = activeProducts[0];
  const featuredPrice = featuredProduct ? computeProductPrice(featuredProduct) : null;

  const handleOpenRfqForVendor = (vendorId: string) => {
    setRfqVendorId(vendorId);
    setRfqName(currentUser?.fullName || '');
    setRfqPhone(currentUser?.phone || '');
    setRfqCity(currentUser?.city || 'Mumbai');
    setRfqOpen(true);
  };

  const handleSubmitRfq = (e: React.FormEvent) => {
    e.preventDefault();
    const vendor = approvedVendors.find((v) => v.id === rfqVendorId) || approvedVendors[0];
    if (!vendor) return;

    submitInquiry({
      buyerName: rfqName.trim() || 'Guest Buyer',
      buyerPhone: rfqPhone.trim() || '+91 98000 00000',
      buyerCity: rfqCity.trim() || 'Mumbai',
      productTitle: rfqProductTitle.trim(),
      vendorId: vendor.id,
      vendorName: vendor.name,
      karat: rfqKarat,
      desiredWeightG: rfqWeight,
      quantity: rfqQty,
      budgetINR: rfqBudget,
      notes: rfqNotes.trim() || 'Requesting best live gold quote and making discount.',
    });
    setRfqOpen(false);
    setRfqNotes('');
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. GIVA-Inspired Split Campaign Hero */}
      <section className="bg-[var(--blush)] border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-semibold text-[var(--rose)] tracking-wide">
                One Marketplace · Multiple Jewellery Businesses · One Trusted Experience
              </div>

              <h1
                className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--ink)] leading-[1.08] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                Suwarna Setu: Gold &amp; Silver, Priced Live to the Gram.
              </h1>

              <p className="text-sm sm:text-base text-[var(--muted)] max-w-lg leading-relaxed">
                Shop BIS hallmarked gold, 925 silver, and minted coins directly from verified regional jewellers with transparent GST breakups and B2B/B2C custom quotes.
              </p>

              {/* Single Dominant Action + Secondary Action */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/c/all"
                  className="px-6 py-3.5 rounded-xl bg-[var(--ink)] text-white text-sm font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Shop Fine Gold</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => handleOpenRfqForVendor(approvedVendors[0]?.id || 'v-01')}
                  className="px-6 py-3.5 rounded-xl bg-white border border-[var(--line)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--rose)] transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <MessageSquarePlus className="w-4 h-4 text-[var(--rose)]" />
                  <span>Request Custom Quote</span>
                </button>
              </div>

              {/* Clean Unboxed Trust Metadata */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-[var(--line)] text-xs text-[var(--muted)]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--ok)]" />
                  BIS 6-Digit HUID
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[var(--gold-deep)]" />
                  15-Min Price Lock
                </span>
                <span className="flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-[var(--ok)]" />
                  Weight Refund Guarantee
                </span>
              </div>
            </div>

            {/* Hero Editorial Visual */}
            <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[var(--line)] bg-white">
              <img
                src="/images/hero_giva_gold_campaign.jpg"
                alt="18K fine gold solitaire ring, teardrop pendant, and slim bangle on travertine stone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {featuredProduct && featuredPrice && (
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-[var(--line)] shadow-lg flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[var(--muted)] truncate">
                      {featuredProduct.karat} · {featuredProduct.netWeightG}g · Live Rate
                    </div>
                    <div className="text-sm font-bold text-[var(--ink)] truncate">
                      {featuredProduct.title}
                    </div>
                    <div className="text-base font-bold text-[var(--rose)] tabular-nums">
                      {formatINR(featuredPrice.totalDisplay)}
                    </div>
                  </div>
                  <Link
                    href={`/p/${featuredProduct.slug}`}
                    className="px-3.5 py-2 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors whitespace-nowrap shrink-0"
                  >
                    View Piece
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column Live Gold & Silver Bullion Strip Below Hero */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {(['22K', '18K', '24K'] as Karat[]).map((k) => (
              <Link
                key={k}
                href="/gold-rate"
                className="bg-white rounded-xl border border-[var(--line)] p-4 flex items-center justify-between hover:border-[var(--gold)] transition-colors"
              >
                <div>
                  <span className="text-xs font-medium text-[var(--muted)] block">
                    {k} Gold Today
                  </span>
                  <span className="text-lg font-bold text-[var(--ink)] tabular-nums">
                    {formatINR(goldRates[k])}/g
                  </span>
                  <span className="text-[10px] text-[var(--muted)] block">{rateUpdatedAt}</span>
                </div>
                <TrendingUp className="w-4 h-4 text-[var(--gold)] shrink-0" />
              </Link>
            ))}
            <Link
              href="/gold-rate"
              className="bg-white rounded-xl border border-[var(--line)] p-4 flex items-center justify-between hover:border-[var(--rose)] transition-colors"
            >
              <div>
                <span className="text-xs font-medium text-[var(--muted)] block">
                  999 Fine Silver Today
                </span>
                <span className="text-lg font-bold text-[var(--ink)] tabular-nums">
                  {formatINR(silverRates['999'], true)}/g
                </span>
                <span className="text-[10px] text-[var(--muted)] block">925: {formatINR(silverRates['925'], true)}/g</span>
              </div>
              <TrendingUp className="w-4 h-4 text-[var(--rose)] shrink-0" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category (Visual Tiles incl. Silver & Coins) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[var(--ink)]">
              Shop by Category
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1">
              BIS hallmarked gold, 925 sterling silver, and investment coins from verified sellers.
            </p>
          </div>
          <Link
            href="/c/all"
            className="text-xs font-semibold text-[var(--rose)] hover:underline flex items-center gap-1 whitespace-nowrap"
          >
            <span>Browse All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {MOCK_CATEGORIES.map((cat) => {
            const liveCount = activeProducts.filter(
              (p) =>
                p.categorySlug === cat.slug ||
                (cat.slug === 'silver' && p.metalType === 'silver')
            ).length;
            const displayCount = liveCount > 0 ? liveCount : cat.count;
            return (
              <Link
                key={cat.id}
                href={`/c/${cat.slug}`}
                className="group flex flex-col items-center p-3 rounded-xl bg-white border border-[var(--line)] hover:border-[var(--rose)] transition-colors text-center"
              >
                <div className="w-16 h-16 rounded-full overflow-hidden mb-3 border border-[var(--line)] bg-[var(--blush)]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--rose)] transition-colors">
                  {cat.name}
                </span>
                <span className="text-[11px] text-[var(--muted)] mt-0.5 tabular-nums">
                  {displayCount} designs
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Collection Grid with Interactive Segmented Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[var(--ink)]">
              Curated Fine Gold
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1">
              Live prices update automatically when bullion rates or Super Admin parameters change.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[var(--blush)] rounded-xl border border-[var(--line)] self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setCollectionTab('bestsellers')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                collectionTab === 'bestsellers'
                  ? 'bg-white text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Bestsellers
            </button>
            <button
              type="button"
              onClick={() => setCollectionTab('silver-coins')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                collectionTab === 'silver-coins'
                  ? 'bg-white text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Silver &amp; Coins
            </button>
            <button
              type="button"
              onClick={() => setCollectionTab('deals')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                collectionTab === 'deals'
                  ? 'bg-white text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Special Rate
            </button>
            <button
              type="button"
              onClick={() => setCollectionTab('under15k')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                collectionTab === 'under15k'
                  ? 'bg-white text-[var(--ink)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Under ₹15,000
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. IndiaMART-Style Verified Sellers & Custom Quote Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-[var(--line)] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--line)]">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--gold-deep)]">
                IndiaMART-Style Multi-Seller Network
              </span>
              <h2 className="font-serif text-3xl font-bold text-[var(--ink)]">
                Verified Hallmarked Jewellers &amp; Custom Quotes
              </h2>
              <p className="text-xs text-[var(--muted)] max-w-2xl leading-relaxed">
                Compare verified sellers by city, BIS licence, and making rules — or send a direct Request for Quote (RFQ) for custom bridal sets, bulk gifting, or specific karat weights.
              </p>
            </div>
            <Link
              href="/login"
              className="px-4 py-2.5 rounded-xl bg-[var(--blush)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--rose)] transition-colors whitespace-nowrap self-start md:self-auto"
            >
              Register as Verified Seller
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {approvedVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="p-5 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                      {vendor.name}
                    </h3>
                    <span className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1 shrink-0 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[var(--gold)] fill-current" />
                      {vendor.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="text-xs text-[var(--muted)] flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {vendor.city}
                    </span>
                    <span>·</span>
                    <span>{vendor.itemsListed} designs</span>
                  </div>

                  <div className="text-[11px] font-mono text-[var(--muted)] pt-1">
                    BIS: {vendor.bisLicense}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => handleOpenRfqForVendor(vendor.id)}
                    className="flex-1 py-2 px-3 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors whitespace-nowrap"
                  >
                    Get Best Quote
                  </button>
                  <Link
                    href="/c/all"
                    className="py-2 px-3 rounded-lg bg-white border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors whitespace-nowrap"
                  >
                    Catalogue
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Buyer RFQ Modal */}
      {rfqOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--line)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--blush)]">
              <div>
                <span className="text-[11px] font-semibold text-[var(--rose)] block">
                  Direct Seller Inquiry (RFQ)
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                  Request Custom Jewellery Quote
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRfqOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/5 text-[var(--muted)]"
                aria-label="Close quote modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRfq} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Select Verified Seller</label>
                <select
                  value={rfqVendorId}
                  onChange={(e) => setRfqVendorId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-medium"
                >
                  {approvedVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Design / Requirement</label>
                <input
                  type="text"
                  value={rfqProductTitle}
                  onChange={(e) => setRfqProductTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Karat</label>
                  <select
                    value={rfqKarat}
                    onChange={(e) => setRfqKarat(e.target.value as Karat)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  >
                    <option value="24K">24K</option>
                    <option value="22K">22K</option>
                    <option value="18K">18K</option>
                    <option value="14K">14K</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Weight (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={rfqWeight}
                    onChange={(e) => setRfqWeight(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Qty (B2B/B2C)</label>
                  <input
                    type="number"
                    min="1"
                    value={rfqQty}
                    onChange={(e) => setRfqQty(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Budget (₹)</label>
                  <input
                    type="number"
                    value={rfqBudget}
                    onChange={(e) => setRfqBudget(parseInt(e.target.value, 10) || 10000)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Your Name</label>
                  <input
                    type="text"
                    value={rfqName}
                    onChange={(e) => setRfqName(e.target.value)}
                    placeholder="Priya Patel"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Phone</label>
                  <input
                    type="tel"
                    value={rfqPhone}
                    onChange={(e) => setRfqPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">City</label>
                  <input
                    type="text"
                    value={rfqCity}
                    onChange={(e) => setRfqCity(e.target.value)}
                    placeholder="Mumbai"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Customization / Delivery Notes</label>
                <textarea
                  rows={2}
                  value={rfqNotes}
                  onChange={(e) => setRfqNotes(e.target.value)}
                  placeholder="Engraving, custom ring size, bridal delivery timeline..."
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRfqOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                >
                  Send Inquiry to Seller
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
