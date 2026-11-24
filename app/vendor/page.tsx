'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  ShoppingBag,
  Wallet,
  ShieldCheck,
  Plus,
  Search,
  ExternalLink,
  Download,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useMarketplace, OrderLifecycleStage } from '../../lib/context/marketplace-context';
import { formatINR, Karat } from '../../lib/pricing';
import { MetalType, SilverPurity } from '../../lib/data/mock-catalog';
import { PortalGuard } from '../../components/PortalGuard';

const CATEGORY_LABELS: Record<string, string> = {
  rings: 'Rings',
  earrings: 'Earrings',
  pendants: 'Pendants',
  mangalsutras: 'Mangalsutras',
  'bangles-bracelets': 'Bangles & Bracelets',
  chains: 'Chains',
  silver: 'Silver Jewellery',
  coins: 'Coins & Bars',
};

const UPLOAD_STEPS = [
  'Basic Details',
  'Metal & Purity',
  'Pricing & Making',
  'Media & HUID',
  'Stock & Delivery',
  'Preview & Publish',
];

function VendorDashboardContent() {
  const {
    currentUser,
    products,
    computeProductPrice,
    computeCustomPrice,
    goldRates,
    silverRates,
    addVendorProduct,
    toggleProductStatus,
    ordersQueue,
    dispatchOrderToAgent,
    advanceOrderLifecycle,
    rfqInquiries,
    sendVendorQuote,
    priceRules,
    vendorsList,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'catalogue' | 'inquiries' | 'orders' | 'payouts' | 'kyc'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // 6-Step Guided Upload Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploadStep, setUploadStep] = useState(1);
  const [newTitle, setNewTitle] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('rings');
  const [newMetalType, setNewMetalType] = useState<MetalType>('gold');
  const [newSilverPurity, setNewSilverPurity] = useState<SilverPurity>('999');
  const [newKarat, setNewKarat] = useState<Karat>('18K');
  const [newColour, setNewColour] = useState<'yellow' | 'rose' | 'white'>('yellow');
  const [newWeight, setNewWeight] = useState(1.25);
  const [newMakingPct, setNewMakingPct] = useState(priceRules.makingChargePercent);
  const [newWastagePct, setNewWastagePct] = useState(0);
  const [newStoneCharge, setNewStoneCharge] = useState(0);
  const [newHuid, setNewHuid] = useState('HUID-SS-98124');
  const [newDesc, setNewDesc] = useState('');
  const [newSizeLabel, setNewSizeLabel] = useState('Standard');
  const [newStock, setNewStock] = useState(12);

  // Quote Reply Modal
  const [quotingId, setQuotingId] = useState<string | null>(null);
  const [quoteAmount, setQuoteAmount] = useState<number>(30000);
  const [quoteReply, setQuoteReply] = useState('');

  const isStaff = currentUser?.role === 'vendor_staff';
  const activeVendorName =
    currentUser?.vendorId === 'v-01' || isStaff
      ? 'Zaveri & Sons Jewellers'
      : currentUser?.role === 'vendor' && currentUser.fullName
      ? currentUser.fullName
      : 'Zaveri & Sons Jewellers';

  const vendorRecord =
    vendorsList.find((v) => v.name === activeVendorName || v.id === currentUser?.vendorId) ||
    vendorsList[0];

  const vendorProducts = useMemo(() => {
    const owned = products.filter(
      (p) => p.vendorName === activeVendorName || p.vendorId === vendorRecord?.id
    );
    const base = owned.length > 0 ? owned : products.filter((p) => p.vendorName.includes('Zaveri'));
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (p) => p.title.toLowerCase().includes(q) || p.huid.toLowerCase().includes(q)
    );
  }, [products, activeVendorName, vendorRecord, searchQuery]);

  const lowStockProducts = useMemo(
    () =>
      vendorProducts.filter((p) => {
        const minStock = p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.stock)) : 0;
        return minStock <= 5;
      }),
    [vendorProducts]
  );

  const vendorOrders = useMemo(
    () =>
      ordersQueue.filter(
        (o) => o.vendorName === activeVendorName || o.vendorName.includes('Zaveri')
      ),
    [ordersQueue, activeVendorName]
  );

  const vendorInquiries = useMemo(
    () =>
      rfqInquiries.filter(
        (r) =>
          r.vendorName === activeVendorName ||
          r.vendorId === vendorRecord?.id ||
          r.vendorName.includes('Zaveri')
      ),
    [rfqInquiries, activeVendorName, vendorRecord]
  );

  const openRfqCount = vendorInquiries.filter((r) => r.status === 'open').length;

  const liveStepPreview = useMemo(() => {
    const spot =
      newMetalType === 'silver' ? silverRates[newSilverPurity] : goldRates[newKarat];
    const base = computeCustomPrice(spot, newWeight, newKarat, newMakingPct);
    const extraWastage = Math.round(spot * newWeight * (newWastagePct / 100));
    return base.totalDisplay + extraWastage + newStoneCharge;
  }, [
    newMetalType,
    newSilverPurity,
    newKarat,
    newWeight,
    newMakingPct,
    newWastagePct,
    newStoneCharge,
    goldRates,
    silverRates,
    computeCustomPrice,
  ]);

  const openUploadWizard = () => {
    setNewMakingPct(priceRules.makingChargePercent);
    setUploadStep(1);
    setShowAddModal(true);
  };

  const handlePublishProduct = () => {
    if (!newTitle.trim()) {
      showToast('Please provide a jewellery title in Step 1.');
      setUploadStep(1);
      return;
    }
    const clampedMaking =
      newMetalType === 'silver'
        ? newMakingPct
        : Math.min(Math.max(newMakingPct, priceRules.minMakingPercent), priceRules.maxMakingPercent);

    addVendorProduct({
      title: newTitle.trim(),
      categorySlug: newCategorySlug,
      categoryName: CATEGORY_LABELS[newCategorySlug] || 'Rings',
      metalType: newMetalType,
      silverPurity: newMetalType === 'silver' ? newSilverPurity : undefined,
      karat: newMetalType === 'silver' ? '24K' : newKarat,
      colour: newColour,
      netWeightG: newWeight,
      makingRuleValue: clampedMaking,
      wastagePercent: newWastagePct,
      stoneCharge: newStoneCharge,
      huid: newHuid.trim(),
      description: newDesc.trim(),
      sizeLabel: newSizeLabel.trim() || 'Standard',
      stock: newStock,
    });
    setShowAddModal(false);
    setUploadStep(1);
    setNewTitle('');
    setNewDesc('');
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotingId) return;
    sendVendorQuote(
      quotingId,
      quoteAmount,
      quoteReply.trim() || 'Ready to craft with BIS hallmarking in 4–5 business days.'
    );
    setQuotingId(null);
    setQuoteReply('');
  };

  const handleExportCsv = () => {
    const rows = [
      [
        'Order ID',
        'Customer',
        'Item',
        'Gross INR',
        'Commission INR',
        'Settlement Status',
        'Lifecycle Stage',
      ].join(','),
      ...vendorOrders.map((o) =>
        [
          o.id,
          `"${o.customer}"`,
          `"${o.productTitle}"`,
          o.totalAmount,
          o.commissionAmount,
          o.settlementStatus,
          o.lifecycleStage,
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suwarna-setu-vendor-payouts.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded vendor payout CSV statement.');
  };

  const nextVendorLifecycleAction = (
    stage: OrderLifecycleStage
  ): { next: OrderLifecycleStage; label: string } | null => {
    if (stage === 'confirmed') return { next: 'vendor_accepted', label: 'Accept Order' };
    if (stage === 'vendor_accepted') return { next: 'packing', label: 'Pack & Tag HUID' };
    if (stage === 'packing') return { next: 'shipped', label: 'Mark Shipped' };
    return null;
  };

  const navItems = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'catalogue' as const, label: `My Catalogue (${vendorProducts.length})`, icon: Package },
    { id: 'inquiries' as const, label: `Buyer RFQs (${openRfqCount} open)`, icon: MessageSquare },
    { id: 'orders' as const, label: `Orders (${vendorOrders.length})`, icon: ShoppingBag },
    { id: 'payouts' as const, label: 'Payouts & Ledger', icon: Wallet },
    { id: 'kyc' as const, label: 'KYC & BIS Compliance', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[var(--paper)] flex flex-col lg:flex-row">
      {/* Executive Seller Sidebar */}
      <aside className="w-full lg:w-64 bg-[var(--ink)] text-[var(--paper)] flex flex-col justify-between p-5 border-b lg:border-b-0 lg:border-r border-white/10 shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/10 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--gold)] block">
              Suwarna Setu {isStaff ? 'Vendor Staff' : 'Seller Workspace'}
            </span>
            <h2 className="font-serif text-xl font-bold text-white truncate">
              {vendorRecord?.name || activeVendorName}
            </h2>
            <p className="text-[11px] text-white/60">
              {vendorRecord?.city} ·{' '}
              {vendorRecord?.status === 'approved' ? 'BIS Verified' : 'KYC Under Review'}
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
          <div className="text-[11px] text-white/65 space-y-1">
            <div className="flex justify-between">
              <span>Making Guardrail:</span>
              <strong className="text-white tabular-nums">
                {priceRules.minMakingPercent}% – {priceRules.maxMakingPercent}%
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Commission (Making):</span>
              <strong className="text-white tabular-nums">{priceRules.vendorCommissionPercent}%</strong>
            </div>
          </div>
          <Link
            href="/"
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span>Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
          <div>
            <div className="text-xs text-[var(--muted)] flex items-center gap-1.5">
              <span>Seller Portal</span>
              <span>/</span>
              <span className="font-semibold text-[var(--ink)] capitalize">{activeTab}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[var(--ink)] mt-0.5">
              {activeTab === 'overview' && 'Seller Performance Overview'}
              {activeTab === 'catalogue' && 'Live Gold & Silver Catalogue'}
              {activeTab === 'inquiries' && 'Buyer Inquiries & Custom RFQs'}
              {activeTab === 'orders' && 'Orders, Lifecycle & Purity Dispatch'}
              {activeTab === 'payouts' && 'Settlements & Commission Ledger'}
              {activeTab === 'kyc' && 'Business KYC & BIS Licences'}
            </h1>
          </div>

          <button
            type="button"
            onClick={openUploadWizard}
            className="px-4 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Design (6-Step Upload)</span>
          </button>
        </div>

        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Active Listings</span>
                <div className="text-2xl font-bold text-[var(--ink)] tabular-nums">
                  {vendorProducts.filter((p) => p.status !== 'paused').length} Designs
                </div>
                <span className="text-[11px] text-[var(--ok)] font-medium">100% BIS HUID tagged</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Total Listed Metal</span>
                <div className="text-2xl font-bold text-[var(--ink)] tabular-nums">
                  {vendorProducts.reduce((sum, p) => sum + p.netWeightG, 0).toFixed(2)} g
                </div>
                <span className="text-[11px] text-[var(--muted)]">Live bullion synced</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Open Buyer RFQs</span>
                <div className="text-2xl font-bold text-[var(--rose)] tabular-nums">
                  {openRfqCount} Inquiries
                </div>
                <span className="text-[11px] text-[var(--muted)]">Awaiting seller quote</span>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[var(--line)] space-y-1">
                <span className="text-xs text-[var(--muted)] font-medium">Gross Store Sales</span>
                <div className="text-2xl font-bold text-[var(--gold-deep)] tabular-nums">
                  {formatINR(vendorRecord?.totalSalesINR || 284500)}
                </div>
                <span className="text-[11px] text-[var(--ok)] font-medium">
                  {priceRules.vendorCommissionPercent}% making commission
                </span>
              </div>
            </div>

            {lowStockProducts.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[var(--warn)] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[var(--ink)] block">
                      Low-Stock Alert ({lowStockProducts.length} SKU{lowStockProducts.length > 1 ? 's' : ''} ≤ 5 units)
                    </strong>
                    <span className="text-[var(--muted)]">
                      {lowStockProducts.map((p) => p.title).slice(0, 3).join(', ')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalogue')}
                  className="px-3.5 py-1.5 rounded-lg bg-white border border-amber-300 font-semibold text-[var(--ink)] hover:border-[var(--rose)] whitespace-nowrap shrink-0"
                >
                  Review Inventory
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
                <div className="p-5 border-b border-[var(--line)] flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[var(--rose)] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="divide-y divide-[var(--line)]">
                  {vendorOrders.map((ord) => (
                    <div key={ord.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-mono font-bold text-[var(--ink)]">
                          {ord.id} · <span className="font-sans font-semibold">{ord.customer}</span>
                        </div>
                        <div className="text-[var(--muted)]">
                          {ord.productTitle} · {ord.declaredWeightG}g {ord.karat}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-[var(--ink)] tabular-nums">{formatINR(ord.totalAmount)}</span>
                        <span className="text-[11px] font-semibold text-[var(--gold-deep)] capitalize">
                          {ord.lifecycleStage.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5 bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
                <div className="p-5 border-b border-[var(--line)] flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">Latest Buyer RFQs</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs font-semibold text-[var(--rose)] hover:underline"
                  >
                    Reply Now
                  </button>
                </div>
                <div className="divide-y divide-[var(--line)]">
                  {vendorInquiries.slice(0, 3).map((inq) => (
                    <div key={inq.id} className="p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <strong className="text-[var(--ink)]">{inq.buyerName} ({inq.buyerCity})</strong>
                        <span className="font-mono text-[11px] text-[var(--muted)]">{inq.id}</span>
                      </div>
                      <div className="text-[var(--muted)]">
                        {inq.productTitle} · {inq.desiredWeightG}g {inq.karat} · Budget {formatINR(inq.budgetINR)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CATALOGUE */}
        {activeTab === 'catalogue' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="p-5 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative sm:w-72">
                <Search className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by title or HUID..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                />
              </div>
              <span className="text-xs text-[var(--muted)]">
                Prices auto-sync with live Gold &amp; Silver rates
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Design</th>
                    <th className="p-3.5">Purity</th>
                    <th className="p-3.5 text-right">Weight (g)</th>
                    <th className="p-3.5 text-right">Stock</th>
                    <th className="p-3.5">HUID</th>
                    <th className="p-3.5 text-right">Live Price</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {vendorProducts.map((product) => {
                    const price = computeProductPrice(product);
                    const isPaused = product.status === 'paused';
                    const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
                    return (
                      <tr key={product.id} className="hover:bg-[var(--paper)] transition-colors">
                        <td className="p-3.5 flex items-center gap-3">
                          <img
                            src={product.images[0]}
                            alt={product.title}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-[var(--line)] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--ink)] truncate max-w-[220px]">
                              {product.title}
                            </div>
                            <div className="text-[11px] text-[var(--muted)] capitalize">
                              {product.categoryName} · {product.colour}
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-[var(--ink)]">
                          {product.metalType === 'silver' ? `${product.silverPurity || '999'} Silver` : product.karat}
                        </td>
                        <td className="p-3.5 text-right font-mono tabular-nums">{product.netWeightG.toFixed(3)}</td>
                        <td className={`p-3.5 text-right font-mono tabular-nums ${totalStock <= 5 ? 'text-[var(--warn)] font-bold' : ''}`}>
                          {totalStock}
                        </td>
                        <td className="p-3.5 font-mono text-[var(--gold-deep)]">{product.huid}</td>
                        <td className="p-3.5 text-right font-bold text-[var(--ink)] tabular-nums">
                          {formatINR(price.totalDisplay)}
                        </td>
                        <td className="p-3.5">
                          <span className={`font-semibold ${isPaused ? 'text-[var(--warn)]' : 'text-[var(--ok)]'}`}>
                            {isPaused ? 'Paused' : 'Active'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => toggleProductStatus(product.id)}
                            className="px-3 py-1.5 rounded-lg border border-[var(--line)] hover:border-[var(--rose)] font-semibold text-xs transition-colors"
                          >
                            {isPaused ? 'Activate' : 'Pause'}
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

        {/* TAB: BUYER INQUIRIES (RFQs) */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {vendorInquiries.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[var(--line)] p-12 text-center text-xs text-[var(--muted)]">
                No buyer inquiries yet. When customers request custom quotes on the storefront, they appear here.
              </div>
            ) : (
              vendorInquiries.map((inq) => (
                <div key={inq.id} className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-4 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
                    <div>
                      <span className="font-mono font-bold text-[var(--rose)]">{inq.id}</span>
                      <h3 className="font-serif text-lg font-bold text-[var(--ink)] mt-0.5">
                        {inq.productTitle}
                      </h3>
                      <span className="text-[var(--muted)]">
                        Buyer: <strong className="text-[var(--ink)]">{inq.buyerName}</strong> · {inq.buyerCity} · {inq.buyerPhone}
                      </span>
                    </div>
                    <span
                      className={`font-semibold capitalize ${
                        inq.status === 'quoted' || inq.status === 'closed' ? 'text-[var(--ok)]' : 'text-[var(--warn)]'
                      }`}
                    >
                      Status: {inq.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-[var(--muted)] block">Purity Requested</span>
                      <strong className="text-[var(--ink)]">{inq.karat} Gold</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)] block">Weight / Qty</span>
                      <strong className="text-[var(--ink)] tabular-nums">{inq.desiredWeightG}g × {inq.quantity}</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)] block">Buyer Target Budget</span>
                      <strong className="text-[var(--ink)] tabular-nums">{formatINR(inq.budgetINR)}</strong>
                    </div>
                    <div>
                      <span className="text-[var(--muted)] block">Quoted Price</span>
                      <strong className="text-[var(--ok)] tabular-nums">
                        {inq.quotedAmountINR ? formatINR(inq.quotedAmountINR) : 'Pending'}
                      </strong>
                    </div>
                  </div>

                  <p className="text-[var(--muted)] bg-[var(--paper)] p-3 rounded-xl border border-[var(--line)]">
                    &ldquo;{inq.notes}&rdquo;
                  </p>

                  {inq.vendorReply && (
                    <div className="p-3 rounded-xl bg-[var(--rose-soft)] text-[var(--ink)]">
                      <strong>Your Sent Quote:</strong> {inq.vendorReply}
                    </div>
                  )}

                  {inq.status === 'open' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setQuotingId(inq.id);
                          setQuoteAmount(inq.budgetINR);
                        }}
                        className="px-4 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                      >
                        Send Custom Quote
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: ORDERS & LIFECYCLE DISPATCH */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Item</th>
                    <th className="p-3.5 text-right">Weight (g)</th>
                    <th className="p-3.5 text-right">Order Value</th>
                    <th className="p-3.5">Lifecycle Stage</th>
                    <th className="p-3.5">Purity Check</th>
                    <th className="p-3.5 text-right">Fulfilment Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {vendorOrders.map((ord) => {
                    const nextAction = nextVendorLifecycleAction(ord.lifecycleStage);
                    return (
                      <tr key={ord.id} className="hover:bg-[var(--paper)] transition-colors">
                        <td className="p-3.5 font-mono font-bold text-[var(--ink)]">{ord.id}</td>
                        <td className="p-3.5 font-medium text-[var(--ink)]">{ord.customer}</td>
                        <td className="p-3.5 text-[var(--muted)]">{ord.productTitle}</td>
                        <td className="p-3.5 text-right font-mono tabular-nums">{ord.declaredWeightG.toFixed(3)}</td>
                        <td className="p-3.5 text-right font-bold tabular-nums">{formatINR(ord.totalAmount)}</td>
                        <td className="p-3.5 capitalize font-semibold text-[var(--ink)]">
                          {ord.lifecycleStage.replace(/_/g, ' ')}
                        </td>
                        <td className="p-3.5 capitalize font-semibold text-[var(--gold-deep)]">
                          {ord.status.replace(/_/g, ' ')}
                        </td>
                        <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                          {nextAction && (
                            <button
                              type="button"
                              onClick={() => advanceOrderLifecycle(ord.id, nextAction.next)}
                              className="px-3 py-1.5 rounded-lg bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)]"
                            >
                              {nextAction.label}
                            </button>
                          )}
                          {ord.status === 'pending_dispatch' && (
                            <button
                              type="button"
                              onClick={() => dispatchOrderToAgent(ord.id)}
                              className="px-3 py-1.5 rounded-lg border border-[var(--gold)] text-[var(--gold-deep)] font-semibold hover:bg-amber-50"
                            >
                              Dispatch to Agent
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => showToast(`Printed Packing Slip & BIS HUID Tag for ${ord.id}`)}
                            className="px-3 py-1.5 rounded-lg border border-[var(--line)] font-semibold hover:border-[var(--ink)]"
                          >
                            Slip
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

        {/* TAB: PAYOUTS */}
        {activeTab === 'payouts' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-5">
            {isStaff && (
              <div className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--muted)]">
                Signed in as <strong className="text-[var(--ink)]">Vendor Staff</strong> — viewing read-only settlement statement.
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
              <div>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">Settlement Statement</h3>
                <p className="text-xs text-[var(--muted)]">
                  Platform commission ({priceRules.vendorCommissionPercent}%) applies strictly to making charges — zero cut on pure bullion value.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="px-4 py-2 rounded-xl border border-[var(--line)] text-xs font-semibold hover:border-[var(--ink)] flex items-center gap-2 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5 text-right">Gross Value</th>
                    <th className="p-3.5 text-right">Commission</th>
                    <th className="p-3.5 text-right">Refund Deduction</th>
                    <th className="p-3.5 text-right">Net Seller Payout</th>
                    <th className="p-3.5">Settlement Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] tabular-nums">
                  {vendorOrders.map((ord) => {
                    const netPayout = ord.totalAmount - ord.commissionAmount - ord.refundAmount;
                    return (
                      <tr key={ord.id}>
                        <td className="p-3.5 font-mono font-bold">{ord.id}</td>
                        <td className="p-3.5">{ord.customer}</td>
                        <td className="p-3.5 text-right">{formatINR(ord.totalAmount)}</td>
                        <td className="p-3.5 text-right text-[var(--muted)]">-{formatINR(ord.commissionAmount)}</td>
                        <td className="p-3.5 text-right text-[var(--muted)]">
                          {ord.refundAmount > 0 ? `-${formatINR(ord.refundAmount, true)}` : '—'}
                        </td>
                        <td className="p-3.5 text-right font-bold text-[var(--ok)]">{formatINR(netPayout, true)}</td>
                        <td className="p-3.5 capitalize font-semibold text-[var(--gold-deep)]">
                          {ord.settlementStatus}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: KYC */}
        {activeTab === 'kyc' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
              <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                Verified Business Credentials
              </h3>
              <span className="text-xs font-semibold text-[var(--ok)] flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {vendorRecord?.status === 'approved'
                  ? 'Approved Active Seller'
                  : `Status: ${vendorRecord?.status.replace('_', ' ')}`}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                <span className="text-[11px] text-[var(--muted)] block">BIS Hallmarking Licence</span>
                <strong className="text-sm font-mono text-[var(--ink)]">{vendorRecord?.bisLicense}</strong>
              </div>
              <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                <span className="text-[11px] text-[var(--muted)] block">GSTIN</span>
                <strong className="text-sm font-mono text-[var(--ink)]">{vendorRecord?.gstin}</strong>
              </div>
              <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                <span className="text-[11px] text-[var(--muted)] block">PAN &amp; Settlement</span>
                <strong className="text-sm font-mono text-[var(--ink)]">{vendorRecord?.pan} · RTGS Active</strong>
              </div>
            </div>
            {vendorRecord?.reviewNote && (
              <div className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] text-xs">
                <strong className="text-[var(--ink)]">Compliance Note:</strong>{' '}
                <span className="text-[var(--muted)]">{vendorRecord.reviewNote}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 6-Step Guided Design Upload Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[var(--line)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-[var(--line)] bg-[var(--blush)]">
              <div>
                <span className="text-[11px] font-semibold text-[var(--rose)] block">
                  Step {uploadStep} of 6 · {UPLOAD_STEPS[uploadStep - 1]}
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                  Guided Product Upload
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-full hover:bg-black/5 text-[var(--muted)]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stepper Progress Strip */}
            <div className="px-6 pt-4 grid grid-cols-6 gap-1.5">
              {UPLOAD_STEPS.map((label, idx) => {
                const stepNum = idx + 1;
                const active = stepNum === uploadStep;
                const done = stepNum < uploadStep;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setUploadStep(stepNum)}
                    className="text-left space-y-1 group"
                  >
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        active
                          ? 'bg-[var(--rose)]'
                          : done
                          ? 'bg-[var(--ok)]'
                          : 'bg-[var(--line)]'
                      }`}
                    />
                    <span className="text-[10px] font-medium text-[var(--muted)] truncate block">
                      {stepNum}. {label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              {uploadStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)] block">Jewellery / Coin Title *</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Royal Lotus Filigree 18K Pendant"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Category</label>
                      <select
                        value={newCategorySlug}
                        onChange={(e) => {
                          const slug = e.target.value;
                          setNewCategorySlug(slug);
                          if (slug === 'silver') setNewMetalType('silver');
                        }}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      >
                        {Object.entries(CATEGORY_LABELS).map(([slug, label]) => (
                          <option key={slug} value={slug}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Precious Metal</label>
                      <select
                        value={newMetalType}
                        onChange={(e) => setNewMetalType(e.target.value as MetalType)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      >
                        <option value="gold">Gold (24K / 22K / 18K / 14K)</option>
                        <option value="silver">Silver (999 Fine / 925 Sterling)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)] block">Craftsmanship Description</label>
                    <textarea
                      rows={3}
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="Describe hallmark certification, finish, occasion suitability..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    />
                  </div>
                </div>
              )}

              {uploadStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {newMetalType === 'gold' ? (
                      <div className="space-y-1">
                        <label className="font-semibold text-[var(--ink)] block">Gold Purity (Karat)</label>
                        <select
                          value={newKarat}
                          onChange={(e) => setNewKarat(e.target.value as Karat)}
                          className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                        >
                          <option value="24K">24K (999 Bullion / Coins)</option>
                          <option value="22K">22K (916 Hallmark)</option>
                          <option value="18K">18K (750 Fine Daily)</option>
                          <option value="14K">14K (585 Everyday)</option>
                        </select>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="font-semibold text-[var(--ink)] block">Silver Purity</label>
                        <select
                          value={newSilverPurity}
                          onChange={(e) => setNewSilverPurity(e.target.value as SilverPurity)}
                          className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                        >
                          <option value="999">999 Fine Silver</option>
                          <option value="925">925 Sterling Silver</option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Metal Tone</label>
                      <select
                        value={newColour}
                        onChange={(e) => setNewColour(e.target.value as 'yellow' | 'rose' | 'white')}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      >
                        <option value="yellow">Yellow</option>
                        <option value="rose">Rose</option>
                        <option value="white">White / Rhodium</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Net Metal Weight (g)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.2"
                        value={newWeight}
                        onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0.5)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Default Size / Spec</label>
                      <input
                        type="text"
                        value={newSizeLabel}
                        onChange={(e) => setNewSizeLabel(e.target.value)}
                        placeholder="e.g. 14 (Indian) or 18 in"
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {uploadStep === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">
                        Making % ({newMetalType === 'gold' ? `${priceRules.minMakingPercent}–${priceRules.maxMakingPercent}%` : '5–25%'})
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={newMetalType === 'gold' ? priceRules.minMakingPercent : 5}
                        max={newMetalType === 'gold' ? priceRules.maxMakingPercent : 25}
                        value={newMakingPct}
                        onChange={(e) => setNewMakingPct(parseFloat(e.target.value) || 13)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Wastage (%)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="10"
                        value={newWastagePct}
                        onChange={(e) => setNewWastagePct(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Stone Value (₹)</label>
                      <input
                        type="number"
                        step="100"
                        min="0"
                        value={newStoneCharge}
                        onChange={(e) => setNewStoneCharge(parseInt(e.target.value, 10) || 0)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
                    <span className="text-[var(--muted)]">Calculated Live Storefront Price</span>
                    <strong className="text-lg font-bold text-[var(--rose)] tabular-nums">
                      {formatINR(liveStepPreview)}
                    </strong>
                  </div>
                </div>
              )}

              {uploadStep === 4 && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)] block">BIS Laser HUID Code *</label>
                    <input
                      type="text"
                      value={newHuid}
                      onChange={(e) => setNewHuid(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono"
                    />
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                    <span className="font-semibold text-[var(--ink)] block">Studio Photography</span>
                    <p className="text-[var(--muted)]">
                      Category-matched high-resolution studio asset is automatically attached for {CATEGORY_LABELS[newCategorySlug]}.
                    </p>
                  </div>
                </div>
              )}

              {uploadStep === 5 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Initial Ready Stock (Units)</label>
                      <input
                        type="number"
                        min="1"
                        value={newStock}
                        onChange={(e) => setNewStock(parseInt(e.target.value, 10) || 1)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Dispatch SLA</label>
                      <div className="px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-medium text-[var(--ink)]">
                        Insured Transit · 48 Hours
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {uploadStep === 6 && (
                <div className="space-y-3 p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Title</span>
                    <strong className="text-[var(--ink)]">{newTitle || 'Untitled Design'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Category &amp; Purity</span>
                    <strong className="text-[var(--ink)]">
                      {CATEGORY_LABELS[newCategorySlug]} ·{' '}
                      {newMetalType === 'silver' ? `${newSilverPurity} Silver` : `${newKarat} ${newColour} gold`}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Net Weight &amp; HUID</span>
                    <strong className="font-mono text-[var(--ink)]">
                      {newWeight}g · {newHuid}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Stock Quantity</span>
                    <strong className="tabular-nums text-[var(--ink)]">{newStock} units</strong>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[var(--line)]">
                    <span className="font-semibold text-[var(--ink)]">Live Storefront Price</span>
                    <strong className="text-base font-bold text-[var(--rose)] tabular-nums">
                      {formatINR(liveStepPreview)}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 p-5 border-t border-[var(--line)] bg-[var(--paper)] text-xs">
              <button
                type="button"
                onClick={() => (uploadStep > 1 ? setUploadStep(uploadStep - 1) : setShowAddModal(false))}
                className="px-4 py-2 rounded-xl border border-[var(--line)] bg-white font-semibold flex items-center gap-1.5"
              >
                {uploadStep > 1 && <ArrowLeft className="w-3.5 h-3.5" />}
                <span>{uploadStep > 1 ? 'Previous' : 'Cancel'}</span>
              </button>

              {uploadStep < 6 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (uploadStep === 1 && !newTitle.trim()) {
                      showToast('Please enter a design title first.');
                      return;
                    }
                    setUploadStep(uploadStep + 1);
                  }}
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-1.5"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublishProduct}
                  className="px-5 py-2 rounded-xl bg-[var(--rose)] text-white font-semibold hover:opacity-90 transition-opacity"
                >
                  Publish to Live Storefront
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Send Quote Modal */}
      {quotingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[var(--line)] shadow-2xl p-6 space-y-4 text-xs">
            <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
              Send Custom Quote ({quotingId})
            </h3>
            <form onSubmit={handleSendQuote} className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Quoted All-Inclusive Amount (₹)</label>
                <input
                  type="number"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Message to Buyer</label>
                <textarea
                  rows={3}
                  value={quoteReply}
                  onChange={(e) => setQuoteReply(e.target.value)}
                  placeholder="Confirm weight, delivery timeline, and complimentary engraving..."
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuotingId(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)]"
                >
                  Submit Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VendorPortalPage() {
  return (
    <PortalGuard
      allowedRoles={['vendor', 'vendor_staff', 'admin', 'super_admin']}
      portalTitle="Suwarna Setu Seller Workspace"
      portalDescription="Sign in with your verified jeweller or vendor staff account to manage live gold & silver listings, reply to buyer RFQs, dispatch orders, and track payouts."
      quickDemoRole="vendor"
      quickDemoLabel="Sign In as Verified Seller (Zaveri & Sons)"
    >
      <VendorDashboardContent />
    </PortalGuard>
  );
}
