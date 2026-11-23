'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, RefreshCw, Scale, Award, Lock, HelpCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[var(--ink)] text-[var(--paper)] mt-20 border-t border-[var(--gold)]/20">
      {/* 4 Trust Pillars */}
      <div className="border-b border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-start gap-3.5">
            <Award className="w-6 h-6 text-[var(--gold)] flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">100% BIS Hallmarked</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Every piece is laser-inscribed with a unique 6-digit HUID code verifiable on the BIS Care App.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Lock className="w-6 h-6 text-[var(--gold)] flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">15-Min Live Price Lock</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Lock your cart rate for 15 minutes. Pure gold rates computed in real-time with zero hidden markups.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Scale className="w-6 h-6 text-[var(--gold)] flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">Weight Variance Guarantee</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                If the delivered gold weighs less than declared, the exact gold value difference is automatically refunded.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <RefreshCw className="w-6 h-6 text-[var(--gold)] flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">15-Day Free Returns</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                100% money-back guarantee with doorstep pickup and insured return transit.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
        {/* Brand Story */}
        <div className="col-span-2 space-y-3">
          <div className="font-serif text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] text-sm font-bold">
              G
            </span>
            GoldMart
          </div>
          <p className="text-[var(--paper)]/70 leading-relaxed max-w-sm">
            India's transparent gold jewellery marketplace connecting certified heritage artisans and retail buyers. Priced dynamically from official bullion rates.
          </p>
          <div className="pt-2 text-[11px] text-[var(--gold)] flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4" />
            BIS Registered & Hallmarked Ecosystem
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-white">Categories</h5>
          <ul className="space-y-1.5 text-[var(--paper)]/70">
            <li><Link href="/c/rings" className="hover:text-[var(--gold)] transition">Gold Rings</Link></li>
            <li><Link href="/c/earrings" className="hover:text-[var(--gold)] transition">Earrings & Studs</Link></li>
            <li><Link href="/c/pendants" className="hover:text-[var(--gold)] transition">Pendants</Link></li>
            <li><Link href="/c/mangalsutras" className="hover:text-[var(--gold)] transition">Mangalsutras</Link></li>
            <li><Link href="/c/bangles-bracelets" className="hover:text-[var(--gold)] transition">Bangles & Bracelets</Link></li>
            <li><Link href="/c/chains" className="hover:text-[var(--gold)] transition">Daily Wear Chains</Link></li>
          </ul>
        </div>

        {/* Portals & Features */}
        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-white">Platform Hub</h5>
          <ul className="space-y-1.5 text-[var(--paper)]/70">
            <li><Link href="/gold-rate" className="hover:text-[var(--gold)] transition font-medium text-white">Today's Gold Rate</Link></li>
            <li><Link href="/rooms" className="hover:text-[var(--gold)] transition">My Rooms (Moodboards)</Link></li>
            <li><Link href="/vendor" className="hover:text-[var(--gold)] transition">Vendor Registration</Link></li>
            <li><Link href="/super-admin" className="hover:text-[var(--gold)] transition">Super Admin</Link></li>
            <li><Link href="/cart" className="hover:text-[var(--gold)] transition">Cart & 15-Min Lock</Link></li>
          </ul>
        </div>

        {/* Legal & Statutory GST Disclaimer */}
        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold uppercase tracking-wider text-white">Statutory & GST</h5>
          <p className="text-[11px] text-[var(--paper)]/60 leading-relaxed">
            Statutory tax defaults in India: 3% GST on gold metal value, 5% GST on making charges. Please verify with your Chartered Accountant before commercial deployment.
          </p>
          <div className="pt-1">
            <span className="inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] text-[var(--paper)]/80 font-mono">
              Formula: P = (R_k × W) + M + G_g + G_m + A
            </span>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-white/10 py-6 text-center text-[11px] text-[var(--paper)]/50">
        © 2026 GoldMart Marketplace. All rights reserved. Built with Next.js, Supabase, Tailwind, & Razorpay.
      </div>
    </footer>
  );
}
