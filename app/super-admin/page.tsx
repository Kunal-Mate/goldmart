'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  TrendingUp,
  Settings,
  Scale,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  Lock,
  RotateCcw,
  Users,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { Karat, formatINR } from '../../lib/pricing';

export default function SuperAdminPage() {
  const {
    goldRates,
    updateGoldRate,
    rateOverrideLog,
    priceRules,
    updatePriceRules,
    showToast,
  } = useMarketplace();

  // Override rate form state
  const [overrideKarat, setOverrideKarat] = useState<Karat>('18K');
  const [overrideRate, setOverrideRate] = useState<number>(goldRates['18K']);
  const [overrideReason, setOverrideReason] = useState('Afternoon bullion spot fix adjustment');

  // Price rules local edit state
  const [makingPct, setMakingPct] = useState<number>(priceRules.makingChargePercent);
  const [gstGold, setGstGold] = useState<number>(priceRules.gstGoldPercent);
  const [gstMaking, setGstMaking] = useState<number>(priceRules.gstMakingPercent);
  const [alt18Mode, setAlt18Mode] = useState<boolean>(priceRules.isAlternative18Gst);

  const handleApplyOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideRate || overrideRate <= 0) return;
    if (!overrideReason.trim()) {
      showToast('Mandatory audit reason required for rate override');
      return;
    }
    updateGoldRate(overrideKarat, overrideRate, overrideReason.trim());
  };

  const handleSavePriceRules = (e: React.FormEvent) => {
    e.preventDefault();
    updatePriceRules({
      makingChargePercent: makingPct,
      gstGoldPercent: gstGold,
      gstMakingPercent: gstMaking,
      isAlternative18Gst: alt18Mode,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Super Admin Banner */}
      <div className="bg-[var(--ink)] text-white rounded-3xl p-8 sm:p-10 border border-[var(--gold)]/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bad)]/20 text-[var(--bad)] text-xs font-bold border border-[var(--bad)]/30">
            <ShieldAlert className="w-4 h-4" />
            <span>Super Admin Restricted Access • Role: super_admin</span>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            Platform Price Rules & Bullion Control
          </h1>
          <p className="text-xs text-[var(--paper)]/70 max-w-xl leading-relaxed">
            Configure live bullion rate feeds, manual overrides with mandatory audit reasons, statutory GST parameters, and platform vendor commission rates.
          </p>
        </div>

        <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-xs space-y-1">
          <span className="text-[10px] uppercase text-[var(--paper)]/50 font-semibold block">Audit Integrity</span>
          <span className="text-white font-bold block">Immutable Audit Log Active</span>
          <span className="text-[10px] text-[var(--ok)]">All mutations logged with user ID & timestamp</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* SECTION 1: Manual Gold Rate Override (6 Cols) */}
        <section className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--line)] pb-4">
            <TrendingUp className="w-5 h-5 text-[var(--gold)]" />
            <div>
              <h2 className="font-serif text-lg font-bold text-[var(--ink)]">
                Live Gold Rate Manual Override
              </h2>
              <span className="text-[11px] text-[var(--ink)]/60">
                Override the feed rate in emergencies. A reason is logged for regulatory compliance.
              </span>
            </div>
          </div>

          <form onSubmit={handleApplyOverride} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Select Karat</label>
                <select
                  value={overrideKarat}
                  onChange={(e) => {
                    const k = e.target.value as Karat;
                    setOverrideKarat(k);
                    setOverrideRate(goldRates[k]);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-semibold text-[var(--ink)]"
                >
                  <option value="18K">18K (Current: {formatINR(goldRates['18K'])})</option>
                  <option value="24K">24K (Current: {formatINR(goldRates['24K'])})</option>
                  <option value="22K">22K (Current: {formatINR(goldRates['22K'])})</option>
                  <option value="14K">14K (Current: {formatINR(goldRates['14K'])})</option>
                  <option value="9K">9K (Current: {formatINR(goldRates['9K'])})</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">New Rate Per Gram (₹)</label>
                <input
                  type="number"
                  step="1"
                  value={overrideRate}
                  onChange={(e) => setOverrideRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm text-[var(--ink)]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)] flex items-center justify-between">
                <span>Mandatory Reason for Override</span>
                <span className="text-[10px] text-[var(--bad)] font-bold">* Required for Audit Log</span>
              </label>
              <textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="e.g. Bullion market afternoon fix adjustment / Feed API transient mismatch"
                rows={2}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
                required
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[var(--gold-deep)] text-white text-xs font-bold hover:opacity-90 transition shadow-sm"
              >
                Apply Override & Write to Audit Log
              </button>
            </div>
          </form>

          {/* Rate Override History Table */}
          <div className="space-y-2 pt-4 border-t border-[var(--line)]">
            <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-[var(--gold)]" />
              Recent Override Log
            </span>

            {rateOverrideLog.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                {rateOverrideLog.map((log, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[var(--ink)]">{log.karat} Gold</span>
                      <span className="font-mono text-[var(--gold-deep)] font-semibold">
                        {formatINR(log.oldRate)} → {formatINR(log.newRate)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--ink)]/70 italic">
                      "{log.reason}"
                    </div>
                    <span className="text-[10px] text-[var(--ink)]/40 block">
                      {new Date(log.timestamp).toLocaleTimeString()} IST • Actor: super_admin
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--ink)]/50 italic p-3 bg-[var(--paper)] rounded-xl">
                No manual overrides logged today. Operating on live bullion feed.
              </p>
            )}
          </div>
        </section>

        {/* SECTION 2: Dynamic Pricing Rules & Statutory Tax Configuration (6 Cols) */}
        <section className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-[var(--line)] pb-4">
            <Settings className="w-5 h-5 text-[var(--gold)]" />
            <div>
              <h2 className="font-serif text-lg font-bold text-[var(--ink)]">
                Pricing Rules & Statutory Tax Engine
              </h2>
              <span className="text-[11px] text-[var(--ink)]/60">
                Formula: P = (R_k × W) + M + G_g + G_m + A
              </span>
            </div>
          </div>

          <form onSubmit={handleSavePriceRules} className="space-y-4 text-xs">
            {/* Making Charge Default */}
            <div className="space-y-1.5">
              <div className="flex justify-between font-semibold text-[var(--ink)]">
                <span>Default Making Charge Percentage</span>
                <span className="text-[var(--gold-deep)] font-bold">{makingPct}% of gold value</span>
              </div>
              <input
                type="number"
                step="0.5"
                min="5"
                max="30"
                value={makingPct}
                onChange={(e) => setMakingPct(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm text-[var(--ink)]"
              />
              <span className="text-[10px] text-[var(--ink)]/50 block">
                Standard benchmark: 13.0% (as used in Giva comparison)
              </span>
            </div>

            {/* GST on Gold */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Statutory GST on Gold (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={gstGold}
                  onChange={(e) => setGstGold(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm text-[var(--ink)]"
                />
                <span className="text-[10px] text-[var(--ink)]/50 block">Default 3.0%</span>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Statutory GST on Making (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={gstMaking}
                  onChange={(e) => setGstMaking(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm text-[var(--ink)]"
                />
                <span className="text-[10px] text-[var(--ink)]/50 block">Default 5.0%</span>
              </div>
            </div>

            {/* 18% Alternative Mode Toggle */}
            <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alt18Mode}
                  onChange={(e) => setAlt18Mode(e.target.checked)}
                  className="mt-1 accent-[var(--gold)]"
                />
                <div>
                  <span className="font-bold text-[var(--ink)] block">
                    Alternative 18% Mode (User Notes Audit Comparison)
                  </span>
                  <span className="text-[11px] text-[var(--ink)]/65 leading-relaxed block mt-0.5">
                    Your notes mentioned 18%. Statutory Indian GST on gold is 3% on metal and 5% on making. Enabling this displays the 18% calculation variant alongside statutory totals.
                  </span>
                </div>
              </label>
            </div>

            {/* Visible Extras List */}
            <div className="space-y-1.5 pt-2">
              <label className="font-bold text-[var(--ink)] uppercase tracking-wider block">
                Admin Configured Extra Lines (Shown to Customer)
              </label>
              <div className="space-y-1.5 text-xs text-[var(--ink)]">
                <div className="flex justify-between p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                  <span>BIS Hallmark & HUID Inscription</span>
                  <strong className="text-[var(--ink)]">₹45.00 (Mandatory)</strong>
                </div>
                <div className="flex justify-between p-2.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                  <span>Transit Insurance & Tamper Box</span>
                  <strong className="text-[var(--ok)]">FREE (Absorbed)</strong>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-bold hover:bg-[var(--gold-deep)] transition shadow-sm"
              >
                Save & Update Platform Price Rules
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
