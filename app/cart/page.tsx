'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Scale,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { formatINR } from '../../lib/pricing';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    isHydrated,
    removeFromCart,
    updateCartQty,
    clearCart,
    cartTotal,
    refreshPriceLock,
    priceRules,
    showToast,
  } = useMarketplace();

  // Timer countdown for the shortest locked item
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(15 * 60);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  useEffect(() => {
    if (cart.length === 0) return;

    const updateTimer = () => {
      const now = Date.now();
      const shortestRemaining = Math.min(
        ...cart.map((item) => Math.max(0, Math.floor((item.lockedUntil - now) / 1000)))
      );
      setTimeLeftSeconds(shortestRemaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [cart]);

  const extrasTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + item.lockedBreakdown.extras.reduce((eSum, ex) => eSum + ex.amount, 0) * item.qty,
        0
      ),
    [cart]
  );

  const minutes = Math.floor(timeLeftSeconds / 60);
  const seconds = timeLeftSeconds % 60;
  const isExpired = timeLeftSeconds <= 0 && cart.length > 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = couponCode.trim().toUpperCase();
    if (normalized === 'GOLD2026' || normalized === 'DEMO500' || normalized === 'SUWARNA500') {
      setCouponApplied(true);
      showToast('Special ₹500 Making Charge Discount Applied!');
    } else {
      showToast('Invalid coupon. Try DEMO500');
    }
  };

  const discountAmount = couponApplied ? 500 : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-xs text-[var(--muted)]">
        Loading your shopping bag...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[var(--paper)] border border-[var(--line)] flex items-center justify-center mx-auto text-[var(--gold)]">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-xs sm:text-sm text-[var(--ink)]/60 max-w-sm mx-auto">
          Explore our certified gold, 925 silver, and minted bullion designs priced live to the gram.
        </p>
        <div className="pt-2">
          <Link
            href="/c/all"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition"
          >
            <span>Explore Designs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 15-Minute Live Price Lock Status Header */}
      <div
        className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition shadow-xs ${
          isExpired
            ? 'bg-[var(--bad)]/10 border-[var(--bad)]/30 text-[var(--bad)]'
            : 'bg-white border-[var(--gold)]/40 text-[var(--ink)]'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              isExpired ? 'bg-[var(--bad)] text-white' : 'bg-[var(--gold)]/10 text-[var(--gold-deep)]'
            }`}
          >
            {isExpired ? <AlertTriangle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider block">
              {isExpired ? 'Live Bullion Price Lock Expired' : '15-Minute Bullion Price Lock Active'}
            </span>
            <p className="text-xs text-[var(--ink)]/70">
              {isExpired
                ? 'Bullion rates have moved. Please refresh the price lock to recalculate with latest rates.'
                : 'Your bag prices are frozen at the current live rate to protect you against intraday bullion spikes.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-center">
          {!isExpired ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--paper)] border border-[var(--line)] font-mono text-sm font-bold text-[var(--gold-deep)] tabular-nums">
              <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
              <span className="text-[10px] font-sans text-[var(--ink)]/50 uppercase font-semibold">rem</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => refreshPriceLock()}
            className="px-3.5 py-1.5 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Renew Lock</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--line)] text-xs">
            <span className="font-semibold text-[var(--ink)]">
              {cart.length} Certified Piece{cart.length > 1 ? 's' : ''} in Bag
            </span>
            <button
              type="button"
              onClick={clearCart}
              className="text-[var(--ink)]/60 hover:text-[var(--bad)] transition text-xs font-medium"
            >
              Clear Bag
            </button>
          </div>

          {cart.map((item) => {
            const isSilver = item.product.metalType === 'silver';
            const purityLabel = isSilver
              ? `${item.product.silverPurity || '999'} Silver`
              : item.product.karat;
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover border border-[var(--line)] bg-[var(--paper)] shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[var(--paper)] text-[var(--gold-deep)] border border-[var(--line)]">
                      {purityLabel} · {item.product.netWeightG}g
                    </span>
                    <Link href={`/p/${item.product.slug}`} className="block hover:text-[var(--rose)] transition-colors">
                      <h3 className="text-sm font-bold text-[var(--ink)] line-clamp-1">
                        {item.product.title}
                      </h3>
                    </Link>
                    <div className="text-xs text-[var(--ink)]/60">
                      Size: <strong>{item.variantSize}</strong> · HUID: <span className="font-mono">{item.product.huid}</span>
                    </div>
                    <div className="text-[11px] text-[var(--gold-deep)] font-medium tabular-nums">
                      Locked at {formatINR(item.lockedRatePerGram, isSilver)}/g
                    </div>
                  </div>
                </div>

                {/* Price & Qty Controls */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--line)]">
                  <div className="flex items-center border border-[var(--line)] rounded-lg overflow-hidden bg-[var(--paper)] text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.qty - 1)}
                      className="px-2.5 py-1 hover:bg-black/5 transition"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 bg-white text-[var(--ink)] tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, item.qty + 1)}
                      className="px-2.5 py-1 hover:bg-black/5 transition"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-bold font-serif text-[var(--ink)] tabular-nums">
                      {formatINR(item.lockedBreakdown.totalStatutory * item.qty)}
                    </div>
                    <div className="text-[10px] text-[var(--ink)]/50 tabular-nums">
                      {formatINR(item.lockedBreakdown.totalDisplay)} each
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-[var(--ink)]/40 hover:text-[var(--bad)] transition"
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Weight Variance Guarantee Explainer */}
          <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] flex items-start gap-3 text-xs text-[var(--ink)]/80">
            <Scale className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[var(--ink)]">Weight Variance Refund Guarantee</h4>
              <p className="mt-0.5 leading-relaxed text-[11px] text-[var(--ink)]/70">
                Jewellery weights are estimated at standard average. When packed, your piece is weighed on certified scales. If it weighs even 0.01g less than declared, the exact value difference is automatically refunded to your original payment method.
              </p>
            </div>
          </div>
        </div>

        {/* Order Summary & Checkout (4 Cols) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[var(--line)] shadow-xs space-y-6">
          <h3 className="font-serif text-lg font-bold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
            Order Price Summary
          </h3>

          {/* Coupon Code Form */}
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input
              type="text"
              placeholder="Coupon (try DEMO500)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)] uppercase font-semibold focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold rounded-xl hover:bg-[var(--gold-deep)] transition"
            >
              Apply
            </button>
          </form>

          {couponApplied && (
            <div className="flex items-center justify-between text-xs text-[var(--ok)] bg-[var(--ok)]/10 px-3 py-1.5 rounded-lg font-medium">
              <span>Coupon Applied</span>
              <span className="tabular-nums">-₹500.00</span>
            </div>
          )}

          {/* Itemized Snapshot */}
          <div className="space-y-2.5 text-xs text-[var(--ink)]/80">
            <div className="flex justify-between">
              <span>Total Metal Value</span>
              <span className="font-semibold text-[var(--ink)] tabular-nums">
                {formatINR(cart.reduce((sum, i) => sum + i.lockedBreakdown.goldValue * i.qty, 0), true)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Total Making Charges</span>
              <span className="font-semibold text-[var(--ink)] tabular-nums">
                {formatINR(cart.reduce((sum, i) => sum + i.lockedBreakdown.makingCharge * i.qty, 0), true)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>GST on Metal ({priceRules.gstGoldPercent}%)</span>
              <span className="font-semibold text-[var(--ink)] tabular-nums">
                {formatINR(cart.reduce((sum, i) => sum + i.lockedBreakdown.gstOnGold * i.qty, 0), true)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>GST on Making ({priceRules.gstMakingPercent}%)</span>
              <span className="font-semibold text-[var(--ink)] tabular-nums">
                {formatINR(cart.reduce((sum, i) => sum + i.lockedBreakdown.gstOnMaking * i.qty, 0), true)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Platform Fees &amp; BIS HUID</span>
              <span className="font-semibold text-[var(--ink)] tabular-nums">
                {formatINR(extrasTotal, true)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Insured Doorstep Shipping</span>
              <span className="font-semibold text-[var(--ok)]">FREE</span>
            </div>

            {couponApplied && (
              <div className="flex justify-between text-[var(--ok)]">
                <span>Special Promo Discount</span>
                <span className="font-semibold tabular-nums">-₹500.00</span>
              </div>
            )}
          </div>

          {/* Grand Total */}
          <div className="pt-4 border-t border-[var(--line)] flex items-baseline justify-between">
            <div>
              <span className="text-xs font-bold text-[var(--ink)] block uppercase">
                Grand Total
              </span>
              <span className="text-[10px] text-[var(--ink)]/50">
                Inclusive of all taxes &amp; insurance
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold font-serif text-[var(--gold-deep)] tabular-nums">
                {formatINR(finalTotal)}
              </span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            type="button"
            onClick={() => router.push('/checkout')}
            disabled={isExpired}
            className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md ${
              isExpired
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[var(--ink)] text-white hover:bg-[var(--gold-deep)]'
            }`}
          >
            <span>Proceed to 3-Step Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Trust Guarantees */}
          <div className="pt-2 flex items-center justify-center gap-4 text-[10px] text-[var(--ink)]/60 border-t border-[var(--line)]">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--ok)]" />
              100% Hallmarked
            </span>
            <span className="flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-[var(--gold)]" />
              Weight Refund
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
