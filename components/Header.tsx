'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Store,
  Shield,
  ChevronDown,
} from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR } from '../lib/pricing';
import { DemoBanner } from './DemoBanner';

export function Header() {
  const {
    currentUser,
    logout,
    cartCount,
    wishlist,
    products,
    computeProductPrice,
  } = useMarketplace();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchResults = searchQuery.trim()
    ? products
        .filter(
          (p) =>
            p.status !== 'paused' &&
            (p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.vendorCity.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .slice(0, 6)
    : [];

  const getDashboardHref = () => {
    if (!currentUser) return '/login';
    if (currentUser.role === 'super_admin') return '/super-admin';
    if (currentUser.role === 'admin' || currentUser.role === 'finance_admin') return '/admin';
    if (currentUser.role === 'vendor' || currentUser.role === 'vendor_staff') return '/vendor';
    return '/orders';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[var(--line)]">
      <DemoBanner />

      {/* Main 3-Zone Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-6">
          {/* Mobile menu toggle + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 text-[var(--ink)] hover:text-[var(--rose)] transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link
              href="/"
              className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0"
            >
              Suwarna <span className="text-[var(--gold-deep)]">Setu</span>
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[var(--muted)]"
          >
            <Link
              href="/c/all"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              Shop All
            </Link>
            <Link
              href="/c/silver"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              Silver
            </Link>
            <Link
              href="/c/coins"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              Coins &amp; Bars
            </Link>
            <Link
              href="/gold-rate"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              Live Rates
            </Link>
            <Link
              href="/orders"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              My Orders
            </Link>
            <Link
              href="/rooms"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[var(--rose)]"
            >
              My Rooms
            </Link>
          </nav>

          {/* Zone 3: Search, Account/Login, Wishlist, Bag */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-[var(--ink)] hover:text-[var(--rose)] transition-colors rounded-lg hover:bg-[var(--blush)]"
              aria-label="Search Jewellery"
              title="Search Jewellery & Sellers"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/wishlist"
              className="relative p-2 text-[var(--ink)] hover:text-[var(--rose)] transition-colors rounded-lg hover:bg-[var(--blush)]"
              aria-label="Wishlist"
              title="Saved Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-[var(--rose)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative p-2 text-[var(--ink)] hover:text-[var(--gold-deep)] transition-colors rounded-lg hover:bg-[var(--blush)]"
              aria-label="Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-[var(--ink)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>

            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] hover:border-[var(--rose)] text-xs font-semibold text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4 text-[var(--rose)]" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {currentUser.fullName?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" />
                </button>

                {accountMenuOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl shadow-xl border border-[var(--line)] p-2 z-50"
                    onMouseLeave={() => setAccountMenuOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-[var(--line)] mb-1">
                      <div className="text-xs font-bold text-[var(--ink)] truncate">
                        {currentUser.fullName}
                      </div>
                      <div className="text-[11px] text-[var(--muted)] capitalize">
                        {currentUser.role.replace('_', ' ')} · {currentUser.email}
                      </div>
                    </div>

                    <Link
                      href={getDashboardHref()}
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[var(--gold-deep)]" />
                      <span>My Active Workspace</span>
                    </Link>

                    <Link
                      href="/vendor"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <Store className="w-4 h-4 text-[var(--rose)]" />
                      <span>Vendor Dashboard</span>
                    </Link>

                    <Link
                      href="/admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[var(--ink)]" />
                      <span>Admin Panel</span>
                    </Link>

                    <Link
                      href="/super-admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <Shield className="w-4 h-4 text-[var(--bad)]" />
                      <span>Super Admin Rules</span>
                    </Link>

                    <Link
                      href="/login"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <User className="w-4 h-4 text-[var(--muted)]" />
                      <span>Switch Account / Role</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--bad)] hover:bg-red-50 rounded-lg transition-colors mt-1 border-t border-[var(--line)] pt-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="pb-4 pt-1 border-t border-[var(--line)] relative">
            <div className="relative max-w-2xl mx-auto">
              <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                placeholder="Search 18K rings, rose gold studs, mangalsutras, or Mumbai / Pune sellers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:bg-white focus:outline-none focus:border-[var(--rose)] transition"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                aria-label="Close search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="max-w-2xl mx-auto mt-2 bg-white rounded-xl shadow-xl border border-[var(--line)] p-2">
                {searchResults.map((item) => {
                  const breakdown = computeProductPrice(item);
                  return (
                    <Link
                      key={item.id}
                      href={`/p/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between p-2.5 hover:bg-[var(--blush)] rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-[var(--line)] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[var(--ink)] truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[var(--muted)] truncate">
                            {item.karat} · {item.netWeightG}g · {item.vendorName} ({item.vendorCity})
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[var(--ink)] tabular-nums shrink-0 ml-3">
                        {formatINR(breakdown.totalDisplay)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--line)] bg-white px-4 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link href="/c/all" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">Shop All</Link>
            <Link href="/c/silver" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">Silver Jewellery</Link>
            <Link href="/c/coins" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">Coins &amp; Bars</Link>
            <Link href="/gold-rate" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">Live Rates</Link>
            <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">My Orders</Link>
            <Link href="/rooms" onClick={() => setMobileMenuOpen(false)} className="p-2.5 hover:bg-[var(--blush)] rounded-lg">My Rooms</Link>
          </div>
          <div className="pt-3 border-t border-[var(--line)] grid grid-cols-2 gap-2">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="py-2.5 text-center text-xs bg-[var(--ink)] text-white rounded-lg font-semibold">
              {currentUser ? 'Account & Roles' : 'Sign In / Register'}
            </Link>
            <Link href="/vendor" onClick={() => setMobileMenuOpen(false)} className="py-2.5 text-center text-xs bg-[var(--blush)] text-[var(--ink)] rounded-lg font-semibold">
              Vendor Portal
            </Link>
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="py-2.5 text-center text-xs border border-[var(--line)] rounded-lg font-semibold">
              Admin Panel
            </Link>
            <Link href="/super-admin" onClick={() => setMobileMenuOpen(false)} className="py-2.5 text-center text-xs border border-[var(--line)] rounded-lg font-semibold">
              Super Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
