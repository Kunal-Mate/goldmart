'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Info, Plus, Check, LayoutGrid } from 'lucide-react';
import { CatalogProduct } from '../lib/data/mock-catalog';
import { useMarketplace } from '../lib/context/marketplace-context';
import { formatINR } from '../lib/pricing';
import { PriceBreakdownModal } from './PriceBreakdownModal';

export function ProductCard({ product }: { product: CatalogProduct }) {
  const {
    computeProductPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    rooms,
    addToRoom,
  } = useMarketplace();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const priceBreakdown = computeProductPrice(product);
  const isWishlisted = isInWishlist(product.id);

  return (
    <div
      className="group relative flex flex-col bg-white rounded-2xl border border-[var(--line)] overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-[var(--gold)]/40"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowRoomDropdown(false);
      }}
    >
      {/* Media Container (4:5 Aspect Ratio) */}
      <div className="relative aspect-[4/5] bg-[var(--paper)] overflow-hidden">
        <Link href={`/p/${product.slug}`} className="block w-full h-full">
          <img
            src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/95 text-[var(--gold-deep)] border border-[var(--gold)]/30 shadow-xs">
            {product.karat} • {product.netWeightG}g
          </span>
          {product.isDealOfDay && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[var(--rose)] text-white shadow-xs">
              Deal of Day
            </span>
          )}
          {product.isDemo && (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[var(--ink)]/80 text-white backdrop-blur-xs">
              DEMO
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all shadow-xs z-10 ${
            isWishlisted
              ? 'bg-[var(--rose)] text-white'
              : 'bg-white/80 text-[var(--ink)] hover:bg-white hover:text-[var(--rose)]'
          }`}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-label="Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Room Add Button */}
        <div className="absolute bottom-2.5 right-2.5 z-10">
          <button
            onClick={() => setShowRoomDropdown(!showRoomDropdown)}
            className="p-2 rounded-full bg-white/90 backdrop-blur-md text-[var(--ink)] hover:text-[var(--gold-deep)] hover:bg-white transition shadow-sm"
            title="Add to a Room (Moodboard)"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          {/* Room Selection Dropdown */}
          {showRoomDropdown && (
            <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-xl shadow-2xl border border-[var(--line)] p-2 z-20 text-xs animate-in fade-in duration-150">
              <div className="text-[10px] uppercase font-bold text-[var(--ink)]/50 px-2 py-1">
                Add to Room
              </div>
              {rooms.map((room) => {
                const alreadyInRoom = room.items.some((i) => i.productId === product.id);
                return (
                  <button
                    key={room.id}
                    onClick={() => {
                      if (!alreadyInRoom) {
                        addToRoom(room.id, product.id);
                      }
                      setShowRoomDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between text-xs transition ${
                      alreadyInRoom
                        ? 'bg-[var(--paper)] text-[var(--ink)]/50 cursor-default'
                        : 'hover:bg-[var(--paper)] text-[var(--ink)]'
                    }`}
                  >
                    <span className="truncate">{room.name}</span>
                    {alreadyInRoom ? (
                      <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-[var(--gold)]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-[11px] text-[var(--ink)]/60">
            <span className="capitalize">{product.categoryName}</span>
            <span className="capitalize">{product.colour} Gold</span>
          </div>

          <Link href={`/p/${product.slug}`} className="block mt-1">
            <h3 className="text-sm font-semibold text-[var(--ink)] line-clamp-1 group-hover:text-[var(--gold-deep)] transition">
              {product.title}
            </h3>
          </Link>
        </div>

        {/* Price & Breakup Section */}
        <div className="pt-2 border-t border-[var(--line)]/60">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-base font-bold font-serif text-[var(--ink)]">
                {formatINR(priceBreakdown.totalDisplay)}
              </span>
              <span className="text-[10px] text-[var(--ink)]/50 block">
                incl. 3% GST + 13% Making
              </span>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="text-[11px] font-semibold text-[var(--gold-deep)] hover:underline flex items-center gap-0.5"
            >
              <Info className="w-3 h-3" />
              <span>Breakup</span>
            </button>
          </div>

          {/* Quick Action Button */}
          <button
            onClick={() => addToCart(product)}
            className="w-full mt-3 py-2 px-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center justify-center gap-1.5 shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart (Lock Price)</span>
          </button>
        </div>
      </div>

      {/* Breakup Modal */}
      <PriceBreakdownModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productTitle={product.title}
        breakdown={priceBreakdown}
      />
    </div>
  );
}
