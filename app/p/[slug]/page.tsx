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
  Sparkles,
  Truck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Info,
  MapPin,
  Share2,
  AlertCircle,
} from 'lucide-react';
import { useMarketplace } from '../../../lib/context/marketplace-context';
import { formatINR } from '../../../lib/pricing';
import { ProductCard } from '../../../components/ProductCard';

function ProductDetailView() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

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
    showToast,
  } = useMarketplace();

  const product = getProductBySlug(slug) || products[0];
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0]?.size || 'Standard');
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [breakupOpen, setBreakupOpen] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');

  const breakdown = useMemo(() => {
    return computeProductPrice(product);
  }, [product, computeProductPrice]);

  const isWishlisted = isInWishlist(product.id);

  // Similar products
  const similarProducts = useMemo(() => {
    return products
      .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeStatus('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    setPincodeStatus(`Available! Standard insured delivery within 3–4 business days to ${pincode}.`);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 pb-24">
      {/* Breadcrumb */}
      <nav className="text-xs text-[var(--ink)]/60 flex items-center gap-2">
        <Link href="/" className="hover:text-[var(--gold-deep)] transition">Home</Link>
        <span>/</span>
        <Link href={`/c/${product.categorySlug}`} className="hover:text-[var(--gold-deep)] transition capitalize">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)] font-semibold line-clamp-1">{product.title}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Gallery (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Hero Image */}
          <div className="relative aspect-[4/5] rounded-3xl bg-[var(--paper)] border border-[var(--line)] overflow-hidden shadow-xs">
            <img
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={product.title}
              className="w-full h-full object-cover"
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-white/95 text-[var(--gold-deep)] border border-[var(--gold)]/30 shadow-xs">
                {product.karat} • {product.netWeightG}g Gold
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-[var(--ink)] text-white shadow-xs">
                DEMO CATALOGUE RECORD
              </span>
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition shadow-sm z-10 ${
                isWishlisted
                  ? 'bg-[var(--rose)] text-white'
                  : 'bg-white/80 text-[var(--ink)] hover:bg-white hover:text-[var(--rose)]'
              }`}
              title="Save to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Thumbnails Strip */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImageIdx(idx)}
                className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition flex-shrink-0 ${
                  selectedImageIdx === idx
                    ? 'border-[var(--gold)] shadow-md'
                    : 'border-[var(--line)] hover:border-[var(--gold)]/50'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}

            {/* BIS Hallmark Certificate Card Thumbnail */}
            <div className="w-32 h-20 rounded-xl bg-[var(--paper)] border border-[var(--gold)]/40 p-2 flex flex-col justify-center text-[10px] text-[var(--gold-deep)] font-semibold flex-shrink-0">
              <ShieldCheck className="w-4 h-4 text-[var(--gold)] mb-1" />
              <span>BIS Hallmarked</span>
              <span className="text-[9px] text-[var(--ink)]/60 font-mono">{product.huid}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Details, Price Engine, Actions (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Header Info */}
          <div className="space-y-2 border-b border-[var(--line)] pb-5">
            <div className="flex items-center justify-between text-xs text-[var(--gold-deep)] font-semibold uppercase tracking-wider">
              <span>{product.categoryName} • {product.colour} Gold</span>
              <span className="font-mono text-[var(--ink)]/60">{product.huid}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              {product.title}
            </h1>

            <p className="text-xs text-[var(--ink)]/70 leading-relaxed">
              {product.description}
            </p>

            {/* Vendor & Region */}
            <div className="text-xs text-[var(--ink)]/60 pt-1 flex items-center gap-1.5">
              <span>Listed & Hallmarked by:</span>
              <strong className="text-[var(--ink)]">{product.vendorName}</strong>
              <span>({product.vendorCity})</span>
            </div>
          </div>

          {/* Dynamic Live Price Block */}
          <div className="bg-white rounded-2xl border border-[var(--gold)]/30 p-5 shadow-sm space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[var(--gold)] block">
                  Today's Live Price
                </span>
                <div className="text-3xl font-bold font-serif text-[var(--ink)]">
                  {formatINR(breakdown.totalDisplay)}
                </div>
                <span className="text-xs text-[var(--ink)]/60 block">
                  (Incl. 3% GST on gold + 5% GST on making)
                </span>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ok)] bg-[var(--ok)]/10 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)] animate-ping" />
                  Live 18K: {formatINR(goldRates['18K'])}/g
                </span>
              </div>
            </div>

            {/* Accordion Price Breakup */}
            <div className="border border-[var(--line)] rounded-xl overflow-hidden bg-[var(--paper)]">
              <button
                onClick={() => setBreakupOpen(!breakupOpen)}
                className="w-full p-3.5 flex items-center justify-between text-xs font-bold text-[var(--ink)] hover:bg-black/5 transition"
              >
                <span className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[var(--gold)]" />
                  Full Transparent Price Breakup
                </span>
                {breakupOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {breakupOpen && (
                <div className="p-3.5 pt-0 space-y-2 text-xs border-t border-[var(--line)]/60">
                  <div className="flex justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="text-[var(--ink)]/70">
                      1. Gold Value ({product.netWeightG}g @ {formatINR(breakdown.ratePerGram)}/g)
                    </span>
                    <strong className="text-[var(--ink)]">{formatINR(breakdown.goldValue, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="text-[var(--ink)]/70">
                      2. Making Charges ({breakdown.makingChargePercent}%)
                    </span>
                    <strong className="text-[var(--ink)]">{formatINR(breakdown.makingCharge, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="text-[var(--ink)]/70">3. GST on Gold (3%)</span>
                    <strong className="text-[var(--ink)]">{formatINR(breakdown.gstOnGold, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="text-[var(--ink)]/70">4. GST on Making (5%)</span>
                    <strong className="text-[var(--ink)]">{formatINR(breakdown.gstOnMaking, true)}</strong>
                  </div>

                  <div className="flex justify-between py-1 border-b border-[var(--line)]/40">
                    <span className="text-[var(--ink)]/70">5. BIS Hallmark & HUID Fee</span>
                    <strong className="text-[var(--ink)]">₹45.00</strong>
                  </div>

                  <div className="flex justify-between pt-1 font-bold text-[var(--ink)]">
                    <span>Statutory Total</span>
                    <span className="text-[var(--gold-deep)]">{formatINR(breakdown.totalStatutory, true)}</span>
                  </div>

                  {breakdown.alternative18GstTotal && (
                    <div className="mt-2 p-2 rounded bg-black/5 text-[10px] text-[var(--ink)]/70">
                      Note: If 18% GST was applied to metal + making, total would be {formatINR(breakdown.alternative18GstTotal, true)}.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Weight Variance Promise */}
            <div className="flex items-start gap-2 p-3 rounded-xl bg-white border border-[var(--line)] text-[11px] text-[var(--ink)]/80">
              <Scale className="w-4 h-4 text-[var(--gold)] flex-shrink-0 mt-0.5" />
              <p>
                <strong>Weight Guarantee:</strong> Average estimated weight {product.netWeightG}g. If actual delivered piece weighs less, the exact gold value difference is refunded within 48 hours.
              </p>
            </div>
          </div>

          {/* Variant / Size Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider block">
                Select Size / Length
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v.size)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      selectedVariant === v.size
                        ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold-deep)] shadow-xs'
                        : 'border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--gold)]/40'
                    }`}
                  >
                    {v.size} ({v.stock} in stock)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Pincode Checker */}
          <div className="space-y-2 bg-[var(--paper)] p-4 rounded-2xl border border-[var(--line)]">
            <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--gold)]" />
              Check Delivery & Availability
            </label>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit PIN code (e.g. 400001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[var(--ink)] text-white text-xs font-semibold rounded-xl hover:bg-[var(--gold-deep)] transition"
              >
                Check
              </button>
            </form>
            {pincodeStatus && (
              <p className="text-[11px] text-[var(--ink)]/80 mt-1 font-medium">{pincodeStatus}</p>
            )}
          </div>

          {/* CTAs */}
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => addToCart(product, selectedVariant, 1)}
                className="py-3.5 px-4 rounded-xl bg-white border-2 border-[var(--ink)] text-[var(--ink)] text-xs font-bold hover:bg-[var(--paper)] transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart (Lock Price)</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="py-3.5 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-bold hover:bg-[var(--gold-deep)] transition flex items-center justify-center gap-2 shadow-md"
              >
                <span>Buy Now</span>
              </button>
            </div>

            {/* Add to Room Selector */}
            <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-[var(--line)]">
              <LayoutGrid className="w-4 h-4 text-[var(--gold)] flex-shrink-0" />
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="flex-1 text-xs bg-transparent border-0 focus:ring-0 text-[var(--ink)] font-medium"
              >
                <option value="">Select a Room to pin this design...</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddProductToRoom}
                className="px-3 py-1.5 bg-[var(--gold)] text-white text-xs font-semibold rounded-lg hover:opacity-90 transition"
              >
                Pin to Room
              </button>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--line)] text-xs text-[var(--ink)]/80">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--ok)] flex-shrink-0" />
              <span>100% BIS Hallmarked</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--gold)] flex-shrink-0" />
              <span>15-Min Price Lock</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--ink)] flex-shrink-0" />
              <span>Insured Doorstep Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[var(--rose)] flex-shrink-0" />
              <span>15-Day Free Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] space-y-4">
        <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
          Jewellery Specifications
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
            <span className="text-[10px] uppercase text-[var(--ink)]/50 block">Gold Purity</span>
            <strong className="text-sm font-bold text-[var(--ink)]">{product.karat} (750 Fineness)</strong>
          </div>
          <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
            <span className="text-[10px] uppercase text-[var(--ink)]/50 block">Net Gold Weight</span>
            <strong className="text-sm font-bold text-[var(--ink)]">{product.netWeightG} grams</strong>
          </div>
          <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
            <span className="text-[10px] uppercase text-[var(--ink)]/50 block">BIS Hallmark HUID</span>
            <strong className="text-sm font-bold text-[var(--ink)] font-mono">{product.huid}</strong>
          </div>
          <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)]">
            <span className="text-[10px] uppercase text-[var(--ink)]/50 block">Stone Weight</span>
            <strong className="text-sm font-bold text-[var(--ink)]">{product.stoneWeightG || '0'} grams</strong>
          </div>
        </div>
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
              Similar Handcrafted Designs
            </h3>
            <Link
              href={`/c/${product.categorySlug}`}
              className="text-xs font-semibold text-[var(--gold-deep)] hover:underline"
            >
              View all in {product.categoryName}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add to Cart CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[var(--line)] p-4 z-40 flex items-center justify-between shadow-2xl">
        <div>
          <span className="text-[10px] uppercase text-[var(--gold)] font-bold block">Today's Price</span>
          <span className="text-lg font-bold font-serif text-[var(--ink)]">
            {formatINR(breakdown.totalDisplay)}
          </span>
        </div>
        <button
          onClick={() => addToCart(product, selectedVariant, 1)}
          className="px-6 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-bold hover:bg-[var(--gold-deep)] transition flex items-center gap-2 shadow-md"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-[var(--ink)]/60">
          Loading gold design specifications...
        </div>
      }
    >
      <ProductDetailView />
    </Suspense>
  );
}
