'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  Truck,
  CreditCard,
  Gift,
  Scale,
  MapPin,
} from 'lucide-react';
import { useMarketplace, CartItem } from '../../lib/context/marketplace-context';
import { formatINR } from '../../lib/pricing';

interface CompletedOrder {
  orderNumber: string;
  items: CartItem[];
  totalAmount: number;
  declaredWeightG: number;
  shippingAddress: {
    name: string;
    phone: string;
    addressLine1: string;
    city: string;
    state: string;
    pincode: string;
  };
  paymentMethod: 'upi' | 'card' | 'netbanking';
  placedAt: string;
  deliveryOtp: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    currentUser,
    isHydrated,
    cart,
    cartTotal,
    clearCart,
    registerCheckoutOrder,
    showToast,
  } = useMarketplace();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  // Step 1: Address
  const [nameOverride, setName] = useState<string | null>(null);
  const [phoneOverride, setPhone] = useState<string | null>(null);
  const [pincode, setPincode] = useState('400001');
  const [cityOverride, setCity] = useState<string | null>(null);
  const [state, setState] = useState('Maharashtra');
  const [addressLine1, setAddressLine1] = useState('Flat 402, Sea Breeze Apts, Marine Drive');

  const name = nameOverride ?? currentUser?.fullName ?? 'Priya Patel';
  const phone = phoneOverride ?? currentUser?.phone ?? '+91 98765 43210';
  const city = cityOverride ?? currentUser?.city ?? 'Mumbai';

  // Step 2: Extras
  const [addGiftBox, setAddGiftBox] = useState(false);

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');

  const giftBoxFee = addGiftBox ? 149 : 0;
  const grandTotal = cartTotal + giftBoxFee;
  const totalDeclaredWeight = cart.reduce((sum, item) => sum + item.product.netWeightG * item.qty, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);

    try {
      const orderNumber = `SS-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      const shippingAddress = { name, phone, addressLine1, city, state, pincode };
      const order: CompletedOrder = {
        orderNumber,
        items: [...cart],
        totalAmount: grandTotal,
        declaredWeightG: totalDeclaredWeight,
        shippingAddress,
        paymentMethod,
        placedAt: new Date().toISOString(),
        deliveryOtp: '7412',
      };

      const firstItem = cart[0]?.product;
      if (firstItem) {
        await registerCheckoutOrder({
          orderNumber,
          customerName: name,
          productTitle: cart.length > 1 ? `${firstItem.title} (+${cart.length - 1} more)` : firstItem.title,
          vendorName: firstItem.vendorName,
          karat: firstItem.karat,
          declaredWeightG: totalDeclaredWeight,
          totalAmount: grandTotal,
          huid: firstItem.huid,
          city,
          shippingAddress,
        });
      }

      setCompletedOrder(order);
      clearCart();
      showToast('Order confirmed & saved! View live tracking in My Orders.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isHydrated && cart.length === 0 && !completedOrder) {
      router.push('/cart');
    }
  }, [isHydrated, cart.length, completedOrder, router]);

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-xs text-[var(--muted)]">
        Preparing checkout session...
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[var(--gold)]/40 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[var(--gold)] tracking-widest">
              Payment &amp; Order Verified
            </span>
            <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
              Thank You for Your Order!
            </h1>
            <p className="text-xs text-[var(--ink)]/60">
              Order Reference: <strong className="font-mono text-[var(--ink)]">{completedOrder.orderNumber}</strong>
            </p>
          </div>

          {/* Frozen Price Snapshot Card */}
          <div className="bg-[var(--paper)] p-5 rounded-2xl border border-[var(--line)] text-left space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--line)]">
              <span className="font-bold text-[var(--ink)]">Frozen Price Snapshot</span>
              <span className="text-[var(--ok)] font-semibold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Price Locked &amp; Settled
              </span>
            </div>

            <div className="space-y-1.5 text-[var(--ink)]/75">
              <div className="flex justify-between">
                <span>Total Declared Metal Weight:</span>
                <strong className="tabular-nums">{completedOrder.declaredWeightG.toFixed(3)} grams</strong>
              </div>
              <div className="flex justify-between">
                <span>Amount Paid (Test Gateway):</span>
                <strong className="text-[var(--gold-deep)] font-serif text-sm tabular-nums">
                  {formatINR(completedOrder.totalAmount)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Delivery OTP:</span>
                <strong className="font-mono bg-white px-2 py-0.5 rounded border border-[var(--line)]">
                  {completedOrder.deliveryOtp}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Delivery Destination:</span>
                <span>{completedOrder.shippingAddress.addressLine1}, {completedOrder.shippingAddress.city} - {completedOrder.shippingAddress.pincode}</span>
              </div>
            </div>
          </div>

          {/* Weight Variance Notice */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-[var(--line)] text-left text-xs text-[var(--ink)]/80">
            <Scale className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              <strong>Automatic Weight Variance Check:</strong> Upon final dispatch from the hallmarking centre, if your piece&apos;s verified weight is lower than {completedOrder.declaredWeightG.toFixed(3)}g, the exact value difference will be automatically refunded to your account.
            </p>
          </div>

          {/* CTAs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition"
            >
              Track Order &amp; Tax Invoice
            </Link>
            <Link
              href="/"
              className="px-6 py-3 rounded-xl bg-white border border-[var(--line)] text-[var(--ink)] text-xs font-semibold hover:border-[var(--gold)] transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-xs text-[var(--ink)]/60">
        Redirecting to bag...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 3 Steps Progress Bar */}
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
          <div className={`flex items-center gap-2 ${step >= 1 ? 'text-[var(--gold-deep)]' : 'opacity-40'}`}>
            <span className="w-6 h-6 rounded-full bg-[var(--gold)] text-white flex items-center justify-center text-xs">
              1
            </span>
            <span>Shipping Address</span>
          </div>
          <div className="w-12 h-0.5 bg-[var(--line)]" />
          <div className={`flex items-center gap-2 ${step >= 2 ? 'text-[var(--gold-deep)]' : 'opacity-40'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-[var(--gold)] text-white' : 'bg-gray-200 text-gray-500'}`}>
              2
            </span>
            <span>Delivery &amp; Box</span>
          </div>
          <div className="w-12 h-0.5 bg-[var(--line)]" />
          <div className={`flex items-center gap-2 ${step === 3 ? 'text-[var(--gold-deep)]' : 'opacity-40'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 3 ? 'bg-[var(--gold)] text-white' : 'bg-gray-200 text-gray-500'}`}>
              3
            </span>
            <span>Payment</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Step Forms (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-6">
          {/* STEP 1: Address */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
              className="space-y-4"
            >
              <h2 className="font-serif text-xl font-bold text-[var(--ink)] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[var(--gold)]" />
                Step 1: Insured Shipping Address
              </h2>
              <p className="text-xs text-[var(--ink)]/60">
                All jewellery shipments require a signature and OTP at delivery for security.
              </p>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)]">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)]">Mobile (for OTP)</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)]">Address Line</label>
                  <input
                    type="text"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)]">PIN Code</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)]">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)]">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-2"
                >
                  <span>Continue to Delivery &amp; Box</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Delivery & Packaging */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-serif text-xl font-bold text-[var(--ink)] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[var(--gold)]" />
                Step 2: Delivery &amp; Keepsake Box
              </h2>

              <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                  <span>Insured Express Courier with Delivery OTP</span>
                  <span className="text-[var(--ok)] font-bold">FREE</span>
                </div>
                <p className="text-[11px] text-[var(--ink)]/60">
                  Tamper-evident sealed packaging. Transit insurance covered 100% by Suwarna Setu.
                </p>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--line)] hover:border-[var(--gold)] cursor-pointer transition bg-white">
                <input
                  type="checkbox"
                  checked={addGiftBox}
                  onChange={(e) => setAddGiftBox(e.target.checked)}
                  className="mt-1 accent-[var(--gold)]"
                />
                <div className="text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                    <span className="flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[var(--rose)]" />
                      Add Signature Velvet Keepsake Box (+₹149)
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--ink)]/60">
                    Handmade royal velvet gift case with satin ribbon &amp; certificate envelope.
                  </p>
                </div>
              </label>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper)] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-2"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="font-serif text-xl font-bold text-[var(--ink)] flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[var(--gold)]" />
                Step 3: Razorpay Payment Simulation
              </h2>

              <p className="text-xs text-[var(--ink)]/60">
                Select your payment method. This operates in <strong>Razorpay Test Mode</strong> and records your order immediately.
              </p>

              <div className="space-y-3 text-xs">
                {([
                  { id: 'upi', label: 'UPI / Google Pay / PhonePe', desc: 'Instant authorization via UPI intent' },
                  { id: 'card', label: 'Credit or Debit Card', desc: 'Visa, Mastercard, RuPay with 3D Secure' },
                  { id: 'netbanking', label: 'Net Banking', desc: 'All major Indian banks supported' },
                ] as const).map((pm) => (
                  <label
                    key={pm.id}
                    className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${
                      paymentMethod === pm.id
                        ? 'border-[var(--gold)] bg-[var(--gold)]/10'
                        : 'border-[var(--line)] hover:border-[var(--gold)]/40 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      className="mt-1 accent-[var(--gold)]"
                    />
                    <div>
                      <span className="font-bold text-[var(--ink)] block">{pm.label}</span>
                      <span className="text-[11px] text-[var(--ink)]/60">{pm.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper)] transition"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={() => void handlePlaceOrder()}
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-xl bg-[var(--gold-deep)] text-white text-xs font-bold hover:opacity-90 transition flex items-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Confirming Order...</span>
                  ) : (
                    <span>Pay {formatINR(grandTotal)} &amp; Confirm Order</span>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Snapshot (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[var(--line)] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
            Summary ({cart.length} item{cart.length > 1 ? 's' : ''})
          </h3>

          <div className="space-y-3 max-h-64 overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-xs">
                <img
                  src={item.product.images[0]}
                  alt={item.product.title}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover border border-[var(--line)]"
                />
                <div className="flex-1">
                  <div className="font-bold text-[var(--ink)] line-clamp-1">{item.product.title}</div>
                  <div className="text-[10px] text-[var(--ink)]/50">
                    {item.product.metalType === 'silver' ? `${item.product.silverPurity || '999'} Silver` : item.product.karat} · {item.product.netWeightG}g · Qty {item.qty}
                  </div>
                </div>
                <strong className="text-[var(--ink)] tabular-nums">
                  {formatINR(item.lockedBreakdown.totalStatutory * item.qty)}
                </strong>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--line)] space-y-2 text-xs text-[var(--ink)]/75">
            <div className="flex justify-between">
              <span>Total Declared Weight:</span>
              <strong className="text-[var(--ink)] tabular-nums">{totalDeclaredWeight.toFixed(3)}g</strong>
            </div>
            {addGiftBox && (
              <div className="flex justify-between">
                <span>Signature Keepsake Box:</span>
                <strong className="text-[var(--ink)] tabular-nums">₹149.00</strong>
              </div>
            )}
            <div className="flex justify-between">
              <span>Insured Shipping:</span>
              <strong className="text-[var(--ok)]">FREE</strong>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-baseline justify-between">
            <span className="text-xs font-bold text-[var(--ink)] uppercase">Total Amount</span>
            <span className="text-2xl font-bold font-serif text-[var(--gold-deep)] tabular-nums">
              {formatINR(grandTotal)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
