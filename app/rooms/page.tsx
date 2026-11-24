'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  LayoutGrid,
  Plus,
  Share2,
  Trash2,
  ShoppingBag,
  Calendar,
  Sparkles,
  Check,
  ArrowRight,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { formatINR } from '../../lib/pricing';

function RoomsContent() {
  const searchParams = useSearchParams();
  const shareToken = searchParams.get('share');

  const {
    currentUser,
    rooms,
    createRoom,
    removeFromRoom,
    deleteRoom,
    products,
    computeProductPrice,
    addToCart,
    submitInquiry,
    showToast,
  } = useMarketplace();

  const [activeRoomId, setActiveRoomId] = useState<string>('');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomDesc, setNewRoomDesc] = useState('');
  const [newRoomDate, setNewRoomDate] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [rfqPhone, setRfqPhone] = useState(currentUser?.phone || '+91 98765 43210');
  const [rfqNotes, setRfqNotes] = useState('');

  const sharedRoom = shareToken ? rooms.find((r) => r.shareToken === shareToken) : undefined;
  const activeRoom =
    (activeRoomId ? rooms.find((r) => r.id === activeRoomId) : undefined) || sharedRoom || rooms[0];

  const roomProducts = activeRoom
    ? activeRoom.items
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId);
          return prod ? { ...prod, itemNote: item.note } : null;
        })
        .filter(Boolean)
    : [];

  const roomTotalStatutory = roomProducts.reduce((sum, p) => {
    if (!p) return sum;
    const breakdown = computeProductPrice(p);
    return sum + breakdown.totalStatutory;
  }, 0);

  const handleCreateNewRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const created = createRoom(newRoomName.trim(), newRoomDesc.trim(), newRoomDate);
    setActiveRoomId(created.id);
    setNewRoomName('');
    setNewRoomDesc('');
    setNewRoomDate('');
    setShowCreateModal(false);
  };

  const handleCopyShareLink = () => {
    const url = `${window.location.origin}/rooms?share=${activeRoom?.shareToken}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(true);
    showToast('Shareable Room link copied to clipboard!');
    setTimeout(() => setCopiedToken(false), 3000);
  };

  const handleAddAllToCart = () => {
    roomProducts.forEach((p) => {
      if (p) addToCart(p);
    });
    showToast(`Added all ${roomProducts.length} pieces to bag with 15-min price lock!`);
  };

  const handleSubmitRoomRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || roomProducts.length === 0) return;
    const first = roomProducts[0];
    const totalWeight = roomProducts.reduce((s, p) => s + (p?.netWeightG || 0), 0);

    submitInquiry({
      buyerName: currentUser?.fullName || 'Room Co-Designer',
      buyerPhone: rfqPhone.trim() || '+91 98765 43210',
      buyerCity: currentUser?.city || 'Mumbai',
      productId: first?.id,
      productTitle: `Room Bundle: ${activeRoom.name} (${roomProducts.length} pieces)`,
      vendorId: first?.vendorId || 'v-01',
      vendorName: first?.vendorName || 'Zaveri & Sons Jewellers',
      karat: first?.karat || '18K',
      desiredWeightG: Number(totalWeight.toFixed(3)) || 1,
      quantity: roomProducts.length,
      budgetINR: Math.round(roomTotalStatutory),
      notes: rfqNotes.trim() || `Bundle quote for Room "${activeRoom.name}"`,
    });
    setShowQuoteModal(false);
    setRfqNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--gold)]/10 text-[var(--gold-deep)] text-xs font-semibold mb-1">
            <LayoutGrid className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>Customer Co-Design Space</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)]">
            My Jewellery Rooms
          </h1>
          <p className="text-xs text-[var(--ink)]/65 mt-1 max-w-xl leading-relaxed">
            Curate private moodboards for your wedding, anniversary, or gifting. Pin designs, track live total price updates, and share with family.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Room</span>
        </button>
      </div>

      {/* Rooms Tab Bar */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-[var(--line)]">
        {rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            onClick={() => setActiveRoomId(room.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 ${
              activeRoom?.id === room.id
                ? 'bg-[var(--ink)] text-white shadow-sm'
                : 'bg-white border border-[var(--line)] text-[var(--ink)]/70 hover:text-[var(--ink)] hover:border-[var(--gold)]'
            }`}
          >
            <span>{room.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                activeRoom?.id === room.id ? 'bg-white/20 text-white' : 'bg-[var(--paper)] text-[var(--ink)]/60'
              }`}
            >
              {room.items.length}
            </span>
          </button>
        ))}
      </div>

      {activeRoom && (
        <div className="space-y-6">
          {/* Active Room Header & Live Price Strip */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
                  {activeRoom.name}
                </h2>
                {activeRoom.occasionDate && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[var(--gold-deep)] bg-[var(--paper)] px-3 py-1 rounded-full border border-[var(--line)]">
                    <Calendar className="w-3 h-3" />
                    Occasion: {activeRoom.occasionDate}
                  </span>
                )}
                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const remaining = rooms.filter((r) => r.id !== activeRoom.id);
                      deleteRoom(activeRoom.id);
                      if (remaining[0]) setActiveRoomId(remaining[0].id);
                    }}
                    className="text-[11px] text-[var(--muted)] hover:text-[var(--bad)] flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Room</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-[var(--ink)]/60 max-w-lg">
                {activeRoom.description || 'Personal jewellery moodboard.'}
              </p>
            </div>

            {/* Live Total Price Strip for Room */}
            <div className="flex flex-wrap items-center gap-4 bg-[var(--paper)] p-4 rounded-2xl border border-[var(--gold)]/30 w-full lg:w-auto justify-between lg:justify-end">
              <div>
                <span className="text-[10px] uppercase font-bold text-[var(--gold)] block">
                  Today&apos;s Live Room Total
                </span>
                <span className="text-2xl font-bold font-serif text-[var(--ink)] tabular-nums">
                  {formatINR(roomTotalStatutory)}
                </span>
                <span className="text-[10px] text-[var(--ink)]/50 block">
                  ({roomProducts.length} pieces at current rate)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddAllToCart}
                  disabled={roomProducts.length === 0}
                  className="px-4 py-2.5 rounded-xl bg-[var(--gold-deep)] text-white text-xs font-semibold hover:opacity-90 transition flex items-center gap-1.5 shadow-sm disabled:opacity-40"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add All to Bag</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="p-2.5 rounded-xl bg-white border border-[var(--line)] text-[var(--ink)] hover:border-[var(--gold)] transition"
                  title="Share Room with Family"
                  aria-label="Share Room"
                >
                  {copiedToken ? <Check className="w-4 h-4 text-[var(--ok)]" /> : <Share2 className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setShowQuoteModal(true)}
                  disabled={roomProducts.length === 0}
                  className="px-3 py-2.5 rounded-xl bg-white border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--gold)] transition disabled:opacity-40"
                >
                  Custom Quote
                </button>
              </div>
            </div>
          </div>

          {/* Room Items Grid */}
          {roomProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {roomProducts.map((product) => {
                if (!product) return null;
                const price = computeProductPrice(product);
                const isSilver = product.metalType === 'silver';
                return (
                  <div
                    key={product.id}
                    className="p-4 rounded-2xl bg-white border border-[var(--line)] flex flex-col justify-between gap-4 shadow-xs hover:border-[var(--gold)]/40 transition"
                  >
                    <div className="flex gap-4">
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-24 h-28 rounded-xl object-cover border border-[var(--line)] bg-[var(--paper)] shrink-0"
                      />
                      <div className="space-y-1.5 flex-1">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-[var(--paper)] text-[var(--gold-deep)] border border-[var(--line)]">
                          {isSilver ? `${product.silverPurity || '999'} Silver` : product.karat} · {product.netWeightG}g
                        </span>
                        <Link href={`/p/${product.slug}`} className="block">
                          <h4 className="text-xs font-bold text-[var(--ink)] line-clamp-2 hover:text-[var(--gold-deep)] transition">
                            {product.title}
                          </h4>
                        </Link>
                        <div className="text-sm font-bold font-serif text-[var(--ink)] tabular-nums">
                          {formatINR(price.totalDisplay)}
                        </div>
                      </div>
                    </div>

                    {/* Member Note & Actions */}
                    <div className="pt-3 border-t border-[var(--line)]/60 flex items-center justify-between text-xs">
                      {product.itemNote ? (
                        <span className="text-[11px] text-[var(--ink)]/65 italic line-clamp-1">
                          &ldquo;{product.itemNote}&rdquo;
                        </span>
                      ) : (
                        <span className="text-[10px] text-[var(--ink)]/40">Pinned piece</span>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--ink)] text-white text-[11px] font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-1"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Add</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => removeFromRoom(activeRoom.id, product.id)}
                          className="p-1 text-[var(--ink)]/40 hover:text-[var(--bad)] transition"
                          title="Remove from room"
                          aria-label="Remove from room"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-[var(--line)] p-8 space-y-4">
              <Sparkles className="w-8 h-8 text-[var(--gold)] mx-auto" />
              <h3 className="text-lg font-bold text-[var(--ink)]">Your Room is currently empty</h3>
              <p className="text-xs text-[var(--ink)]/60 max-w-sm mx-auto">
                Browse our collection and click <strong>&ldquo;Pin to Room&rdquo;</strong> on any piece to start designing your board.
              </p>
              <Link
                href="/c/all"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--ink)] text-white text-xs font-semibold rounded-xl hover:bg-[var(--gold-deep)] transition"
              >
                <span>Browse Designs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-[var(--line)] shadow-2xl space-y-4">
            <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
              Create New Jewellery Room
            </h3>
            <form onSubmit={handleCreateNewRoom} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Room Title</label>
                <input
                  type="text"
                  placeholder="e.g. Wedding 2027 or Sister's Reception"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Description / Theme Notes</label>
                <textarea
                  placeholder="e.g. Lightweight daily wear yellow gold with floral motifs"
                  value={newRoomDesc}
                  onChange={(e) => setNewRoomDesc(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Occasion Date (Optional)</label>
                <input
                  type="date"
                  value={newRoomDate}
                  onChange={(e) => setNewRoomDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:outline-none focus:ring-1 focus:ring-[var(--gold)]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition"
                >
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Quote Request Modal */}
      {showQuoteModal && activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitRoomRfq}
            className="bg-white rounded-2xl p-6 max-w-md w-full border border-[var(--line)] shadow-2xl space-y-4 text-xs"
          >
            <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
              Request Custom Vendor Quote
            </h3>
            <p className="text-[var(--ink)]/65">
              Submit all {roomProducts.length} items in <strong>{activeRoom.name}</strong> to our registered artisan sellers for bundle pricing and custom making quotes.
            </p>

            <div className="p-3 bg-[var(--paper)] rounded-xl border border-[var(--line)] space-y-1">
              <div className="flex justify-between font-bold">
                <span>Room Items:</span>
                <span>{roomProducts.length} pieces</span>
              </div>
              <div className="flex justify-between">
                <span>Standard Live Rate Total:</span>
                <span className="tabular-nums">{formatINR(roomTotalStatutory)}</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)] block">Your Phone</label>
              <input
                type="tel"
                value={rfqPhone}
                onChange={(e) => setRfqPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[var(--ink)] block">Bundle Customization Notes</label>
              <textarea
                rows={2}
                value={rfqNotes}
                onChange={(e) => setRfqNotes(e.target.value)}
                placeholder="Preferred delivery date, ring sizes, or engraving requests..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[var(--gold-deep)] text-white font-semibold hover:opacity-90 transition"
              >
                Submit RFQ to Sellers
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function RoomsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-[var(--muted)]">
          Loading Jewellery Rooms...
        </div>
      }
    >
      <RoomsContent />
    </Suspense>
  );
}
