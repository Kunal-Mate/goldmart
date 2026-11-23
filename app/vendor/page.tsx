'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Store,
  Package,
  Plus,
  ShieldCheck,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  Upload,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { formatINR, Karat } from '../../lib/pricing';

export default function VendorPortalPage() {
  const { products, goldRates, showToast } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'kyc'>('products');
  const [showAddModal, setShowAddModal] = useState(false);

  // New product form state
  const [newTitle, setNewTitle] = useState('');
  const [newKarat, setNewKarat] = useState<Karat>('18K');
  const [newWeight, setNewWeight] = useState(1.2);
  const [newCategory, setNewCategory] = useState('rings');
  const [newHuid, setNewHuid] = useState('HUID-MH-98124');

  // Filter products belonging to demo vendor "Zaveri & Sons"
  const vendorProducts = products.filter((p) => p.vendorName.includes('Zaveri'));

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Added product "${newTitle}"! (Marked DEMO, HUID ${newHuid})`);
    setShowAddModal(false);
    setNewTitle('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Vendor Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/30 flex items-center justify-center text-[var(--gold-deep)]">
            <Store className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-[var(--ink)]">
                Zaveri & Sons Jewellers
              </h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--ok)] bg-[var(--ok)]/10 px-2.5 py-0.5 rounded-full border border-[var(--ok)]/20">
                <ShieldCheck className="w-3 h-3" />
                BIS Approved Vendor
              </span>
            </div>
            <p className="text-xs text-[var(--ink)]/60 mt-0.5">
              GSTIN: 27AABCZ1234F1Z1 • BIS Licence: BIS-HM-MH-2024-001 • Mumbai
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Gold Design</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
            Active Listings
          </span>
          <div className="text-2xl font-bold font-serif text-[var(--ink)]">
            {vendorProducts.length} Designs
          </div>
          <span className="text-[10px] text-[var(--ok)] font-medium">All 100% BIS Hallmarked</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
            Total Net Gold Listed
          </span>
          <div className="text-2xl font-bold font-serif text-[var(--ink)]">
            {vendorProducts.reduce((sum, p) => sum + p.netWeightG, 0).toFixed(2)} g
          </div>
          <span className="text-[10px] text-[var(--ink)]/50">Average 1.45g per piece</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
            Monthly Payouts Settled
          </span>
          <div className="text-2xl font-bold font-serif text-[var(--gold-deep)]">
            ₹3,42,800
          </div>
          <span className="text-[10px] text-[var(--ok)] font-medium">Next settlement in 3 days</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
            Platform Commission Rate
          </span>
          <div className="text-2xl font-bold font-serif text-[var(--ink)]">
            10.0%
          </div>
          <span className="text-[10px] text-[var(--ink)]/50">Applied to making charges only</span>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-3 border-b border-[var(--line)] pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-2 px-1 border-b-2 transition ${
            activeTab === 'products'
              ? 'border-[var(--gold)] text-[var(--gold-deep)]'
              : 'border-transparent text-[var(--ink)]/60 hover:text-[var(--ink)]'
          }`}
        >
          My Listed Products ({vendorProducts.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-2 px-1 border-b-2 transition ${
            activeTab === 'orders'
              ? 'border-[var(--gold)] text-[var(--gold-deep)]'
              : 'border-transparent text-[var(--ink)]/60 hover:text-[var(--ink)]'
          }`}
        >
          Orders & Purity Check
        </button>
        <button
          onClick={() => setActiveTab('kyc')}
          className={`pb-2 px-1 border-b-2 transition ${
            activeTab === 'kyc'
              ? 'border-[var(--gold)] text-[var(--gold-deep)]'
              : 'border-transparent text-[var(--ink)]/60 hover:text-[var(--ink)]'
          }`}
        >
          KYC & BIS Licences
        </button>
      </div>

      {/* TAB 1: Products Table */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl border border-[var(--line)] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--paper)] text-[var(--ink)] uppercase font-semibold text-[10px] border-b border-[var(--line)]">
                <tr>
                  <th className="p-4">Piece Title</th>
                  <th className="p-4">Karat</th>
                  <th className="p-4">Net Gold Weight</th>
                  <th className="p-4">BIS HUID</th>
                  <th className="p-4">Live Selling Price</th>
                  <th className="p-4">Making %</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {vendorProducts.map((product) => {
                  const rate = goldRates[product.karat];
                  const goldVal = rate * product.netWeightG;
                  const total = goldVal * 1.13 * 1.08 + 45;
                  return (
                    <tr key={product.id} className="hover:bg-[var(--paper)]/50 transition">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={product.images[0]}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover border border-[var(--line)]"
                        />
                        <div>
                          <span className="font-bold text-[var(--ink)] line-clamp-1">{product.title}</span>
                          <span className="text-[10px] text-[var(--ink)]/50 capitalize">{product.categoryName}</span>
                        </div>
                      </td>
                      <td className="p-4 font-semibold text-[var(--ink)]">{product.karat}</td>
                      <td className="p-4 font-semibold text-[var(--ink)]">{product.netWeightG} g</td>
                      <td className="p-4 font-mono text-[var(--gold-deep)]">{product.huid}</td>
                      <td className="p-4 font-bold text-[var(--ink)] font-serif text-sm">
                        {formatINR(total)}
                      </td>
                      <td className="p-4">{product.makingRuleValue}%</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[var(--ok)]/10 text-[var(--ok)]">
                          Active
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Orders Queue */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] space-y-4">
          <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
            Orders Requiring Purity Inspection & Dispatch
          </h3>

          <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-[var(--ink)]">GM-2026-89412</span>
                <span className="px-2 py-0.5 rounded-full bg-[var(--warn)]/10 text-[var(--warn)] font-bold text-[10px] uppercase">
                  Awaiting Agent Purity Verification
                </span>
              </div>
              <p className="text-[11px] text-[var(--ink)]/60">
                Item: Classic Solitaire Impression Ring (1.000g, 18K) • Customer: Priya Patel, Mumbai
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => showToast('Printed Packing Slip & BIS Hallmarking Certificate')}
                className="px-3 py-1.5 rounded-lg bg-white border border-[var(--line)] font-semibold text-xs"
              >
                Print Slip
              </button>
              <button
                onClick={() => showToast('Dispatched to Assigned Agent Rajesh Sharma!')}
                className="px-4 py-1.5 rounded-lg bg-[var(--ink)] text-white font-semibold text-xs hover:bg-[var(--gold-deep)]"
              >
                Dispatch to Agent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KYC Details */}
      {activeTab === 'kyc' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[var(--line)] space-y-6">
          <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
            Verified Business KYC & Compliance Records
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
              <span className="text-[10px] uppercase text-[var(--ink)]/50 block font-semibold">BIS Hallmarking License</span>
              <strong className="text-sm font-mono text-[var(--ink)]">BIS-HM-MH-2024-001</strong>
              <span className="text-[10px] text-[var(--ok)] block">Verified & Hallmarking Hub linked</span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
              <span className="text-[10px] uppercase text-[var(--ink)]/50 block font-semibold">GSTIN Registration</span>
              <strong className="text-sm font-mono text-[var(--ink)]">27AABCZ1234F1Z1</strong>
              <span className="text-[10px] text-[var(--ok)] block">Verified on GST Portal</span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
              <span className="text-[10px] uppercase text-[var(--ink)]/50 block font-semibold">Bank Settlement Account</span>
              <strong className="text-sm font-mono text-[var(--ink)]">HDFC Bank •••• 9102</strong>
              <span className="text-[10px] text-[var(--ok)] block">Automatic RTGS Payouts Enabled</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-[var(--line)] shadow-2xl space-y-4">
            <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
              List New Certified Gold Design
            </h3>
            <p className="text-xs text-[var(--ink)]/60">
              Prices are calculated dynamically from live bullion rates. You supply the weight, karat, and HUID code.
            </p>

            <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Jewellery Title</label>
                <input
                  type="text"
                  placeholder="e.g. Traditional Peacock Filigree 18K Pendant"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)]">Karat Purity</label>
                  <select
                    value={newKarat}
                    onChange={(e) => setNewKarat(e.target.value as Karat)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  >
                    <option value="18K">18K (75.0%)</option>
                    <option value="14K">14K (58.5%)</option>
                    <option value="22K">22K (91.6%)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)]">Net Gold Weight (g)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newWeight}
                    onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">BIS Laser Inscribed HUID</label>
                <input
                  type="text"
                  value={newHuid}
                  onChange={(e) => setNewHuid(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--gold-deep)] transition"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
