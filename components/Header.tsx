'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Heart,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  LayoutGrid,
  Shield,
  Menu,
  X,
  Store,
  ChevronDown,
} from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR } from '../lib/pricing';
import { DemoBanner } from './DemoBanner';

export function Header() {
  const { goldRates, cartCount, wishlist, products } = useMarketplace();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchResults = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-md border-b border-[var(--line)]">
      <DemoBanner />

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[var(--ink)] hover:text-[var(--gold)]"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-9 h-9 rounded-full bg-[var(--gold)] flex items-center justify-center text-white font-serif font-bold text-xl shadow-sm group-hover:scale-105 transition-transform">
              G
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-[var(--ink)]">
                Gold<span className="text-[var(--gold)]">Mart</span>
              </span>
              <span className="hidden sm:block text-[9px] uppercase tracking-widest text-[var(--ink)]/60 font-medium">
                Live Gold Marketplace
              </span>
            </div>
          </Link>

          {/* Live Gold Rate Chip in Header */}
          <Link
            href="/gold-rate"
            className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white border border-[var(--line)] text-xs text-[var(--ink)] hover:border-[var(--gold)] transition shadow-xs"
            title="View today's live benchmark gold rates and price charts"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--ok)] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--ok)]"></span>
            </span>
            <span className="font-medium">18K Today:</span>
            <strong className="text-[var(--gold-deep)] font-semibold">
              {formatINR(goldRates['18K'])}/g
            </strong>
            <span className="text-[var(--ink)]/40">|</span>
            <span className="text-[var(--ink)]/70">24K: {formatINR(goldRates['24K'])}/g</span>
            <TrendingUp className="w-3.5 h-3.5 text-[var(--gold)]" />
          </Link>

          {/* Search bar with instant autocomplete */}
          <div className="relative flex-1 max-w-md hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Search rings, 18K chains, lightweight mangalsutras..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                className="w-full pl-9 pr-4 py-2 text-xs md:text-sm rounded-full border border-[var(--line)] bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30 focus:border-[var(--gold)] transition placeholder:text-[var(--ink)]/40"
              />
              <Search className="w-4 h-4 text-[var(--ink)]/40 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Instant suggestions */}
            {showSearchDropdown && searchResults.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-[var(--line)] p-2 z-50 animate-in fade-in duration-150"
                onMouseLeave={() => setShowSearchDropdown(false)}
              >
                <div className="text-[10px] uppercase font-semibold text-[var(--ink)]/40 px-3 py-1">
                  Matching Gold Designs
                </div>
                {searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={`/p/${item.slug}`}
                    onClick={() => setShowSearchDropdown(false)}
                    className="flex items-center justify-between p-2 hover:bg-[var(--paper)] rounded-lg transition"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-9 h-9 rounded object-cover border border-[var(--line)]"
                      />
                      <div>
                        <div className="text-xs font-semibold text-[var(--ink)] line-clamp-1">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[var(--ink)]/60">
                          {item.karat} • {item.netWeightG}g • {item.categoryName}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[var(--gold-deep)]">
                      {formatINR(goldRates[item.karat] * item.netWeightG * 1.13 * 1.08)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions (Wishlist, My Rooms, Cart, Portals) */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* My Rooms Link */}
            <Link
              href="/rooms"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:text-[var(--gold-deep)] hover:bg-white rounded-lg transition"
              title="Personal jewellery moodboards"
            >
              <LayoutGrid className="w-4 h-4 text-[var(--gold)]" />
              <span className="hidden sm:inline">My Rooms</span>
            </Link>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 text-[var(--ink)] hover:text-[var(--rose)] transition rounded-lg hover:bg-white"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--rose)] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart with 15-min lock indicator */}
            <Link
              href="/cart"
              className="relative p-2 text-[var(--ink)] hover:text-[var(--gold)] transition rounded-lg hover:bg-white flex items-center gap-1"
              title="Shopping Cart with 15-min live price lock"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--gold)] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Portal Switcher Dropdown */}
            <div className="relative group ml-1">
              <button
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[var(--line)] rounded-lg text-[var(--ink)] hover:border-[var(--gold)] transition shadow-xs"
                title="Switch Roles & Portals"
                aria-label="Switch Portals"
              >
                <Store className="w-3.5 h-3.5 text-[var(--gold)]" />
                <span className="hidden md:inline">Portals</span>
                <ChevronDown className="w-3 h-3 text-[var(--ink)]/50" />
              </button>

              <div className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-xl border border-[var(--line)] p-2 hidden group-hover:block z-50">
                <div className="text-[10px] uppercase font-semibold text-[var(--ink)]/40 px-2 py-1">
                  Access Role Portals
                </div>
                <Link
                  href="/admin"
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)] rounded-lg transition"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[var(--gold)]" />
                  <span>Admin Dashboard</span>
                </Link>
                <Link
                  href="/vendor"
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)] rounded-lg transition"
                >
                  <Store className="w-3.5 h-3.5 text-[var(--gold)]" />
                  <span>Vendor Portal (Seller)</span>
                </Link>
                <Link
                  href="/super-admin"
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)] rounded-lg transition"
                >
                  <Shield className="w-3.5 h-3.5 text-[var(--bad)]" />
                  <span>Super Admin (Rules & Audit)</span>
                </Link>
                <Link
                  href="/gold-rate"
                  className="flex items-center gap-2 px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--paper)] rounded-lg transition"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-[var(--ok)]" />
                  <span>Live Gold Rate Hub</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Mega Navigation Strip */}
        <nav className="hidden md:flex items-center justify-between py-2.5 border-t border-[var(--line)]/60 text-xs font-medium text-[var(--ink)]/80">
          <div className="flex items-center gap-6">
            <Link href="/c/all" className="hover:text-[var(--gold-deep)] transition flex items-center gap-1 font-semibold text-[var(--ink)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
              All Jewellery
            </Link>
            <Link href="/c/rings" className="hover:text-[var(--gold-deep)] transition">Rings</Link>
            <Link href="/c/earrings" className="hover:text-[var(--gold-deep)] transition">Earrings</Link>
            <Link href="/c/pendants" className="hover:text-[var(--gold-deep)] transition">Pendants</Link>
            <Link href="/c/mangalsutras" className="hover:text-[var(--gold-deep)] transition">Mangalsutras</Link>
            <Link href="/c/bangles-bracelets" className="hover:text-[var(--gold-deep)] transition">Bangles</Link>
            <Link href="/c/chains" className="hover:text-[var(--gold-deep)] transition">Chains</Link>
            <Link href="/c/nose-pins" className="hover:text-[var(--gold-deep)] transition">Nose Pins</Link>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/c/deal-of-the-day" className="text-[var(--rose)] hover:opacity-85 transition">
              ★ Deal of the Day
            </Link>
            <Link href="/c/wedding-edit" className="text-[var(--gold-deep)] hover:opacity-85 transition">
              Wedding Edit
            </Link>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[var(--line)] bg-white px-4 py-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-xs">
            <span className="font-semibold text-[var(--gold-deep)]">18K: {formatINR(goldRates['18K'])}/g</span>
            <span className="text-[var(--ink)]/60">24K: {formatINR(goldRates['24K'])}/g</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link href="/c/all" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">All Jewellery</Link>
            <Link href="/c/rings" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">Rings</Link>
            <Link href="/c/earrings" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">Earrings</Link>
            <Link href="/c/pendants" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">Pendants</Link>
            <Link href="/c/mangalsutras" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">Mangalsutras</Link>
            <Link href="/c/bangles-bracelets" onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-[var(--paper)] rounded">Bangles</Link>
            <Link href="/rooms" onClick={() => setMobileMenuOpen(false)} className="p-2 font-semibold text-[var(--gold-deep)] hover:bg-[var(--paper)] rounded">My Rooms</Link>
            <Link href="/gold-rate" onClick={() => setMobileMenuOpen(false)} className="p-2 font-semibold text-[var(--ok)] hover:bg-[var(--paper)] rounded">Gold Rate Hub</Link>
          </div>
          <div className="pt-2 border-t border-[var(--line)] flex gap-2">
            <Link href="/vendor" onClick={() => setMobileMenuOpen(false)} className="flex-1 py-2 text-center text-xs bg-[var(--paper)] rounded-lg font-medium">Vendor Portal</Link>
            <Link href="/super-admin" onClick={() => setMobileMenuOpen(false)} className="flex-1 py-2 text-center text-xs bg-[var(--ink)] text-white rounded-lg font-medium">Super Admin</Link>
          </div>
        </div>
      )}
    </header>
  );
}
