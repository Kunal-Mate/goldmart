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
    <article
      className="group relative flex flex-col bg-white rounded-xl border border-[var(--line)] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowRoomDropdown(false);
      }}
    >
      {/* Media Container (4:5 Studio Aspect Ratio) */}
      <div className="relative aspect-[4/5] bg-[var(--blush)] overflow-hidden">
        <Link href={`/p/${product.slug}`} className="block w-full h-full">
          <img
            src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
            alt={product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>

        {/* Subtle Single Text Tag (Zero Pill Sandwich) */}
        {product.isDealOfDay && (
          <span className="absolute top-3 left-3 px-2 py-0.5 text-[10px] font-semibold tracking-wide bg-white/95 text-[var(--rose)] rounded">
            Special Rate
          </span>
        )}

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-colors z-10 ${
            isWishlisted
              ? 'bg-[var(--rose)] text-white'
              : 'bg-white/90 text-[var(--ink)] hover:text-[var(--rose)]'
          }`}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-label="Toggle wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Pin to Room Action */}
        <div className="absolute bottom-3 right-3 z-10">
          <button
            type="button"
            onClick={() => setShowRoomDropdown(!showRoomDropdown)}
            className="p-2 rounded-full bg-white/90 text-[var(--ink)] hover:text-[var(--gold-deep)] transition-colors shadow-xs"
            title="Pin to My Room"
            aria-label="Pin to Room"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          {showRoomDropdown && (
            <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-xl shadow-xl border border-[var(--line)] p-2 z-20 text-xs">
              <div className="text-[11px] font-semibold text-[var(--muted)] px-2 py-1">
                Pin to Room
              </div>
              {rooms.map((room) => {
                const alreadyInRoom = room.items.some((i) => i.productId === product.id);
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      if (!alreadyInRoom) {
                        addToRoom(room.id, product.id);
                      }
                      setShowRoomDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                      alreadyInRoom
                        ? 'bg-[var(--blush)] text-[var(--muted)] cursor-default'
                        : 'hover:bg-[var(--blush)] text-[var(--ink)]'
                    }`}
                  >
                    <span className="truncate">{room.name}</span>
                    {alreadyInRoom ? (
                      <Check className="w-3.5 h-3.5 text-[var(--ok)] shrink-0" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-[var(--rose)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Card Body — Clean Zero-Pill Metadata */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] text-[var(--muted)] truncate">
            {product.metalType === 'silver'
              ? `${product.silverPurity || '999'} Fine Silver · ${product.netWeightG}g · ${product.vendorCity}`
              : `${product.karat} ${product.colour} gold · ${product.netWeightG}g · ${product.vendorCity}`}
          </div>

          <Link href={`/p/${product.slug}`} className="block">
            <h3 className="text-sm font-semibold text-[var(--ink)] line-clamp-1 group-hover:text-[var(--rose)] transition-colors">
              {product.title}
            </h3>
          </Link>

          <div className="text-[11px] text-[var(--muted)] truncate">
            by {product.vendorName}
          </div>
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-[var(--line)] space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="text-base font-bold text-[var(--ink)] tabular-nums">
                {formatINR(priceBreakdown.totalDisplay)}
              </span>
              <span className="text-[11px] text-[var(--muted)] block">
                incl. GST &amp; {priceBreakdown.makingChargePercent}% making
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="text-xs font-semibold text-[var(--gold-deep)] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Breakup</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            className="w-full py-2.5 px-4 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>

      <PriceBreakdownModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productTitle={product.title}
        breakdown={priceBreakdown}
        metalType={product.metalType}
        silverPurity={product.silverPurity}
      />
    </article>
  );
}
