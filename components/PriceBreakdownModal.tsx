'use client';

import React from 'react';
import { X, ShieldCheck, Info, Scale } from 'lucide-react';
import { PriceBreakdown, formatINR } from '../lib/pricing';

interface PriceBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  breakdown: PriceBreakdown;
}

export function PriceBreakdownModal({
  isOpen,
  onClose,
  productTitle,
  breakdown,
}: PriceBreakdownModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-[var(--line)]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--paper)]">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--gold)]">
              Transparent Pricing Formula
            </span>
            <h3 className="text-base font-serif font-bold text-[var(--ink)] line-clamp-1">
              {productTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 text-[var(--ink)]/60 hover:text-[var(--ink)] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breakdown Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Rate & Weight Header Banner */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] text-center text-xs">
            <div>
              <span className="text-[10px] uppercase text-[var(--ink)]/60 block">Purity</span>
              <strong className="text-[var(--gold-deep)] font-bold text-sm">{breakdown.karat} Gold</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-[var(--ink)]/60 block">Net Weight</span>
              <strong className="text-[var(--ink)] font-bold text-sm">{breakdown.netWeightGrams} g</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-[var(--ink)]/60 block">Today's Rate</span>
              <strong className="text-[var(--ink)] font-bold text-sm">{formatINR(breakdown.ratePerGram)}/g</strong>
            </div>
          </div>

          {/* Detailed Component Table */}
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">1. Gold Value</span>
                <span className="text-[10px] text-[var(--ink)]/60 block">
                  {formatINR(breakdown.ratePerGram)} × {breakdown.netWeightGrams}g
                </span>
              </div>
              <span className="font-semibold text-[var(--ink)]">{formatINR(breakdown.goldValue, true)}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">2. Making Charge ({breakdown.makingChargePercent}%)</span>
                <span className="text-[10px] text-[var(--ink)]/60 block">
                  Handcrafted artisan casting & finishing
                </span>
              </div>
              <span className="font-semibold text-[var(--ink)]">{formatINR(breakdown.makingCharge, true)}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">3. GST on Gold (3%)</span>
                <span className="text-[10px] text-[var(--ink)]/60 block">Statutory metal rate in India</span>
              </div>
              <span className="font-semibold text-[var(--ink)]">{formatINR(breakdown.gstOnGold, true)}</span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">4. GST on Making (5%)</span>
                <span className="text-[10px] text-[var(--ink)]/60 block">Statutory service tax on making</span>
              </div>
              <span className="font-semibold text-[var(--ink)]">{formatINR(breakdown.gstOnMaking, true)}</span>
            </div>

            {breakdown.extras.map((extra, idx) => (
              <div key={idx} className="flex items-center justify-between py-1.5 border-b border-[var(--line)]">
                <div>
                  <span className="font-semibold text-[var(--ink)]">5.{idx + 1} {extra.name}</span>
                  <span className="text-[10px] text-[var(--ink)]/60 block">Mandatory hallmarking compliance</span>
                </div>
                <span className="font-semibold text-[var(--ink)]">{formatINR(extra.amount, true)}</span>
              </div>
            ))}
          </div>

          {/* Statutory Final Total */}
          <div className="p-4 rounded-xl bg-[var(--gold)]/10 border border-[var(--gold)]/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase font-bold text-[var(--gold-deep)] block">
                Total Statutory Price
              </span>
              <span className="text-[10px] text-[var(--ink)]/70">
                Inclusive of all taxes & BIS Hallmarking
              </span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold font-serif text-[var(--ink)]">
                {formatINR(breakdown.totalStatutory, true)}
              </div>
              <div className="text-[10px] text-[var(--gold-deep)] font-medium">
                Rounded to {formatINR(breakdown.totalDisplay)} for checkout
              </div>
            </div>
          </div>

          {/* Weight Variance Guarantee Note */}
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--paper)] text-[11px] text-[var(--ink)]/80 border border-[var(--line)]">
            <Scale className="w-4 h-4 text-[var(--gold)] flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Weight Variance Promise:</strong> If the actual piece delivered weighs even 0.01g less than declared, the exact gold value difference is automatically refunded to your original payment method.
            </p>
          </div>

          {/* Alternative 18% CA Comparison Mode */}
          {breakdown.alternative18GstTotal && (
            <div className="p-3 rounded-lg bg-black/5 text-[10px] text-[var(--ink)]/70 space-y-1">
              <div className="flex items-center gap-1 font-semibold text-[var(--ink)]">
                <Info className="w-3.5 h-3.5 text-[var(--ink)]/50" />
                <span>Note on 18% Tax Comparison:</span>
              </div>
              <p>
                If 18% GST were applied to gold + making, this total would be {formatINR(breakdown.alternative18GstTotal, true)}. Statutory Indian gold jewellery GST is 3% on gold and 5% on making.
              </p>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-[var(--line)] bg-[var(--paper)] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[var(--ink)] text-white hover:bg-[var(--gold-deep)] transition"
          >
            Close Breakdown
          </button>
        </div>
      </div>
    </div>
  );
}
