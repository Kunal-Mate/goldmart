'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { ProductCard } from '../../components/ProductCard';

export default function WishlistPage() {
  const { wishlist, products } = useMarketplace();

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            My Wishlist ({wishlistedProducts.length})
          </h1>
          <p className="text-xs text-[var(--ink)]/60 mt-1">
            Saved pieces with live price tracking at today&apos;s bullion rate.
          </p>
        </div>

        <Link
          href="/c/all"
          className="text-xs font-semibold text-[var(--gold-deep)] hover:underline flex items-center gap-1"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {wishlistedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlistedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-[var(--line)] p-8 space-y-4">
          <Heart className="w-8 h-8 text-[var(--rose)] mx-auto" />
          <h3 className="text-lg font-bold text-[var(--ink)]">Your Wishlist is Empty</h3>
          <p className="text-xs text-[var(--ink)]/60 max-w-sm mx-auto">
            Save designs you love by tapping the heart icon on any piece.
          </p>
          <Link
            href="/c/all"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--ink)] text-white text-xs font-semibold rounded-xl hover:bg-[var(--gold-deep)] transition"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
