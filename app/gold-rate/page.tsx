'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShieldCheck,
  Calculator,
  ArrowRight,
  Info,
  Sparkles,
  HelpCircle,
  Clock,
  Scale,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { Karat, KARAT_FINENESS, formatINR, calculateJewelleryPrice } from '../../lib/pricing';

export default function GoldRatePage() {
  const { goldRates } = useMarketplace();

  // Interactive Calculator State
  const [calcKarat, setCalcKarat] = useState<Karat>('18K');
  const [calcWeight, setCalcWeight] = useState<number>(1.0);
  const [calcMakingPct, setCalcMakingPct] = useState<number>(13);

  const calcBreakdown = calculateJewelleryPrice(
    goldRates[calcKarat],
    calcWeight,
    calcKarat,
    { makingChargePercent: calcMakingPct, gstGoldPercent: 3, gstMakingPercent: 5 },
    [{ id: 'hallmark', name: 'BIS Hallmark & HUID', amount: 45 }]
  );

  const standardWeights = [1, 8, 10, 100]; // 8g = 1 Pavan / Sovereign

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[var(--line)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-ping" />
            <span>Live Bullion Market Feed Active</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[var(--ink)]">
            Gold Rate Today in India
          </h1>

          <p className="text-xs sm:text-sm text-[var(--ink)]/70 max-w-xl leading-relaxed">
            Transparent per-gram rates benchmarked against live bullion prices. All jewellery on GoldMart updates in real-time to match these exact numbers.
          </p>

          <div className="flex items-center gap-2 text-xs text-[var(--ink)]/50 pt-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Updated: 23 Nov 2026, 12:45 PM IST (Refreshed via Vercel Cron)</span>
          </div>
        </div>

        {/* 18K Primary Highlight Card */}
        <div className="p-6 rounded-2xl bg-[var(--paper)] border border-[var(--gold)]/40 shadow-sm text-center min-w-[240px]">
          <span className="text-[10px] uppercase font-bold text-[var(--gold)] tracking-wider block">
            Most Popular Jewellery Purity
          </span>
          <div className="text-4xl font-bold font-serif text-[var(--gold-deep)] mt-1">
            {formatINR(goldRates['18K'])}
          </div>
          <span className="text-xs font-semibold text-[var(--ink)] block mt-0.5">
            18 Karat (750 Fineness) / gram
          </span>
          <div className="mt-4 pt-3 border-t border-[var(--line)]">
            <Link
              href="/c/all"
              className="text-xs font-bold text-[var(--ink)] hover:text-[var(--gold-deep)] transition flex items-center justify-center gap-1"
            >
              <span>Shop 18K Designs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 5-Karat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { karat: '24K' as Karat, purity: '99.9% Fineness', desc: 'Bullion standard, coins & gold bars' },
          { karat: '22K' as Karat, purity: '91.6% Fineness', desc: 'Traditional heavy Indian bridal sets' },
          { karat: '18K' as Karat, purity: '75.0% Fineness', desc: 'Optimal strength for everyday diamond & stone jewellery' },
          { karat: '14K' as Karat, purity: '58.5% Fineness', desc: 'Durable, lightweight daily & western jewellery' },
          { karat: '9K'  as Karat, purity: '37.5% Fineness', desc: 'Accessible luxury & fashion gold pieces' },
        ].map((item) => (
          <div
            key={item.karat}
            className={`p-5 rounded-2xl border transition bg-white ${
              item.karat === '18K'
                ? 'border-[var(--gold)] ring-2 ring-[var(--gold)]/20 shadow-sm'
                : 'border-[var(--line)] hover:border-[var(--gold)]/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold font-serif text-[var(--ink)]">{item.karat}</span>
              <span className="text-[10px] font-semibold text-[var(--gold-deep)] bg-[var(--paper)] px-2 py-0.5 rounded-full border border-[var(--line)]">
                {item.purity}
              </span>
            </div>

            <div className="text-2xl font-bold font-serif text-[var(--ink)] mt-3">
              {formatINR(goldRates[item.karat])}
            </div>
            <span className="text-[10px] text-[var(--ink)]/50 block">per gram</span>

            <p className="text-[11px] text-[var(--ink)]/65 mt-2.5 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Standard Weights Table */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--ink)]">
              Weight-Wise Pure Metal Value Table
            </h2>
            <p className="text-xs text-[var(--ink)]/60">
              Raw gold value without making charges or taxes.
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--gold-deep)] bg-[var(--paper)] px-3 py-1 rounded-full border border-[var(--line)]">
            Rates in INR (₹)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[var(--paper)] text-[var(--ink)] uppercase font-semibold text-[10px] border-b border-[var(--line)]">
              <tr>
                <th className="p-3.5">Weight (Grams)</th>
                <th className="p-3.5">24K (99.9%)</th>
                <th className="p-3.5">22K (91.6%)</th>
                <th className="p-3.5 text-[var(--gold-deep)] font-bold">18K (75.0%)</th>
                <th className="p-3.5">14K (58.5%)</th>
                <th className="p-3.5">9K (37.5%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {standardWeights.map((w) => (
                <tr key={w} className="hover:bg-[var(--paper)]/50 transition font-medium">
                  <td className="p-3.5 font-bold text-[var(--ink)]">
                    {w} gram{w > 1 ? 's' : ''} {w === 8 ? '(1 Pavan / Sovereign)' : ''}
                  </td>
                  <td className="p-3.5">{formatINR(goldRates['24K'] * w)}</td>
                  <td className="p-3.5">{formatINR(goldRates['22K'] * w)}</td>
                  <td className="p-3.5 text-[var(--gold-deep)] font-bold">
                    {formatINR(goldRates['18K'] * w)}
                  </td>
                  <td className="p-3.5">{formatINR(goldRates['14K'] * w)}</td>
                  <td className="p-3.5">{formatINR(goldRates['9K'] * w)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Live Price Calculator */}
      <section className="bg-gradient-to-r from-[var(--paper)] via-white to-[var(--paper)] rounded-3xl p-6 sm:p-10 border border-[var(--gold)]/30 shadow-sm space-y-6">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-[var(--gold)]" />
          <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
            Live Jewellery Price Calculator
          </h2>
        </div>
        <p className="text-xs text-[var(--ink)]/70 max-w-xl">
          Enter any karat and weight to test the transparent marketplace pricing formula:
          <code className="ml-1 px-1.5 py-0.5 rounded bg-black/5 font-mono text-[11px]">
            Price = (Rate × Weight) + Making + GST_gold + GST_making + Hallmark
          </code>
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Inputs */}
          <div className="lg:col-span-6 space-y-4 bg-white p-6 rounded-2xl border border-[var(--line)]">
            {/* Karat selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
                Select Karat
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['18K', '14K', '22K'] as Karat[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => setCalcKarat(k)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                      calcKarat === k
                        ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold-deep)]'
                        : 'border-[var(--line)] hover:border-[var(--gold)]/40 text-[var(--ink)]'
                    }`}
                  >
                    {k} ({formatINR(goldRates[k])}/g)
                  </button>
                ))}
              </div>
            </div>

            {/* Weight input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
                Net Gold Weight (Grams)
              </label>
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="100"
                value={calcWeight}
                onChange={(e) => setCalcWeight(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] text-sm font-semibold text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]/30"
              />
              <span className="text-[10px] text-[var(--ink)]/50 block">
                Typical lightweight rings & pendants: 0.8g to 1.5g
              </span>
            </div>

            {/* Making charge slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-[var(--ink)]">
                <span>Making Charge Percentage</span>
                <span className="text-[var(--gold-deep)]">{calcMakingPct}%</span>
              </div>
              <input
                type="range"
                min="8"
                max="25"
                value={calcMakingPct}
                onChange={(e) => setCalcMakingPct(parseInt(e.target.value))}
                className="w-full accent-[var(--gold)]"
              />
              <span className="text-[10px] text-[var(--ink)]/50 block">
                Platform standard default: 13%
              </span>
            </div>
          </div>

          {/* Calculator Output */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[var(--gold)]/40 shadow-sm space-y-4">
            <span className="text-[10px] uppercase font-bold text-[var(--gold)] tracking-wider block">
              Calculated Price Breakup
            </span>

            <div className="space-y-2 text-xs border-b border-[var(--line)] pb-4">
              <div className="flex justify-between py-1">
                <span className="text-[var(--ink)]/70">
                  Gold Value ({calcWeight}g × {formatINR(calcBreakdown.ratePerGram)}/g)
                </span>
                <strong className="text-[var(--ink)]">{formatINR(calcBreakdown.goldValue, true)}</strong>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[var(--ink)]/70">
                  Making Charge ({calcBreakdown.makingChargePercent}%)
                </span>
                <strong className="text-[var(--ink)]">{formatINR(calcBreakdown.makingCharge, true)}</strong>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[var(--ink)]/70">GST on Gold (3%)</span>
                <strong className="text-[var(--ink)]">{formatINR(calcBreakdown.gstOnGold, true)}</strong>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[var(--ink)]/70">GST on Making (5%)</span>
                <strong className="text-[var(--ink)]">{formatINR(calcBreakdown.gstOnMaking, true)}</strong>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-[var(--ink)]/70">BIS Hallmarking Fee</span>
                <strong className="text-[var(--ink)]">₹45.00</strong>
              </div>
            </div>

            {/* Total */}
            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-xs uppercase font-bold text-[var(--gold-deep)] block">
                  Total Customer Price
                </span>
                <span className="text-[10px] text-[var(--ink)]/60">
                  Statutory total including all taxes
                </span>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold font-serif text-[var(--ink)]">
                  {formatINR(calcBreakdown.totalStatutory, true)}
                </div>
                <div className="text-[10px] text-[var(--gold-deep)] font-medium">
                  Checkout display: {formatINR(calcBreakdown.totalDisplay)}
                </div>
              </div>
            </div>

            <Link
              href="/c/all"
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center justify-center gap-2"
            >
              <span>Explore Matching Pieces</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Statutory GST & Legal Education */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] space-y-4">
        <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
          Indian Gold Jewellery Tax & BIS Hallmark Guide
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[var(--ink)]/75 leading-relaxed">
          <div className="space-y-1.5 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <h4 className="font-bold text-[var(--ink)] text-sm">1. Statutory GST in India</h4>
            <p>
              In India, GST on gold jewellery is separated into two components: <strong>3% GST on the precious metal value</strong> and <strong>5% GST on the making charges</strong>. Any flat 18% applied indiscriminately to gold is non-standard.
            </p>
          </div>

          <div className="space-y-1.5 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <h4 className="font-bold text-[var(--ink)] text-sm">2. BIS Hallmark & 6-Digit HUID</h4>
            <p>
              Under Government of India regulations, every hallmarked gold article must bear 3 marks: the BIS logo, the purity fineness mark (e.g. 750 for 18K), and a unique 6-digit alphanumeric HUID laser inscribed.
            </p>
          </div>

          <div className="space-y-1.5 p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)]">
            <h4 className="font-bold text-[var(--ink)] text-sm">3. Weight Variance Safeguard</h4>
            <p>
              Gold pieces have slight manufacturing variations. GoldMart ensures that if your actual piece delivered weighs even 0.01g less than declared, the gold value difference is automatically credited back.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
