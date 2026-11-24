'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Scale,
  Lock,
  RotateCcw,
  Truck,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Info,
  MapPin,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import { useMarketplace } from '../../../lib/context/marketplace-context';
import { formatINR } from '../../../lib/pricing';
import { ProductCard } from '../../../components/ProductCard';

function ProductDetailView({ slug }: { slug: string }) {
  const router = useRouter();

  const {
    getProductBySlug,
    computeProductPrice,
    addToCart,
    toggleWishlist,
    isInWishlist,
    rooms,
    addToRoom,
    products,
    goldRates,
    silverRates,
    submitInquiry,
    currentUser,
    showToast,
  } = useMarketplace();

  const product = getProductBySlug(slug);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0]?.size || 'Standard');
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [breakupOpen, setBreakupOpen] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');

  // Seller Quote RFQ modal
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteQty, setQuoteQty] = useState(1);
  const [quoteWeight, setQuoteWeight] = useState(product?.netWeightG || 1);
  const [quoteBudget, setQuoteBudget] = useState(15000);
  const [quotePhone, setQuotePhone] = useState(currentUser?.phone || '+91 98765 43210');
  const [quoteNotes, setQuoteNotes] = useState('');

  const breakdown = useMemo(
    () => (product ? computeProductPrice(product) : null),
    [product, computeProductPrice]
  );

  const similarProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id && p.status !== 'paused')
      .slice(0, 4);
  }, [products, product]);

  if (!product || !breakdown) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
          Piece Not Found
        </h1>
        <p className="text-xs text-[var(--muted)]">
          The jewellery item you requested could not be found in the current catalogue.
        </p>
        <Link
          href="/c/all"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors"
        >
          Explore Live Catalogue
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const isSilver = product.metalType === 'silver';
  const activePurityLabel = isSilver
    ? `${product.silverPurity || '999'} Silver`
    : `${product.karat} ${product.colour} gold`;
  const activeSpotRate = isSilver
    ? silverRates[product.silverPurity || '999']
    : goldRates[product.karat];

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    setPincodeStatus(`Insured delivery available within 3–4 business days to ${pincode}.`);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, 1);
    router.push('/cart');
  };

  const handleAddProductToRoom = () => {
    if (!selectedRoomId) {
      showToast('Please select a Room first');
      return;
    }
    addToRoom(selectedRoomId, product.id);
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    submitInquiry({
      buyerName: currentUser?.fullName || 'Storefront Buyer',
      buyerPhone: quotePhone,
      buyerCity: currentUser?.city || 'Mumbai',
      productId: product.id,
      productTitle: product.title,
      vendorId: product.vendorId || 'v-01',
      vendorName: product.vendorName,
      karat: product.karat,
      desiredWeightG: quoteWeight,
      quantity: quoteQty,
      budgetINR: quoteBudget,
      notes: quoteNotes || `Custom quote inquiry for ${product.title}`,
    });
    setShowQuoteModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pb-24">
      {/* Breadcrumb */}
      <nav className="text-xs text-[var(--muted)] flex items-center gap-2">
        <Link href="/" className="hover:text-[var(--ink)] transition-colors">Home</Link>
        <span>/</span>
        <Link href={`/c/${product.categorySlug}`} className="hover:text-[var(--ink)] transition-colors capitalize">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold truncate">{product.title}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Sticky Studio Gallery (7 Cols) */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="relative aspect-[4/5] rounded-2xl bg-[var(--blush)] border border-[var(--line)] overflow-hidden">
            <img
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-4 right-4 p-2.5 rounded-full transition-colors shadow-xs z-10 ${
                isWishlisted
                  ? 'bg-[var(--rose)] text-white'
                  : 'bg-white/90 text-[var(--ink)] hover:text-[var(--rose)]'
              }`}
              title="Save to Wishlist"
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIdx(idx)}
                className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors shrink-0 ${
                  selectedImageIdx === idx
                    ? 'border-[var(--rose)]'
                    : 'border-[var(--line)] hover:border-[var(--gold)]'
                }`}
              >
                <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </button>
            ))}

            <div className="w-36 h-20 rounded-xl bg-[var(--blush)] border border-[var(--line)] p-3 flex flex-col justify-center text-[11px] text-[var(--ink)] shrink-0">
              <span className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--ok)]" />
                BIS Hallmarked
              </span>
              <span className="text-[10px] text-[var(--muted)] font-mono mt-1">{product.huid}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2.5 border-b border-[var(--line)] pb-5">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span className="capitalize">
                {product.categoryName} · {activePurityLabel} · {product.netWeightG}g
              </span>
              <span className="font-mono text-[11px]">{product.huid}</span>
            </div>

            <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
              {product.title}
            </h1>

            <p className="text-xs text-[var(--muted)] leading-relaxed">
              {product.description}
            </p>

            {/* IndiaMART-style Verified Seller Provenance + Direct Quote Button */}
            <div className="pt-2 flex items-center justify-between gap-2 text-xs">
              <div className="text-[var(--muted)]">
                Sold by <strong className="text-[var(--ink)]">{product.vendorName}</strong> ({product.vendorCity})
              </div>
              <button
                type="button"
                onClick={() => setShowQuoteModal(true)}
                className="text-xs font-semibold text-[var(--rose)] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Request Custom Quote</span>
              </button>
            </div>
          </div>

          {/* Dynamic Live Price Block */}
          <div className="bg-white rounded-2xl border border-[var(--line)] p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[var(--rose)] block">
                  Today&apos;s Live Price
                </span>
                <div className="text-3xl font-bold text-[var(--ink)] tabular-nums mt-0.5">
                  {formatINR(breakdown.totalDisplay)}
                </div>
                <span className="text-[11px] text-[var(--muted)] block">
                  Incl. statutory GST &amp; {breakdown.makingChargePercent}% making
                </span>
              </div>

              <div className="text-right text-xs">
                <span className="text-[var(--muted)] block">
                  {isSilver ? `${product.silverPurity || '999'} Silver` : product.karat} Rate
                </span>
                <strong className="text-[var(--ok)] font-semibold tabular-nums">
                  {formatINR(activeSpotRate, isSilver)}/g
                </strong>
              </div>
            </div>

            {/* Accordion Price Breakup (Dynamic Extra Parameters) */}
            <div className="border border-[var(--line)] rounded-xl overflow-hidden bg-[var(--paper)]">
              <button
                type="button"
                onClick={() => setBreakupOpen(!breakupOpen)}
                className="w-full p-3.5 flex items-center justify-between text-xs font-semibold text-[var(--ink)] hover:bg-[var(--blush)] transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[var(--gold-deep)]" />
                  Transparent Price Breakup
                </span>
                {breakupOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {breakupOpen && (
                <div className="p-3.5 pt-2 space-y-2 text-xs border-t border-[var(--line)]">
                  <div className="flex justify-between py-1 border-b border-[var(--line)]/60">
                    <span className="text-[var(--muted)] tabular-nums">
                      1. {isSilver ? 'Silver Value' : 'Gold Value'} ({product.netWeightG}g @ {formatINR(breakdown.ratePerGram, isSilver)}/g)
                    </span>
                    <strong className="text-[var(--ink)] tabular-nums">{formatINR(breakdown.goldValue, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/60">
                    <span className="text-[var(--muted)]">
                      2. Making Charges ({breakdown.makingChargePercent}%)
                    </span>
                    <strong className="text-[var(--ink)] tabular-nums">{formatINR(breakdown.makingCharge, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/60">
                    <span className="text-[var(--muted)]">3. GST on {isSilver ? 'Silver' : 'Gold'}</span>
                    <strong className="text-[var(--ink)] tabular-nums">{formatINR(breakdown.gstOnGold, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/60">
                    <span className="text-[var(--muted)]">4. GST on Making</span>
                    <strong className="text-[var(--ink)] tabular-nums">{formatINR(breakdown.gstOnMaking, true)}</strong>
                  </div>

                  {breakdown.extras.map((extra, idx) => (
                    <div key={idx} className="flex justify-between py-1 border-b border-[var(--line)]/60">
                      <span className="text-[var(--muted)]">5.{idx + 1} {extra.name}</span>
                      <strong className="text-[var(--ink)] tabular-nums">{formatINR(extra.amount, true)}</strong>
                    </div>
                  ))}

                  <div className="flex justify-between pt-1.5 font-bold text-[var(--ink)]">
                    <span>Statutory Total</span>
                    <span className="text-[var(--rose)] tabular-nums">{formatINR(breakdown.totalStatutory, true)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--blush)] text-[11px] text-[var(--muted)]">
              <Scale className="w-4 h-4 text-[var(--gold-deep)] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[var(--ink)]">Weight Guarantee:</strong> Declared {product.netWeightG}g. Any verified shortfall is refunded automatically.
              </p>
            </div>
          </div>

          {/* Size / Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--ink)] block">
                Select Size / Option
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v.size)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      selectedVariant === v.size
                        ? 'border-[var(--rose)] bg-[var(--rose-soft)] text-[var(--ink)]'
                        : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--gold)]'
                    }`}
                  >
                    {v.size} ({v.stock} left)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery PIN Check */}
          <div className="space-y-2 bg-white p-4 rounded-xl border border-[var(--line)]">
            <label className="text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--rose)]" />
              Check Insured Delivery
            </label>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit PIN (e.g. 400001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-[var(--line)] bg-[var(--paper)] focus:outline-none focus:border-[var(--rose)]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold rounded-lg hover:bg-[var(--rose)] transition-colors"
              >
                Check
              </button>
            </form>
            {pincodeStatus && (
              <p className="text-[11px] text-[var(--ok)] font-medium">{pincodeStatus}</p>
            )}
          </div>

          {/* Primary Actions */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => addToCart(product, selectedVariant, 1)}
                className="py-3.5 px-4 rounded-xl bg-white border border-[var(--ink)] text-[var(--ink)] text-xs font-semibold hover:bg-[var(--blush)] transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="py-3.5 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center justify-center gap-2"
              >
                <span>Buy Now (Lock Price)</span>
              </button>
            </div>

            <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-[var(--line)]">
              <LayoutGrid className="w-4 h-4 text-[var(--gold-deep)] shrink-0 ml-1" />
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="flex-1 text-xs bg-transparent border-0 focus:ring-0 text-[var(--ink)] font-medium"
              >
                <option value="">Pin to a Jewellery Room...</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddProductToRoom}
                className="px-3.5 py-1.5 bg-[var(--blush)] text-[var(--ink)] border border-[var(--line)] text-xs font-semibold rounded-lg hover:border-[var(--rose)] transition-colors"
              >
                Pin
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--line)] text-xs text-[var(--muted)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--ok)] shrink-0" />
              <span>100% BIS Hallmarked</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--gold-deep)] shrink-0" />
              <span>15-Min Price Lock</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--ink)] shrink-0" />
              <span>Insured Doorstep Transit</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[var(--rose)] shrink-0" />
              <span>15-Day Free Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-[var(--line)]">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
              Similar Designs
            </h2>
            <Link
              href={`/c/${product.categorySlug}`}
              className="text-xs font-semibold text-[var(--rose)] hover:underline"
            >
              View all in {product.categoryName}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Custom Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[var(--line)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--blush)]">
              <div>
                <span className="text-[11px] font-semibold text-[var(--rose)] block">
                  {product.vendorName} · {product.vendorCity}
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                  Request Custom Quote
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="p-1.5 rounded-full hover:bg-black/5 text-[var(--muted)]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSendQuote} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Weight (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={quoteWeight}
                    onChange={(e) => setQuoteWeight(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quoteQty}
                    onChange={(e) => setQuoteQty(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Budget (₹)</label>
                  <input
                    type="number"
                    value={quoteBudget}
                    onChange={(e) => setQuoteBudget(parseInt(e.target.value, 10) || 10000)}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Your Phone</label>
                <input
                  type="tel"
                  value={quotePhone}
                  onChange={(e) => setQuotePhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Notes for Seller</label>
                <textarea
                  rows={2}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="Engraving, custom karat, or bridal set request..."
                  className="w-full px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--paper)]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="px-4 py-2 rounded-lg border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                >
                  Submit RFQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductDetailPageInner() {
  const params = useParams();
  const slug = (params?.slug as string) || '';
  return <ProductDetailView key={slug} slug={slug} />;
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-[var(--muted)]">
          Loading piece details...
        </div>
      }
    >
      <ProductDetailPageInner />
    </Suspense>
  );
}
