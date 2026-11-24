'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Package,
  Truck,
  CheckCircle2,
  FileText,
  RotateCcw,
  MessageSquare,
  ShoppingBag,
  ArrowRight,
  Scale,
  X,
} from 'lucide-react';
import { useMarketplace, OrderRecord } from '../../lib/context/marketplace-context';
import { formatINR } from '../../lib/pricing';

export default function OrdersPage() {
  const {
    currentUser,
    ordersQueue,
    rfqInquiries,
    requestOrderReturn,
    convertRfqToCart,
  } = useMarketplace();

  const [tab, setTab] = useState<'orders' | 'rfqs'>('orders');
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('Ring size adjustment / exchange requested');

  const lifecycleSteps = [
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'vendor_accepted', label: 'Vendor Accepted' },
    { id: 'packing', label: 'Packing & HUID' },
    { id: 'shipped', label: 'Shipped' },
    { id: 'delivered', label: 'Delivered' },
  ] as const;

  const getStepIndex = (stage: OrderRecord['lifecycleStage']) => {
    const idx = lifecycleSteps.findIndex((s) => s.id === stage);
    if (idx >= 0) return idx;
    if (stage === 'return_requested' || stage === 'refunded') return 4;
    return 0;
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrderId) return;
    requestOrderReturn(returnOrderId, returnReason.trim() || 'Return requested by buyer');
    setReturnOrderId(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <span className="text-xs font-semibold text-[var(--rose)]">
            {currentUser?.role === 'dealer' ? 'B2B Wholesale & Buyer Console' : 'Customer Account & Tracking'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)] mt-1">
            My Orders, Invoices &amp; Custom Quotes
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1 max-w-xl">
            Track live hallmarking, shipment milestones, automatic weight-variance refunds, downloadable tax invoices, and seller RFQ quotes.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[var(--blush)] rounded-xl border border-[var(--line)] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'orders' ? 'bg-white text-[var(--ink)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Orders ({ordersQueue.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('rfqs')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'rfqs' ? 'bg-white text-[var(--ink)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            My RFQs &amp; Quotes ({rfqInquiries.length})
          </button>
        </div>
      </div>

      {tab === 'orders' && (
        <div className="space-y-5">
          {ordersQueue.map((ord) => {
            const activeStep = getStepIndex(ord.lifecycleStage);
            return (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[var(--ink)]">{ord.id}</span>
                      <span className="text-[var(--muted)]">·</span>
                      <span className="text-[var(--muted)]">{ord.time}</span>
                      <span className="text-[var(--muted)]">·</span>
                      <span className="text-[var(--gold-deep)] font-semibold">{ord.vendorName}</span>
                    </div>
                    <h2 className="font-serif text-xl font-bold text-[var(--ink)]">
                      {ord.productTitle}
                    </h2>
                    <div className="text-xs text-[var(--muted)]">
                      {ord.karat} · Declared {ord.declaredWeightG.toFixed(3)}g · HUID {ord.huid}
                      {ord.actualWeightG !== null && ` · Verified Scale Weight ${ord.actualWeightG.toFixed(3)}g`}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-right mr-2">
                      <div className="text-lg font-bold text-[var(--ink)] tabular-nums">
                        {formatINR(ord.totalAmount)}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--ok)]">
                        {ord.refundAmount > 0
                          ? `₹${ord.refundAmount.toFixed(2)} variance refund settled`
                          : 'Price locked at checkout'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(ord)}
                      className="px-3.5 py-2 rounded-lg border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Tax Invoice</span>
                    </button>

                    {ord.lifecycleStage !== 'return_requested' && ord.lifecycleStage !== 'refunded' ? (
                      <button
                        type="button"
                        onClick={() => setReturnOrderId(ord.id)}
                        className="px-3.5 py-2 rounded-lg border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--rose)] transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Return / Exchange</span>
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[var(--warn)] text-xs font-semibold">
                        Return Requested
                      </span>
                    )}
                  </div>
                </div>

                {/* Order Lifecycle Stepper */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  {lifecycleSteps.map((step, index) => {
                    const done = index <= activeStep;
                    return (
                      <div
                        key={step.id}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                          done
                            ? 'bg-[var(--paper)] border-[var(--gold)] text-[var(--ink)]'
                            : 'bg-white border-[var(--line)] text-[var(--muted)] opacity-60'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" />
                        ) : index === 3 ? (
                          <Truck className="w-4 h-4 shrink-0" />
                        ) : (
                          <Package className="w-4 h-4 shrink-0" />
                        )}
                        <span className="font-semibold truncate">{step.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'rfqs' && (
        <div className="space-y-4">
          {rfqInquiries.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl border border-[var(--line)] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-[var(--ink)]">{inq.id}</span>
                  <span>·</span>
                  <span className="font-semibold text-[var(--gold-deep)]">{inq.vendorName}</span>
                  <span>·</span>
                  <span
                    className={`font-semibold capitalize ${
                      inq.status === 'quoted'
                        ? 'text-[var(--ok)]'
                        : inq.status === 'closed'
                          ? 'text-[var(--muted)]'
                          : 'text-[var(--warn)]'
                    }`}
                  >
                    {inq.status === 'quoted' ? 'Quote Received' : inq.status === 'closed' ? 'Added to Bag' : 'Awaiting Seller Quote'}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                  {inq.productTitle}
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Spec: {inq.karat} · {inq.desiredWeightG}g · Qty {inq.quantity} · Target Budget {formatINR(inq.budgetINR)}
                </p>
                {inq.vendorReply && (
                  <div className="p-3 rounded-xl bg-[var(--blush)] border border-[var(--line)] text-xs text-[var(--ink)] mt-2">
                    <strong className="block mb-0.5">Seller Quote Reply:</strong>
                    {inq.vendorReply}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {inq.quotedAmountINR && (
                  <div className="text-right">
                    <span className="text-[11px] text-[var(--muted)] block">Quoted Total</span>
                    <strong className="text-lg font-bold text-[var(--ink)] tabular-nums">
                      {formatINR(inq.quotedAmountINR)}
                    </strong>
                  </div>
                )}

                {inq.status === 'quoted' ? (
                  <button
                    type="button"
                    onClick={() => convertRfqToCart(inq.id)}
                    className="px-4 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-2 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Accept &amp; Add to Bag</span>
                  </button>
                ) : inq.status === 'open' ? (
                  <span className="text-xs text-[var(--muted)] flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Pending Vendor
                  </span>
                ) : (
                  <Link
                    href="/cart"
                    className="px-4 py-2 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>View Bag</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tax Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--line)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--paper)]">
              <div>
                <span className="text-[11px] font-semibold text-[var(--gold-deep)] block">
                  GST Tax Invoice Snapshot
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                  Suwarna Setu · {invoiceOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--muted)]"
                aria-label="Close invoice"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 pb-4 border-b border-[var(--line)]">
                <div>
                  <span className="text-[var(--muted)] block">Billed To</span>
                  <strong className="text-[var(--ink)]">{invoiceOrder.customer}</strong>
                  <span className="block text-[var(--muted)]">{invoiceOrder.city || 'India'}</span>
                </div>
                <div>
                  <span className="text-[var(--muted)] block">Fulfilled By</span>
                  <strong className="text-[var(--ink)]">{invoiceOrder.vendorName}</strong>
                  <span className="block font-mono text-[var(--muted)]">HUID: {invoiceOrder.huid}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Article</span>
                  <strong className="text-[var(--ink)]">{invoiceOrder.productTitle}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Declared / Verified Weight</span>
                  <strong className="tabular-nums">
                    {invoiceOrder.declaredWeightG.toFixed(3)}g
                    {invoiceOrder.actualWeightG !== null ? ` / ${invoiceOrder.actualWeightG.toFixed(3)}g` : ''}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">Total Invoice Amount (Incl. GST)</span>
                  <strong className="text-base font-bold text-[var(--ink)] tabular-nums">
                    {formatINR(invoiceOrder.totalAmount)}
                  </strong>
                </div>
                {invoiceOrder.refundAmount > 0 && (
                  <div className="flex justify-between text-[var(--ok)] font-semibold">
                    <span className="flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" />
                      Weight Variance Credit Note
                    </span>
                    <span className="tabular-nums">-{formatINR(invoiceOrder.refundAmount, true)}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--line)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                >
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return / Exchange Modal */}
      {returnOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleReturnSubmit}
            className="bg-white rounded-2xl max-w-md w-full border border-[var(--line)] p-6 space-y-4 text-xs shadow-2xl"
          >
            <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
              Request 15-Day Insured Return / Exchange
            </h3>
            <p className="text-[var(--muted)]">
              Order <strong className="font-mono text-[var(--ink)]">{returnOrderId}</strong> is eligible for insured doorstep pickup.
            </p>
            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)] block">Reason for Return or Size Exchange</label>
              <textarea
                rows={3}
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReturnOrderId(null)}
                className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
              >
                Submit Return Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
