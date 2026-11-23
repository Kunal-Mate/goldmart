'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, ShieldCheck } from 'lucide-react';

export function DemoBanner() {
  return (
    <aside aria-label="Demo notice" className="bg-[var(--gold)] text-white text-xs font-medium py-1.5 px-4 text-center flex items-center justify-center gap-2 tracking-wide shadow-sm">
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>
        <strong>DEMO CATALOGUE:</strong> Sample records styled like Bentex gold designs. Prices calculated live from gold rates.
      </span>
      <span className="hidden md:inline-block opacity-80">|</span>
      <Link
        href="/super-admin"
        className="hidden md:inline-flex items-center underline hover:opacity-90 transition font-semibold"
      >
        Super Admin Portal (Price Rules & Rate Override)
      </Link>
    </aside>
  );
}
