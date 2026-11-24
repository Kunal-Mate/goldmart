'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, RefreshCw, Scale, Award, Lock } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[var(--ink)] text-[var(--paper)] mt-20 border-t border-[var(--line)]">
      {/* 4 Trust Pillars */}
      <div className="border-b border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-3.5">
            <Award className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">100% BIS Hallmarked</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Every piece carries a unique 6-digit HUID code verifiable on the BIS Care App.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Lock className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">15-Min Live Price Lock</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Freeze your bag rate for 15 minutes against intraday bullion spikes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <Scale className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">Weight Variance Guarantee</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Delivered gold lower than declared triggers an automatic rupee refund.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <RefreshCw className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-white">15-Day Insured Returns</h4>
              <p className="text-xs text-[var(--paper)]/70 mt-1 leading-relaxed">
                Doorstep pickup with tamper-proof sealed packaging and full refund.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-xs">
        <div className="col-span-2 space-y-3">
          <div className="font-serif text-2xl font-bold tracking-tight text-white">
            Suwarna <span className="text-[var(--gold)]">Setu</span>
          </div>
          <p className="text-[var(--paper)]/70 leading-relaxed max-w-sm">
            One Marketplace. Multiple Jewellery Businesses. One Trusted Experience. Connecting BIS-certified jewellers, B2C shoppers, and wholesale dealers at live bullion rates.
          </p>
          <div className="pt-1 text-xs text-[var(--gold)] flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>BIS Registered &amp; Hallmarked Ecosystem</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold text-white">Collections</h5>
          <ul className="space-y-2 text-[var(--paper)]/70">
            <li><Link href="/c/rings" className="hover:text-white transition-colors">Gold Rings</Link></li>
            <li><Link href="/c/earrings" className="hover:text-white transition-colors">Earrings &amp; Studs</Link></li>
            <li><Link href="/c/mangalsutras" className="hover:text-white transition-colors">Mangalsutras</Link></li>
            <li><Link href="/c/silver" className="hover:text-white transition-colors">Silver Jewellery</Link></li>
            <li><Link href="/c/coins" className="hover:text-white transition-colors">Coins &amp; Bars</Link></li>
            <li><Link href="/c/chains" className="hover:text-white transition-colors">Daily Wear Chains</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold text-white">Portals &amp; Account</h5>
          <ul className="space-y-2 text-[var(--paper)]/70">
            <li><Link href="/login" className="hover:text-white transition-colors text-white font-medium">Sign In / Register</Link></li>
            <li><Link href="/orders" className="hover:text-white transition-colors">My Orders &amp; Invoices</Link></li>
            <li><Link href="/gold-rate" className="hover:text-white transition-colors">Live Gold &amp; Silver Rates</Link></li>
            <li><Link href="/rooms" className="hover:text-white transition-colors">My Rooms</Link></li>
            <li><Link href="/vendor" className="hover:text-white transition-colors">Vendor Dashboard</Link></li>
            <li><Link href="/admin" className="hover:text-white transition-colors">Admin Command Center</Link></li>
            <li><Link href="/super-admin" className="hover:text-white transition-colors">Super Admin Rules</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h5 className="text-xs font-semibold text-white">Statutory &amp; GST</h5>
          <p className="text-[11px] text-[var(--paper)]/65 leading-relaxed">
            Default statutory tax in India: 3% GST on gold/silver bullion value and 5% GST on making charges, plus visible platform-configured hallmarking fees.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-[11px] text-[var(--paper)]/55">
        © 2026 Suwarna Setu Marketplace. All rights reserved.
      </div>
    </footer>
  );
}
