'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Scale,
  Lock,
  RotateCcw,
  LayoutGrid,
  CheckCircle2,
  Gift,
} from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR } from '../lib/pricing';
import {
  MOCK_CATEGORIES,
  MOCK_COLLECTIONS,
} from '../lib/data/mock-catalog';
import { ProductCard } from '../components/ProductCard';

export default function HomePage() {
  const { goldRates, products } = useMarketplace();

  const dealProducts = products.filter((p) => p.isDealOfDay).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 8);
  const weddingEdit = products.slice(0, 4);

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--paper)] via-white to-[var(--paper)] border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/30 text-xs font-semibold text-[var(--gold-deep)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>India's Dynamic Gold Marketplace</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink)] leading-[1.15]">
              Real Gold. Live Bullion Rates.{' '}
              <span className="text-[var(--gold-deep)] italic">Zero Hidden Costs.</span>
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink)]/75 max-w-xl leading-relaxed">
              Every ring, pendant, and chain is calculated live: <strong>(Today's Gold Rate × Net Weight) + 13% Making + Statutory GST</strong>. No guesswork, no artificial inflation.
            </p>

            {/* Live Rate Snapshot Box */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/gold-rate"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[var(--line)] shadow-xs hover:border-[var(--gold)] transition"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse" />
                <span className="text-xs text-[var(--ink)]/70">18K Benchmark:</span>
                <strong className="text-sm font-bold text-[var(--gold-deep)] font-serif">
                  {formatINR(goldRates['18K'])}/g
                </strong>
                <TrendingUp className="w-3.5 h-3.5 text-[var(--gold)] ml-1" />
              </Link>

              <span className="text-xs text-[var(--ink)]/50 hidden sm:inline">
                Demo catalogue in 18K & 14K (0.8g to 5.6g)
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                href="/c/all"
                className="px-6 py-3.5 rounded-xl bg-[var(--ink)] text-white text-sm font-semibold hover:bg-[var(--gold-deep)] transition shadow-md flex items-center gap-2 group"
              >
                <span>Shop All Designs</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/rooms"
                className="px-6 py-3.5 rounded-xl bg-white border border-[var(--line)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--gold)] transition flex items-center gap-2"
              >
                <LayoutGrid className="w-4 h-4 text-[var(--gold)]" />
                <span>Explore My Rooms</span>
              </Link>
            </div>

            {/* 3 Value Pillars */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--line)]/70 text-xs text-[var(--ink)]/80">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                <span>BIS Hallmarked & HUID</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[var(--gold)] flex-shrink-0" />
                <span>15-Min Price Lock</span>
              </div>
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
                <span>Weight Refund Guarantee</span>
              </div>
            </div>
          </div>

          {/* Hero Feature Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm rounded-3xl bg-white p-4 shadow-2xl border border-[var(--line)]">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[var(--paper)]">
                <img
                  src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800"
                  alt="Classic Solitaire Impression Ring"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-[var(--gold-deep)] uppercase border border-[var(--gold)]/20 shadow-xs">
                  Featured 18K Ring • 1.000g
                </div>
              </div>

              {/* Price Strip */}
              <div className="mt-4 p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-[var(--gold)]">
                    Calculated Today
                  </div>
                  <div className="text-xl font-bold font-serif text-[var(--ink)]">
                    {formatINR(11190)}
                  </div>
                  <div className="text-[10px] text-[var(--ink)]/60">
                    Gold ₹9,593 + Making ₹1,247 + GST ₹350
                  </div>
                </div>
                <Link
                  href="/p/demo-classic-solitaire-ring"
                  className="px-3.5 py-2 rounded-lg bg-[var(--gold-deep)] text-white text-xs font-semibold hover:opacity-90 transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop By Category Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--gold)]">
            Explore Categories
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            Hallmarked Gold Essentials
          </h2>
          <p className="text-xs text-[var(--ink)]/65">
            Lightweight pieces from 0.8g to 5.6g, cast in certified 18K and 14K gold.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {MOCK_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/c/${cat.slug}`}
              className="group flex flex-col items-center p-3 rounded-2xl bg-white border border-[var(--line)] hover:border-[var(--gold)] hover:shadow-md transition text-center"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden mb-2.5 border border-[var(--line)] bg-[var(--paper)]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="text-xs font-bold text-[var(--ink)] group-hover:text-[var(--gold-deep)] transition">
                {cat.name}
              </span>
              <span className="text-[10px] text-[var(--ink)]/50 mt-0.5">
                {cat.count}+ designs
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Deal of the Day (Live Gold Rate Special) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[var(--paper)] to-white rounded-3xl border border-[var(--gold)]/30 p-6 sm:p-10 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--rose)]/10 text-[var(--rose)] text-[10px] font-bold uppercase tracking-wider mb-1">
                ★ Deal of the Day
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                Live Rate Specials
              </h2>
              <p className="text-xs text-[var(--ink)]/65">
                Zero extra vendor margins. Priced strictly at bullion metal cost + 13% making.
              </p>
            </div>
            <Link
              href="/c/deal-of-the-day"
              className="text-xs font-semibold text-[var(--gold-deep)] hover:underline flex items-center gap-1"
            >
              <span>View all deals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Live Gold Rate Hub Teaser Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[var(--ink)] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--gold)]">
                Market Transparency
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
                Understand Every Rupee You Pay For Gold.
              </h2>
              <p className="text-xs sm:text-sm text-[var(--paper)]/75 max-w-lg leading-relaxed">
                Compare 24K, 22K, 18K, and 14K per-gram rates, view the 52-week trend chart, and see how statutory 3% gold and 5% making GST are computed.
              </p>

              <div className="pt-2">
                <Link
                  href="/gold-rate"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--gold)] text-[var(--ink)] text-xs font-bold hover:bg-white transition"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Open Today's Gold Rate Hub</span>
                </Link>
              </div>
            </div>

            {/* Mini Rate Cards Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] uppercase text-[var(--paper)]/60 font-semibold block">18K (75.0% Purity)</span>
                <span className="text-xl font-bold font-serif text-[var(--gold)] mt-1 block">
                  {formatINR(goldRates['18K'])}
                </span>
                <span className="text-[10px] text-[var(--paper)]/50">per gram today</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] uppercase text-[var(--paper)]/60 font-semibold block">24K (99.9% Pure)</span>
                <span className="text-xl font-bold font-serif text-white mt-1 block">
                  {formatINR(goldRates['24K'])}
                </span>
                <span className="text-[10px] text-[var(--paper)]/50">per gram today</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] uppercase text-[var(--paper)]/60 font-semibold block">22K (91.6% Fineness)</span>
                <span className="text-xl font-bold font-serif text-white mt-1 block">
                  {formatINR(goldRates['22K'])}
                </span>
                <span className="text-[10px] text-[var(--paper)]/50">per gram today</span>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] uppercase text-[var(--paper)]/60 font-semibold block">14K (58.5% Purity)</span>
                <span className="text-xl font-bold font-serif text-white mt-1 block">
                  {formatINR(goldRates['14K'])}
                </span>
                <span className="text-[10px] text-[var(--paper)]/50">per gram today</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--gold)]">
              Customer Favorites
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              Trending 18K Designs
            </h2>
            <p className="text-xs text-[var(--ink)]/65">
              Lightweight Bentex-style pieces with prices between ₹10,000 and ₹18,000.
            </p>
          </div>
          <Link
            href="/c/all"
            className="text-xs font-semibold text-[var(--gold-deep)] hover:underline flex items-center gap-1"
          >
            <span>View all 30 designs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. "My Rooms" Feature Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[var(--paper)] border border-[var(--line)] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[var(--line)] text-xs font-semibold text-[var(--gold-deep)]">
              <LayoutGrid className="w-3.5 h-3.5 text-[var(--gold)]" />
              <span>Co-Design Moodboards</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--ink)]">
              Create Your Own Jewellery Rooms.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink)]/75 leading-relaxed max-w-xl">
              Curate boards like <em>"Wedding 2027"</em> or <em>"Mom's 50th Birthday"</em>. Pin your favorite gold pieces, watch the total cost update in real time at today's rate, share a private link with family, and let them vote or react!
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/rooms"
                className="px-5 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-2"
              >
                <span>Open My Rooms Canvas</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-[var(--line)] shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div>
                <span className="text-xs font-bold text-[var(--ink)]">Wedding 2027 Edit</span>
                <span className="text-[10px] text-[var(--ink)]/50 block">3 curated items</span>
              </div>
              <span className="text-xs font-bold text-[var(--gold-deep)]">
                Today: {formatINR(43641)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <img
                src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200"
                className="w-12 h-12 rounded-lg object-cover border border-[var(--line)]"
                alt="Ring"
              />
              <img
                src="https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=200"
                className="w-12 h-12 rounded-lg object-cover border border-[var(--line)]"
                alt="Mangalsutra"
              />
              <img
                src="https://images.unsplash.com/photo-1611591475266-9e8c076236b2?w=200"
                className="w-12 h-12 rounded-lg object-cover border border-[var(--line)]"
                alt="Bangles"
              />
            </div>
            <div className="text-[11px] text-[var(--ink)]/70 italic bg-[var(--paper)] p-2 rounded-lg">
              "Shared with family for voting • 1-click add all to cart"
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
