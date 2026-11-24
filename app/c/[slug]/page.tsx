'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Filter,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { useMarketplace } from '../../../lib/context/marketplace-context';
import { MOCK_CATEGORIES, MOCK_COLLECTIONS } from '../../../lib/data/mock-catalog';
import { ProductCard } from '../../../components/ProductCard';

function CollectionView() {
  const params = useParams();
  const slug = (params?.slug as string) || 'all';
  const { products, computeProductPrice } = useMarketplace();

  // Filter States
  const [selectedPurity, setSelectedPurity] = useState<string>('all');
  const [selectedColour, setSelectedColour] = useState<string>('all');
  const [selectedPriceBand, setSelectedPriceBand] = useState<string>('all');
  const [selectedWeightBand, setSelectedWeightBand] = useState<string>('all');
  const [selectedVendor, setSelectedVendor] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Category title lookup
  const categoryMeta = useMemo(() => {
    if (slug === 'all') {
      return {
        eyebrow: 'Certified Bullion & Jewellery',
        title: 'All Jewellery & Coins',
        desc: 'Browse our complete certified gold, silver, and bullion catalogue',
      };
    }
    if (slug === 'silver') {
      return {
        eyebrow: '999 & 925 Hallmarked Silver',
        title: 'Silver Jewellery & Coins',
        desc: '925 sterling silver jewellery and 999 fine silver coins priced at live bullion rates',
      };
    }
    if (slug === 'coins') {
      return {
        eyebrow: '999.9 Gold & 999 Silver Bullion',
        title: 'Coins & Bars',
        desc: 'Tamper-proof assay-certified gold and silver bullion coins for gifting and investment',
      };
    }
    const cat = MOCK_CATEGORIES.find((c) => c.slug === slug);
    if (cat) {
      return {
        eyebrow: 'Certified Jewellery Collection',
        title: cat.name,
        desc: `Hallmarked ${cat.name.toLowerCase()} from verified Indian jewellers`,
      };
    }
    const col = MOCK_COLLECTIONS.find((c) => c.slug === slug);
    if (col) {
      return {
        eyebrow: 'Curated Collection',
        title: col.name,
        desc: col.desc,
      };
    }
    return {
      eyebrow: 'Curated Collection',
      title: 'Fine Jewellery Collection',
      desc: 'Handcrafted hallmarked designs priced transparently',
    };
  }, [slug]);

  // Base items filtering by slug
  const baseProducts = useMemo(() => {
    const active = products.filter((p) => p.status !== 'paused');
    if (slug === 'all') return active;
    if (slug === 'silver') return active.filter((p) => p.categorySlug === 'silver' || p.metalType === 'silver');
    if (slug === 'coins') return active.filter((p) => p.categorySlug === 'coins');
    if (slug === 'deal-of-the-day') return active.filter((p) => p.isDealOfDay);
    if (slug === 'wedding-edit') return active.filter((p) => p.karat === '18K' || p.karat === '22K');
    if (slug === 'most-gifted') return active.filter((p) => p.netWeightG <= 1.5 || p.categorySlug === 'coins');
    if (slug === 'daily-wear') return active.filter((p) => p.netWeightG <= 2.0);
    return active.filter((p) => p.categorySlug === slug);
  }, [products, slug]);

  // Apply Faceted Filters & Sorting cleanly without early-return bypasses
  const filteredProducts = useMemo(() => {
    return baseProducts
      .filter((p) => {
        const isSilver = p.metalType === 'silver';
        const purityKey = isSilver ? `silver-${p.silverPurity || '999'}` : p.karat;

        if (selectedPurity !== 'all' && purityKey !== selectedPurity) return false;
        if (selectedColour !== 'all' && p.colour !== selectedColour) return false;
        if (selectedVendor !== 'all' && !p.vendorName.toLowerCase().includes(selectedVendor.toLowerCase())) {
          return false;
        }

        if (selectedWeightBand === 'under-1' && p.netWeightG > 1.2) return false;
        if (selectedWeightBand === '1-to-2' && (p.netWeightG <= 1.2 || p.netWeightG > 2.0)) return false;
        if (selectedWeightBand === 'above-2' && p.netWeightG <= 2.0) return false;

        if (selectedPriceBand !== 'all') {
          const price = computeProductPrice(p).totalDisplay;
          if (selectedPriceBand === 'under-5k' && price > 5000) return false;
          if (selectedPriceBand === 'under-12k' && price > 12000) return false;
          if (selectedPriceBand === '12k-15k' && (price <= 12000 || price > 15000)) return false;
          if (selectedPriceBand === 'above-15k' && price <= 15000) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = computeProductPrice(a).totalDisplay;
        const priceB = computeProductPrice(b).totalDisplay;

        if (sortOption === 'price-low') return priceA - priceB;
        if (sortOption === 'price-high') return priceB - priceA;
        if (sortOption === 'weight-low') return a.netWeightG - b.netWeightG;
        if (sortOption === 'weight-high') return b.netWeightG - a.netWeightG;
        if (sortOption === 'karat') return a.karat === '18K' ? -1 : 1;
        if (sortOption === 'deals') return (b.isDealOfDay ? 1 : 0) - (a.isDealOfDay ? 1 : 0);
        if (sortOption === 'title-asc') return a.title.localeCompare(b.title);
        if (sortOption === 'title-desc') return b.title.localeCompare(a.title);
        return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
      });
  }, [
    baseProducts,
    selectedPurity,
    selectedColour,
    selectedVendor,
    selectedWeightBand,
    selectedPriceBand,
    sortOption,
    computeProductPrice,
  ]);

  const activeFiltersCount =
    (selectedPurity !== 'all' ? 1 : 0) +
    (selectedColour !== 'all' ? 1 : 0) +
    (selectedPriceBand !== 'all' ? 1 : 0) +
    (selectedWeightBand !== 'all' ? 1 : 0) +
    (selectedVendor !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSelectedPurity('all');
    setSelectedColour('all');
    setSelectedPriceBand('all');
    setSelectedWeightBand('all');
    setSelectedVendor('all');
    setSortOption('featured');
  };

  const renderFilterSections = (radioPrefix: string) => (
    <div className="space-y-6">
      {/* Purity / Metal Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
          Metal &amp; Purity
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { label: 'All Purities', val: 'all' },
            { label: '24K Gold (99.9%)', val: '24K' },
            { label: '22K Gold (91.6%)', val: '22K' },
            { label: '18K Gold (75.0%)', val: '18K' },
            { label: '14K Gold (58.5%)', val: '14K' },
            { label: '999 Fine Silver', val: 'silver-999' },
            { label: '925 Sterling Silver', val: 'silver-925' },
          ].map((k) => (
            <label
              key={k.val}
              className="flex items-center gap-2 cursor-pointer text-[var(--ink)]/80 hover:text-[var(--ink)]"
            >
              <input
                type="radio"
                name={`${radioPrefix}-purity`}
                checked={selectedPurity === k.val}
                onChange={() => setSelectedPurity(k.val)}
                className="accent-[var(--gold)]"
              />
              <span>{k.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Colour Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
          Finish / Colour
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { label: 'All Finishes', val: 'all' },
            { label: 'Yellow Gold', val: 'yellow' },
            { label: 'Rose Gold / Vermeil', val: 'rose' },
            { label: 'White Gold / Silver', val: 'white' },
          ].map((c) => (
            <label
              key={c.val}
              className="flex items-center gap-2 cursor-pointer text-[var(--ink)]/80 hover:text-[var(--ink)]"
            >
              <input
                type="radio"
                name={`${radioPrefix}-colour`}
                checked={selectedColour === c.val}
                onChange={() => setSelectedColour(c.val)}
                className="accent-[var(--gold)]"
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
          Price Range
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { label: 'All Prices', val: 'all' },
            { label: 'Under ₹5,000', val: 'under-5k' },
            { label: 'Under ₹12,000', val: 'under-12k' },
            { label: '₹12,000 – ₹15,000', val: '12k-15k' },
            { label: 'Above ₹15,000', val: 'above-15k' },
          ].map((p) => (
            <label
              key={p.val}
              className="flex items-center gap-2 cursor-pointer text-[var(--ink)]/80 hover:text-[var(--ink)]"
            >
              <input
                type="radio"
                name={`${radioPrefix}-price`}
                checked={selectedPriceBand === p.val}
                onChange={() => setSelectedPriceBand(p.val)}
                className="accent-[var(--gold)]"
              />
              <span>{p.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Weight Band Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
          Net Weight
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { label: 'All Weights', val: 'all' },
            { label: 'Featherweight (≤ 1.2g)', val: 'under-1' },
            { label: 'Medium (1.2g – 2.0g)', val: '1-to-2' },
            { label: 'Substantial (2.0g+)', val: 'above-2' },
          ].map((w) => (
            <label
              key={w.val}
              className="flex items-center gap-2 cursor-pointer text-[var(--ink)]/80 hover:text-[var(--ink)]"
            >
              <input
                type="radio"
                name={`${radioPrefix}-weight`}
                checked={selectedWeightBand === w.val}
                onChange={() => setSelectedWeightBand(w.val)}
                className="accent-[var(--gold)]"
              />
              <span>{w.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Vendor Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
          Verified Seller
        </label>
        <div className="space-y-1.5 text-xs">
          {[
            { label: 'All Vendors', val: 'all' },
            { label: 'Zaveri & Sons (Mumbai)', val: 'Zaveri' },
            { label: 'Heritage Gold (Pune)', val: 'Heritage' },
            { label: 'Malabar Atelier (BLR)', val: 'Malabar' },
          ].map((v) => (
            <label
              key={v.val}
              className="flex items-center gap-2 cursor-pointer text-[var(--ink)]/80 hover:text-[var(--ink)]"
            >
              <input
                type="radio"
                name={`${radioPrefix}-vendor`}
                checked={selectedVendor === v.val}
                onChange={() => setSelectedVendor(v.val)}
                className="accent-[var(--gold)]"
              />
              <span>{v.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumbs */}
      <nav className="text-xs text-[var(--ink)]/60 flex items-center gap-2">
        <Link href="/" className="hover:text-[var(--gold-deep)] transition">Home</Link>
        <span>/</span>
        <Link href="/c/all" className="hover:text-[var(--gold-deep)] transition">Collections</Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold">{categoryMeta.title}</span>
      </nav>

      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--gold)]">
            {categoryMeta.eyebrow}
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--ink)] mt-1">
            {categoryMeta.title}
          </h1>
          <p className="text-xs text-[var(--ink)]/60 mt-1.5 max-w-xl">
            {categoryMeta.desc} • Dynamic pricing updated at today&apos;s live bullion rate.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* Mobile Filter Toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="md:hidden flex items-center gap-2 px-3 py-2 bg-[var(--paper)] rounded-xl border border-[var(--line)] text-xs font-semibold"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>Filters ({activeFiltersCount})</span>
          </button>

          {/* 9 Sort Options */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-[var(--ink)]/40 hidden sm:block" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="text-xs bg-[var(--paper)] border border-[var(--line)] rounded-xl px-3 py-2 font-medium text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="weight-low">Weight: Lightest First</option>
              <option value="weight-high">Weight: Heaviest First</option>
              <option value="karat">Karat: 18K First</option>
              <option value="deals">Deals &amp; Specials</option>
              <option value="title-asc">Title: A to Z</option>
              <option value="title-desc">Title: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="md:hidden bg-white p-5 rounded-2xl border border-[var(--line)] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <span className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--gold)]" />
              Filter Designs
            </span>
            <div className="flex items-center gap-3">
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs text-[var(--gold-deep)] font-semibold"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-[var(--muted)]"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          {renderFilterSections('mobile')}
        </div>
      )}

      {/* Main Grid & Filters Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block md:col-span-3 bg-white p-6 rounded-2xl border border-[var(--line)] space-y-6 sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <span className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--gold)]" />
              Filter By
            </span>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-[var(--gold-deep)] hover:underline font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
          {renderFilterSections('desktop')}
        </aside>

        {/* Products Listing Area */}
        <main className="md:col-span-9 space-y-6">
          {/* Active Filter Chips Strip */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink)]/70">
              Showing {filteredProducts.length} certified design{filteredProducts.length === 1 ? '' : 's'}
            </span>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[var(--gold-deep)] hover:underline font-semibold"
              >
                Clear all filters ({activeFiltersCount})
              </button>
            )}
          </div>

          {/* Products Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-[var(--line)] p-8 space-y-4">
              <Sparkles className="w-8 h-8 text-[var(--gold)] mx-auto" />
              <h3 className="text-lg font-bold text-[var(--ink)]">No products match these filters</h3>
              <p className="text-xs text-[var(--ink)]/60 max-w-sm mx-auto">
                Try widening your price range or selecting all metal purities to view available pieces.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold rounded-lg hover:bg-[var(--gold-deep)] transition"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function CollectionPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-[var(--ink)]/60">
          Loading collection...
        </div>
      }
    >
      <CollectionView />
    </Suspense>
  );
}
