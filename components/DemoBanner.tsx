'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR } from '../lib/pricing';

export function DemoBanner() {
  const { goldRates, silverRates, rateUpdatedAt } = useMarketplace();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Live bullion notice"
      className="bg-[var(--ink)] text-[var(--paper)] text-[11px] font-medium h-8 px-4 flex items-center justify-between"
    >
      <div className="w-6" aria-hidden="true" />
      <div className="flex items-center gap-3 truncate">
        <span className="truncate">
          Suwarna Setu Live Rates · 22K{' '}
          <strong className="text-[var(--gold)] tabular-nums">{formatINR(goldRates['22K'])}/g</strong>
          {' · '}18K{' '}
          <strong className="text-[var(--gold)] tabular-nums">{formatINR(goldRates['18K'])}/g</strong>
          {' · '}Silver 999{' '}
          <strong className="text-[var(--rose-soft)] tabular-nums">{formatINR(silverRates['999'], true)}/g</strong>
          <span className="hidden md:inline text-white/50"> · Updated {rateUpdatedAt}</span>
        </span>
        <span className="hidden sm:inline text-white/30">|</span>
        <Link
          href="/gold-rate"
          className="hidden sm:inline whitespace-nowrap underline underline-offset-2 text-[var(--rose-soft)] hover:text-white transition-colors"
        >
          Rate Calculator
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="p-1 text-white/60 hover:text-white transition-colors shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
