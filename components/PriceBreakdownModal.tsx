'use client';

import React from 'react';
import { X, Info, Scale } from 'lucide-react';
import { PriceBreakdown, formatINR } from '../lib/pricing';

interface PriceBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  productTitle: string;
  breakdown: PriceBreakdown;
  metalType?: 'gold' | 'silver';
  silverPurity?: '999' | '925';
}

export function PriceBreakdownModal({
  isOpen,
  onClose,
  productTitle,
  breakdown,
  metalType = 'gold',
  silverPurity,
}: PriceBreakdownModalProps) {
  if (!isOpen) return null;

  const isSilver = metalType === 'silver';
  const purityLabel = isSilver ? `${silverPurity || '999'} Silver` : `${breakdown.karat} Gold`;
  const metalLabel = isSilver ? 'Silver' : 'Gold';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-[var(--line)]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--blush)]">
          <div className="min-w-0 pr-3">
            <span className="text-[11px] font-semibold text-[var(--rose)] block">
              Live Transparent Price Breakup
            </span>
            <h3 className="text-lg font-serif font-bold text-[var(--ink)] truncate">
              {productTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close breakdown"
            className="p-2 rounded-full hover:bg-black/5 text-[var(--muted)] hover:text-[var(--ink)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Breakdown Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] text-center text-xs">
            <div>
              <span className="text-[11px] text-[var(--muted)] block">Purity</span>
              <strong className="text-[var(--gold-deep)] font-bold text-sm">{purityLabel}</strong>
            </div>
            <div>
              <span className="text-[11px] text-[var(--muted)] block">Net Weight</span>
              <strong className="text-[var(--ink)] font-bold text-sm tabular-nums">{breakdown.netWeightGrams} g</strong>
            </div>
            <div>
              <span className="text-[11px] text-[var(--muted)] block">Live Rate</span>
              <strong className="text-[var(--ink)] font-bold text-sm tabular-nums">{formatINR(breakdown.ratePerGram, isSilver)}/g</strong>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">1. {metalLabel} Metal Value</span>
                <span className="text-[11px] text-[var(--muted)] block tabular-nums">
                  {formatINR(breakdown.ratePerGram, isSilver)} × {breakdown.netWeightGrams}g
                </span>
              </div>
              <span className="font-semibold text-[var(--ink)] tabular-nums">{formatINR(breakdown.goldValue, true)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">2. Making Charge ({breakdown.makingChargePercent}%)</span>
                <span className="text-[11px] text-[var(--muted)] block">
                  Artisan casting, setting &amp; polish
                </span>
              </div>
              <span className="font-semibold text-[var(--ink)] tabular-nums">{formatINR(breakdown.makingCharge, true)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">3. GST on {metalLabel}</span>
                <span className="text-[11px] text-[var(--muted)] block">Statutory bullion rate</span>
              </div>
              <span className="font-semibold text-[var(--ink)] tabular-nums">{formatINR(breakdown.gstOnGold, true)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-[var(--line)]">
              <div>
                <span className="font-semibold text-[var(--ink)]">4. GST on Making</span>
                <span className="text-[11px] text-[var(--muted)] block">Statutory craftsmanship tax</span>
              </div>
              <span className="font-semibold text-[var(--ink)] tabular-nums">{formatINR(breakdown.gstOnMaking, true)}</span>
            </div>

            {breakdown.extras.map((extra, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b border-[var(--line)]">
                <div>
                  <span className="font-semibold text-[var(--ink)]">5.{idx + 1} {extra.name}</span>
                  <span className="text-[11px] text-[var(--muted)] block">Platform pricing parameter</span>
                </div>
                <span className="font-semibold text-[var(--ink)] tabular-nums">{formatINR(extra.amount, true)}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[var(--rose-soft)] border border-[var(--rose)]/20 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--ink)] block">
                Total Statutory Price
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Inclusive of all taxes &amp; hallmarking
              </span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-[var(--ink)] tabular-nums">
                {formatINR(breakdown.totalStatutory, true)}
              </div>
              <div className="text-[11px] text-[var(--rose)] font-semibold tabular-nums">
                Checkout total: {formatINR(breakdown.totalDisplay)}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--paper)] text-[11px] text-[var(--muted)] border border-[var(--line)]">
            <Scale className="w-4 h-4 text-[var(--gold-deep)] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-[var(--ink)]">Weight Variance Promise:</strong> If the delivered piece weighs less than declared, the exact value difference is automatically refunded.
            </p>
          </div>

          {breakdown.alternative18GstTotal && (
            <div className="p-3 rounded-xl bg-[var(--blush)] text-[11px] text-[var(--muted)] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <Info className="w-3.5 h-3.5" />
                <span>18% Tax Comparison Note</span>
              </div>
              <p className="tabular-nums">
                Under an alternative 18% combined tax simulation, this total would be {formatINR(breakdown.alternative18GstTotal, true)}.
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--line)] bg-[var(--paper)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[var(--ink)] text-white hover:bg-[var(--rose)] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
