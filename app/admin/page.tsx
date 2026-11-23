'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Store,
  ShoppingBag,
  MessageSquare,
  History,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { Karat, formatINR } from '../../lib/pricing';
import { PortalGuard } from '../../components/PortalGuard';

function AdminDashboardContent() {
  const {
    goldRates,
    products,
    computeProductPrice,
    toggleProductStatus,
    vendorsList,
    approveVendor,
    rejectVendor,
    ordersQueue,
    recordPurityCheck,
    rfqInquiries,
    auditLog,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'products' | 'vendors' | 'orders' | 'rfqs' | 'audit'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | '18K' | '14K'>('all');

  // Purity scale check modal state
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [measuredWeight, setMeasuredWeight] = useState<number>(1.385);

  const pendingVendorsCount = vendorsList.filter((v) => v.status === 'pending').length;
  const awaitingPurityCount = ordersQueue.filter((o) => o.status !== 'purity_verified').length;

  const filteredProducts = products.filter((p) => {
    if (productFilter !== 'all' && p.karat !== productFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.huid.toLowerCase().includes(q) ||
        p.vendorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenPurityModal = (orderId: string, declared: number) => {
    setCheckingOrderId(orderId);
    setMeasuredWeight(Number((declared - 0.015).toFixed(3)));
  };

  const handleSubmitPurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkingOrderId) return;
    recordPurityCheck(checkingOrderId, measuredWeight);
    setCheckingOrderId(null);
  };

  const navItems = [
    { id: 'overview' as const, label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'products' as const, label: `Products (${products.length})`, icon: Package },
    { id: 'vendors' as const, label: `Vendors & KYC (${pendingVendorsCount} pending)`, icon: Store },
    { id: 'orders' as const, label: `Orders & Purity (${awaitingPurityCount})`, icon: ShoppingBag },
    { id: 'rfqs' as const, label: `Buyer RFQs (${rfqInquiries.length})`, icon: MessageSquare },
    { id: 'audit' as const, label: 'Immutable Audit Log', icon: History },
  ];

  return (
    <div className="min-h-screen bg-[var(--paper)] flex flex-col lg:flex-row">
      {/* Admin Executive Sidebar */}
      <aside className="w-full lg:w-64 bg-[var(--ink)] text-[var(--paper)] flex flex-col justify-between p-5 border-b lg:border-b-0 lg:border-r border-white/10 shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/10 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--gold)] block">
              Operations Console
            </span>
            <h2 className="font-serif text-xl font-bold text-white">
              GoldMart Admin
            </h2>
            <p className="text-[11px] text-white/60">
              KYC, Purity &amp; Catalogue Control
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 text-xs font-semibold">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-colors whitespace-nowrap shrink-0 text-left ${
                    isActive
                      ? 'bg-[var(--rose)] text-white'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-white/10 space-y-3">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] space-y-1">
            <span className="text-white/60 block">Live Bullion Spot</span>
            <div className="flex justify-between font-mono font-bold text-white tabular-nums">
              <span>18K: {formatINR(goldRates['18K'])}</span>
              <span>24K: {formatINR(goldRates['24K'])}</span>
            </div>
          </div>
          <Link
            href="/super-admin"
            className="w-full py-2 px-3 rounded-xl bg-[var(--gold)] text-[var(--ink)] text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <span>Super Admin Parameters</span>
          </Link>
          <Link
            href="/"
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span>Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
          <div>
            <div className="text-xs text-[var(--muted)] flex items-center gap-1.5">
              <span>Admin Panel</span>
              <span>/</span>
              <span className="font-semibold text-[var(--ink)] capitalize">{activeTab}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[var(--ink)] mt-0.5">
              {activeTab === 'overview' && 'Marketplace Operations Overview'}
              {activeTab === 'products' && 'Product Moderation & HUID Registry'}
              {activeTab === 'vendors' && 'Vendor KYC & Seller Approvals'}
              {activeTab === 'orders' && 'Orders & Weight Variance Settlement'}
              {activeTab === 'rfqs' && 'Marketplace Buyer Inquiries (RFQs)'}
              {activeTab === 'audit' && 'Immutable Regulatory Audit Log'}
            </h1>
          </div>

          <Link
            href="/super-admin"
            className="px-4 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Configure Pricing Parameters</span>
          </Link>
        </div>

        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">18K Live Benchmark</span>
                <div className="text-2xl font-bold text-[var(--ink)] tabular-nums">
                  {formatINR(goldRates['18K'])}/g
                </div>
                <span className="text-[11px] text-[var(--ok)] font-medium">Synced across all listings</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Active Sellers</span>
                <div className="text-2xl font-bold text-[var(--ink)] tabular-nums">
                  {vendorsList.filter((v) => v.status === 'approved').length} Approved
                </div>
                <span className="text-[11px] text-[var(--warn)] font-medium">
                  {pendingVendorsCount} pending KYC review
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Orders in Queue</span>
                <div className="text-2xl font-bold text-[var(--ink)] tabular-nums">
                  {ordersQueue.length} Orders
                </div>
                <span className="text-[11px] text-[var(--muted)]">
                  {awaitingPurityCount} awaiting scale check
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Weight Variance Refunds</span>
                <div className="text-2xl font-bold text-[var(--ok)] tabular-nums">
                  {formatINR(ordersQueue.reduce((s, o) => s + o.refundAmount, 0), true)}
                </div>
                <span className="text-[11px] text-[var(--muted)]">Auto-settled to buyers</span>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
                <div className="p-5 border-b border-[var(--line)] flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                    Live Purity &amp; Dispatch Queue
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[var(--rose)] hover:underline"
                  >
                    Open Queue
                  </button>
                </div>
                <div className="divide-y divide-[var(--line)]">
                  {ordersQueue.map((ord) => (
                    <div key={ord.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-mono font-bold text-[var(--ink)]">
                          {ord.id} · <span className="font-sans">{ord.customer}</span>
                        </div>
                        <div className="text-[var(--muted)]">
                          {ord.productTitle} · Declared {ord.declaredWeightG}g
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {ord.status === 'purity_verified' ? (
                          <span className="text-[var(--ok)] font-semibold">
                            Verified ({ord.actualWeightG}g)
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenPurityModal(ord.id, ord.declaredWeightG)}
                            className="px-3 py-1.5 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)]"
                          >
                            Record Scale Check
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5 bg-white rounded-2xl border border-[var(--line)] p-6 space-y-4">
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                  Bullion Benchmark Matrix
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {(['24K', '22K', '18K', '14K'] as Karat[]).map((k) => (
                    <div key={k} className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                      <span className="text-[11px] text-[var(--muted)] block">{k} Gold</span>
                      <strong className="text-base font-bold text-[var(--ink)] tabular-nums">
                        {formatINR(goldRates[k])}/g
                      </strong>
                    </div>
                  ))}
                </div>

                {pendingVendorsCount > 0 && (
                  <div className="p-4 rounded-xl bg-[var(--rose-soft)] border border-[var(--rose)]/20 space-y-2 text-xs">
                    <div className="font-bold text-[var(--ink)]">
                      {pendingVendorsCount} Seller KYC Application Pending
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('vendors')}
                      className="w-full py-2 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                    >
                      Review Pending Vendors
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUCT MODERATION */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="p-5 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, HUID, or seller..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  />
                </div>
                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value as 'all' | '18K' | '14K')}
                  className="text-xs bg-[var(--paper)] border border-[var(--line)] px-3 py-2 rounded-xl font-semibold"
                >
                  <option value="all">All Karats</option>
                  <option value="18K">18K Only</option>
                  <option value="14K">14K Only</option>
                </select>
              </div>
              <span className="text-xs text-[var(--muted)] tabular-nums">
                {filteredProducts.length} items shown
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Piece</th>
                    <th className="p-3.5">Karat</th>
                    <th className="p-3.5 text-right">Weight (g)</th>
                    <th className="p-3.5">BIS HUID</th>
                    <th className="p-3.5">Seller</th>
                    <th className="p-3.5 text-right">Live Price</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredProducts.map((p) => {
                    const price = computeProductPrice(p);
                    const isPaused = p.status === 'paused';
                    return (
                      <tr key={p.id} className="hover:bg-[var(--paper)] transition-colors">
                        <td className="p-3.5 flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.title}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-lg object-cover border border-[var(--line)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--ink)] truncate max-w-[200px]">{p.title}</div>
                            <div className="text-[11px] text-[var(--muted)]">{p.categoryName}</div>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold">{p.karat}</td>
                        <td className="p-3.5 text-right font-mono tabular-nums">{p.netWeightG.toFixed(3)}</td>
                        <td className="p-3.5 font-mono text-[var(--gold-deep)]">{p.huid}</td>
                        <td className="p-3.5 text-[var(--muted)]">{p.vendorName}</td>
                        <td className="p-3.5 text-right font-bold tabular-nums">{formatINR(price.totalDisplay)}</td>
                        <td className="p-3.5">
                          <span className={`font-semibold ${isPaused ? 'text-[var(--warn)]' : 'text-[var(--ok)]'}`}>
                            {isPaused ? 'Paused' : 'Active'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => toggleProductStatus(p.id)}
                            className="px-3 py-1 rounded-lg border border-[var(--line)] hover:border-[var(--rose)] font-semibold"
                          >
                            {isPaused ? 'Approve' : 'Pause'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: VENDORS & KYC */}
        {activeTab === 'vendors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {vendorsList.map((vendor) => (
              <div key={vendor.id} className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-4 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[var(--ink)]">{vendor.name}</h3>
                    <span className="text-[var(--muted)]">{vendor.city} · Applied {vendor.appliedDate}</span>
                  </div>
                  <span
                    className={`font-semibold capitalize ${
                      vendor.status === 'approved'
                        ? 'text-[var(--ok)]'
                        : vendor.status === 'rejected'
                        ? 'text-[var(--bad)]'
                        : 'text-[var(--warn)]'
                    }`}
                  >
                    {vendor.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-[var(--line)]">
                  <div>
                    <span className="text-[11px] text-[var(--muted)] block">GSTIN</span>
                    <strong className="font-mono">{vendor.gstin}</strong>
                  </div>
                  <div>
                    <span className="text-[11px] text-[var(--muted)] block">BIS Licence</span>
                    <strong className="font-mono text-[var(--gold-deep)]">{vendor.bisLicense}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">{vendor.email}</span>
                  {vendor.status === 'pending' ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => rejectVendor(vendor.id)}
                        className="px-3 py-1.5 rounded-lg border border-[var(--line)] text-[var(--bad)] font-semibold hover:bg-red-50 flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => approveVendor(vendor.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[var(--ok)] text-white font-semibold hover:opacity-90 flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve KYC</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[var(--ok)] font-semibold">KYC Cleared</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: ORDERS & WEIGHT VARIANCE */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Piece</th>
                    <th className="p-3.5 text-right">Declared (g)</th>
                    <th className="p-3.5 text-right">Measured (g)</th>
                    <th className="p-3.5 text-right">Auto-Refund</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {ordersQueue.map((ord) => (
                    <tr key={ord.id} className="hover:bg-[var(--paper)] transition-colors">
                      <td className="p-3.5 font-mono font-bold text-[var(--ink)]">{ord.id}</td>
                      <td className="p-3.5 font-medium">{ord.customer}</td>
                      <td className="p-3.5 text-[var(--muted)]">{ord.productTitle}</td>
                      <td className="p-3.5 text-right font-mono tabular-nums">{ord.declaredWeightG.toFixed(3)}</td>
                      <td className="p-3.5 text-right font-mono tabular-nums">
                        {ord.actualWeightG !== null ? ord.actualWeightG.toFixed(3) : 'Pending'}
                      </td>
                      <td className="p-3.5 text-right font-bold tabular-nums text-[var(--ok)]">
                        {ord.refundAmount > 0 ? formatINR(ord.refundAmount, true) : '₹0.00'}
                      </td>
                      <td className="p-3.5 text-right">
                        {ord.status !== 'purity_verified' ? (
                          <button
                            type="button"
                            onClick={() => handleOpenPurityModal(ord.id, ord.declaredWeightG)}
                            className="px-3 py-1.5 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)]"
                          >
                            Record Purity Check
                          </button>
                        ) : (
                          <span className="text-[var(--ok)] font-semibold">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: RFQS */}
        {activeTab === 'rfqs' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">RFQ ID</th>
                    <th className="p-3.5">Buyer</th>
                    <th className="p-3.5">Requirement</th>
                    <th className="p-3.5">Assigned Seller</th>
                    <th className="p-3.5 text-right">Budget</th>
                    <th className="p-3.5 text-right">Seller Quote</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {rfqInquiries.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3.5 font-mono font-bold text-[var(--rose)]">{r.id}</td>
                      <td className="p-3.5">{r.buyerName} ({r.buyerCity})</td>
                      <td className="p-3.5">{r.productTitle} · {r.desiredWeightG}g {r.karat}</td>
                      <td className="p-3.5">{r.vendorName}</td>
                      <td className="p-3.5 text-right tabular-nums">{formatINR(r.budgetINR)}</td>
                      <td className="p-3.5 text-right font-bold tabular-nums">
                        {r.quotedAmountINR ? formatINR(r.quotedAmountINR) : '—'}
                      </td>
                      <td className="p-3.5 capitalize font-semibold">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Actor</th>
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Target</th>
                    <th className="p-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {auditLog.map((entry) => (
                    <tr key={entry.id}>
                      <td className="p-3.5 font-mono text-[11px] text-[var(--muted)] tabular-nums">
                        {new Date(entry.timestamp).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3.5 font-semibold">
                        {entry.actorName} ({entry.actorRole})
                      </td>
                      <td className="p-3.5 font-mono text-[var(--gold-deep)]">{entry.action}</td>
                      <td className="p-3.5 font-medium">{entry.target}</td>
                      <td className="p-3.5 text-[var(--muted)]">{entry.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Scale Purity Check Modal */}
      {checkingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[var(--line)] shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-[var(--gold-deep)]" />
              <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                Record Purity Scale Weight ({checkingOrderId})
              </h3>
            </div>
            <p className="text-[var(--muted)]">
              Enter the verified assay scale weight in grams. Any shortfall against declared weight triggers an automatic proportional refund.
            </p>
            <form onSubmit={handleSubmitPurity} className="space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Measured Weight (grams)</label>
                <input
                  type="number"
                  step="0.001"
                  value={measuredWeight}
                  onChange={(e) => setMeasuredWeight(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono font-bold text-sm tabular-nums"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCheckingOrderId(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)]"
                >
                  Verify &amp; Settle Variance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <PortalGuard
      allowedRoles={['admin', 'super_admin', 'agent']}
      portalTitle="Operations Admin Console"
      portalDescription="Sign in as an Operations Admin, Purity Agent, or Super Admin to moderate products, review vendor KYC, and settle weight variance refunds."
      quickDemoRole="admin"
      quickDemoLabel="Sign In as Operations Admin (Meera Krishnan)"
    >
      <AdminDashboardContent />
    </PortalGuard>
  );
}
