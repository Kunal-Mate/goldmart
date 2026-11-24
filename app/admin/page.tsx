'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Store,
  ShoppingBag,
  MessageSquare,
  History,
  Wallet,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Scale,
  TrendingUp,
  PanelLeftClose,
  PanelLeftOpen,
  AlertTriangle,
  Download,
  X,
  SlidersHorizontal,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  useMarketplace,
  OrderRecord,
  OrderLifecycleStage,
} from '../../lib/context/marketplace-context';
import { Karat, formatINR } from '../../lib/pricing';
import { SilverPurity } from '../../lib/data/mock-catalog';
import { PortalGuard } from '../../components/PortalGuard';

type AdminTab =
  | 'overview'
  | 'vendors'
  | 'products'
  | 'orders'
  | 'settlements'
  | 'rfqs'
  | 'audit';

type DateRange = 'Today' | '7D' | '30D' | '90D';

const RANGE_MULTIPLIER: Record<DateRange, number> = {
  Today: 1,
  '7D': 6.4,
  '30D': 24.8,
  '90D': 71.2,
};

const LIFECYCLE_LABELS: Record<OrderLifecycleStage, string> = {
  confirmed: 'Confirmed',
  vendor_accepted: 'Vendor Accepted',
  packing: 'Packing & HUID',
  shipped: 'Shipped',
  delivered: 'Delivered',
  return_requested: 'Return Requested',
  refunded: 'Refunded',
};

function AdminDashboardContent() {
  const {
    currentUser,
    goldRates,
    silverRates,
    rateUpdatedAt,
    feedHealth,
    updateGoldRate,
    updateSilverRate,
    products,
    computeProductPrice,
    toggleProductStatus,
    vendorsList,
    reviewVendorKyc,
    ordersQueue,
    dispatchOrderToAgent,
    recordPurityCheck,
    advanceOrderLifecycle,
    approveSettlementBatch,
    markSettlementPaid,
    rfqInquiries,
    auditLog,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange>('30D');
  const [searchQuery, setSearchQuery] = useState('');
  const [productFilter, setProductFilter] = useState<'all' | 'gold' | 'silver'>('all');
  const [orderStageFilter, setOrderStageFilter] = useState<'all' | OrderLifecycleStage>('all');

  // Two-Pane Vendor KYC inspector
  const [selectedVendorId, setSelectedVendorId] = useState<string>(
    vendorsList.find((v) => v.status === 'pending')?.id || vendorsList[0]?.id || 'v-01'
  );
  const [kycNote, setKycNote] = useState('');

  // Slide-over Order Detail Drawer
  const [drawerOrderId, setDrawerOrderId] = useState<string | null>(null);

  // Purity scale check modal state
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [measuredWeight, setMeasuredWeight] = useState<number>(1.385);

  // Quick Rate Override Modal
  const [showRateModal, setShowRateModal] = useState(false);
  const [overrideMetal, setOverrideMetal] = useState<'gold' | 'silver'>('gold');
  const [overrideKarat, setOverrideKarat] = useState<Karat>('22K');
  const [overrideSilver, setOverrideSilver] = useState<SilverPurity>('999');
  const [overrideValue, setOverrideValue] = useState<number>(goldRates['22K']);
  const [overrideReason, setOverrideReason] = useState('IBJA afternoon benchmark sync');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOrderId(null);
        setCheckingOrderId(null);
        setShowRateModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pendingVendorsCount = vendorsList.filter(
    (v) => v.status === 'pending' || v.status === 'changes_requested'
  ).length;
  const awaitingPurityCount = ordersQueue.filter((o) => o.status !== 'purity_verified').length;
  const openRfqCount = rfqInquiries.filter((r) => r.status === 'open').length;
  const pendingSettlementOrders = ordersQueue.filter((o) => o.settlementStatus === 'pending').length;
  const totalNeedsApproval = pendingVendorsCount + awaitingPurityCount;

  const selectedVendor =
    vendorsList.find((v) => v.id === selectedVendorId) || vendorsList[0];

  const drawerOrder: OrderRecord | null =
    ordersQueue.find((o) => o.id === drawerOrderId) || null;

  // KPI metrics scaled by selected dateRange
  const kpiStats = useMemo(() => {
    const mult = RANGE_MULTIPLIER[dateRange];
    const baseGmv = ordersQueue.reduce((s, o) => s + o.totalAmount, 0);
    const gmv = Math.round(baseGmv * mult);
    const refunds = Math.round(ordersQueue.reduce((s, o) => s + o.refundAmount, 0) * mult);
    const netSales = gmv - refunds;
    const ordersCount = Math.max(ordersQueue.length, Math.round(ordersQueue.length * mult));
    const commission = Math.round(
      ordersQueue.reduce((s, o) => s + o.commissionAmount, 0) * mult
    );
    const activeVendors = vendorsList.filter((v) => v.status === 'approved').length;
    const conversion = dateRange === 'Today' ? '3.4%' : dateRange === '7D' ? '3.8%' : '4.1%';
    return { gmv, netSales, ordersCount, commission, activeVendors, conversion };
  }, [dateRange, ordersQueue, vendorsList]);

  // Per-vendor settlement ledger
  const settlementBatches = useMemo(() => {
    const map = new Map<
      string,
      {
        vendorName: string;
        ordersCount: number;
        grossINR: number;
        commissionINR: number;
        refundINR: number;
        netPayableINR: number;
        status: 'pending' | 'approved' | 'paid';
      }
    >();

    for (const ord of ordersQueue) {
      const existing = map.get(ord.vendorName) || {
        vendorName: ord.vendorName,
        ordersCount: 0,
        grossINR: 0,
        commissionINR: 0,
        refundINR: 0,
        netPayableINR: 0,
        status: ord.settlementStatus,
      };
      existing.ordersCount += 1;
      existing.grossINR += ord.totalAmount;
      existing.commissionINR += ord.commissionAmount;
      existing.refundINR += ord.refundAmount;
      existing.netPayableINR += ord.totalAmount - ord.commissionAmount - ord.refundAmount;
      if (ord.settlementStatus === 'pending') existing.status = 'pending';
      else if (ord.settlementStatus === 'approved' && existing.status === 'paid') {
        existing.status = 'approved';
      }
      map.set(ord.vendorName, existing);
    }
    return Array.from(map.values());
  }, [ordersQueue]);

  // Category breakdown from catalog
  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryName, (counts.get(p.categoryName) || 0) + 1);
    }
    const maxCount = Math.max(1, ...Array.from(counts.values()));
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count, pct: Math.round((count / maxCount) * 100) }))
      .slice(0, 5);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productFilter === 'gold' && p.metalType === 'silver') return false;
      if (productFilter === 'silver' && p.metalType !== 'silver') return false;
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
  }, [products, productFilter, searchQuery]);

  const filteredOrders = useMemo(() => {
    return ordersQueue.filter((o) => {
      if (orderStageFilter !== 'all' && o.lifecycleStage !== orderStageFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.vendorName.toLowerCase().includes(q) ||
          o.productTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ordersQueue, orderStageFilter, searchQuery]);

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

  const handleVendorDecision = (nextStatus: 'approved' | 'changes_requested' | 'rejected') => {
    if (!selectedVendor) return;
    if (nextStatus === 'rejected' && !kycNote.trim()) {
      showToast('Please enter a mandatory rejection reason in the compliance note.');
      return;
    }
    const defaultNote =
      nextStatus === 'approved'
        ? 'GSTIN, PAN & BIS Hallmarking licence verified.'
        : nextStatus === 'changes_requested'
        ? 'Please re-upload clearer BIS hallmarking certificate.'
        : kycNote.trim();
    reviewVendorKyc(selectedVendor.id, nextStatus, kycNote.trim() || defaultNote);
    setKycNote('');
  };

  const handleApplyRateOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideValue || overrideValue <= 0 || !overrideReason.trim()) {
      showToast('Rate and mandatory audit reason are required.');
      return;
    }
    if (overrideMetal === 'silver') {
      updateSilverRate(overrideSilver, overrideValue, overrideReason.trim());
    } else {
      updateGoldRate(overrideKarat, overrideValue, overrideReason.trim());
    }
    setShowRateModal(false);
  };

  const handleExportSettlements = () => {
    const rows = [
      ['Vendor', 'Orders', 'Gross INR', 'Commission INR', 'Refunds INR', 'Net Payable INR', 'Status'].join(','),
      ...settlementBatches.map((b) =>
        [
          `"${b.vendorName}"`,
          b.ordersCount,
          b.grossINR,
          b.commissionINR,
          b.refundINR,
          b.netPayableINR,
          b.status,
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'suwarna-setu-settlements.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported settlement batch report (CSV).');
  };

  const isFinanceOrSuper =
    currentUser?.role === 'finance_admin' ||
    currentUser?.role === 'admin' ||
    currentUser?.role === 'super_admin';

  const navGroups: {
    group: string;
    items: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[];
  }[] = [
    {
      group: 'Core',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'vendors', label: 'Vendor Verification', icon: Store, badge: pendingVendorsCount },
        { id: 'products', label: 'Products & HUID', icon: Package, badge: products.length },
      ],
    },
    {
      group: 'Operations',
      items: [
        { id: 'orders', label: 'Orders & Purity', icon: ShoppingBag, badge: awaitingPurityCount },
        { id: 'rfqs', label: 'Buyer RFQs', icon: MessageSquare, badge: openRfqCount },
      ],
    },
    {
      group: 'Finance & Risk',
      items: [
        { id: 'settlements', label: 'Finance & Payouts', icon: Wallet, badge: pendingSettlementOrders },
        { id: 'audit', label: 'Audit Logs', icon: History },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#111827] flex flex-col lg:flex-row">
      {/* Deep Navy Collapsible Sidebar (#1B2A41) */}
      <aside
        className={`bg-[#1B2A41] text-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-16 p-3' : 'w-full lg:w-64 p-5'
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-[#D4B062] block truncate">
                  Suwarna Setu Ops
                </span>
                <h2 className="font-serif text-xl font-bold text-white truncate">
                  Command Center
                </h2>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:inline-flex p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {navGroups.map((grp) => (
              <div key={grp.group} className="flex lg:flex-col gap-1 shrink-0">
                {!sidebarCollapsed && (
                  <span className="hidden lg:block px-3 text-[10px] font-semibold uppercase tracking-wider text-white/45 mb-1">
                    {grp.group}
                  </span>
                )}
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      title={item.label}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#A67C2E] text-white'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        {!sidebarCollapsed && <span>{item.label}</span>}
                      </span>
                      {!sidebarCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[10px] tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {!sidebarCollapsed && (
          <div className="hidden lg:block pt-5 border-t border-white/10 space-y-2.5">
            <Link
              href="/super-admin"
              className="w-full py-2 px-3 rounded-xl bg-[#A67C2E] text-white text-xs font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Super Admin Policy</span>
            </Link>
            <Link
              href="/"
              className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar (56px) */}
        <header className="h-auto lg:h-14 bg-white border-b border-[#E4E1DB] px-4 sm:px-6 py-2.5 lg:py-0 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders, vendors, SKUs, or HUID..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] focus:outline-none focus:border-[#A67C2E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3 py-1 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] flex items-center gap-3 tabular-nums">
              <span>
                22K Gold: <strong className="text-[#111827]">{formatINR(goldRates['22K'])}/g</strong>
              </span>
              <span className="text-[#E4E1DB]">|</span>
              <span>
                Silver 999: <strong className="text-[#111827]">{formatINR(silverRates['999'], true)}/g</strong>
              </span>
              <span className="hidden xl:inline text-[11px] text-[#15803D] font-medium">
                Feed {feedHealth}
              </span>
            </div>

            {totalNeedsApproval > 0 && (
              <button
                type="button"
                onClick={() =>
                  setActiveTab(pendingVendorsCount > 0 ? 'vendors' : 'orders')
                }
                className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/30 text-[#92400E] font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{totalNeedsApproval} Needs Approval</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Canvas */}
        <main className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto">
          {/* Page Header + Date Range Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#6B7280] flex items-center gap-1.5">
                <span>Suwarna Setu Ops</span>
                <span>/</span>
                <span className="font-semibold text-[#111827] capitalize">{activeTab}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111827] mt-0.5">
                {activeTab === 'overview' && 'Marketplace Operations Overview'}
                {activeTab === 'vendors' && 'Vendor KYC & Onboarding Review'}
                {activeTab === 'products' && 'Product Moderation & BIS HUID Registry'}
                {activeTab === 'orders' && 'Orders, Lifecycle & Purity Scale Audit'}
                {activeTab === 'settlements' && 'Finance & Vendor Settlements'}
                {activeTab === 'rfqs' && 'Buyer RFQs & Custom Quotes'}
                {activeTab === 'audit' && 'Immutable Regulatory Audit Log'}
              </h1>
            </div>

            {activeTab === 'overview' && (
              <div className="inline-flex rounded-xl border border-[#E4E1DB] bg-white p-1 text-xs font-semibold self-start">
                {(['Today', '7D', '30D', '90D'] as DateRange[]).map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setDateRange(range)}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      dateRange === range
                        ? 'bg-[#1B2A41] text-white'
                        : 'text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Action Strip */}
              <div className="bg-white rounded-xl border border-[#E4E1DB] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-[#111827] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#A67C2E]" />
                  <span>Action Queue</span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('vendors')}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] hover:border-[#A67C2E] font-medium tabular-nums"
                  >
                    Vendor KYC Pending: <strong>{pendingVendorsCount}</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] hover:border-[#A67C2E] font-medium tabular-nums"
                  >
                    Scale Checks Due: <strong>{awaitingPurityCount}</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rfqs')}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] hover:border-[#A67C2E] font-medium tabular-nums"
                  >
                    Open RFQs: <strong>{openRfqCount}</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settlements')}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] hover:border-[#A67C2E] font-medium tabular-nums"
                  >
                    Pending Payout Batches: <strong>{pendingSettlementOrders}</strong>
                  </button>
                </div>
              </div>

              {/* 6-Card KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: `GMV (${dateRange})`, val: formatINR(kpiStats.gmv), sub: '+14.2% vs prior' },
                  { label: 'Net Sales', val: formatINR(kpiStats.netSales), sub: 'After variance refunds' },
                  { label: 'Total Orders', val: String(kpiStats.ordersCount), sub: 'Insured shipments' },
                  { label: 'Commission Rev', val: formatINR(kpiStats.commission), sub: 'On making fees' },
                  { label: 'Active Vendors', val: `${kpiStats.activeVendors} Verified`, sub: `${pendingVendorsCount} in review` },
                  { label: 'Conversion Rate', val: kpiStats.conversion, sub: 'Price lock to pay' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-xl border border-[#E4E1DB] p-4 space-y-1"
                  >
                    <span className="text-[11px] font-medium text-[#6B7280] block">{kpi.label}</span>
                    <div className="text-xl font-bold text-[#111827] tabular-nums">{kpi.val}</div>
                    <span className="text-[11px] text-[#15803D] font-medium block">{kpi.sub}</span>
                  </div>
                ))}
              </div>

              {/* Charts + Live Rate Panel */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 bg-white rounded-xl border border-[#E4E1DB] p-5 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-bold text-[#111827]">
                      Category Mix &amp; Fulfilment Breakdown
                    </h3>
                    <span className="text-[11px] text-[#6B7280] tabular-nums">
                      {products.length} total SKUs
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    {categoryBreakdown.map((cat) => (
                      <div key={cat.name} className="space-y-1">
                        <div className="flex justify-between font-medium">
                          <span>{cat.name}</span>
                          <span className="tabular-nums text-[#6B7280]">{cat.count} SKUs</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F6F5F2] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1B2A41]"
                            style={{ width: `${cat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 bg-white rounded-xl border border-[#E4E1DB] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#111827]">
                        Live Bullion Rate Panel
                      </h3>
                      <span className="text-[11px] text-[#6B7280]">Updated {rateUpdatedAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOverrideValue(goldRates[overrideKarat]);
                        setShowRateModal(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#1B2A41] text-white text-xs font-semibold hover:bg-[#A67C2E] transition-colors flex items-center gap-1.5"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Override</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {(['24K', '22K', '18K', '14K'] as Karat[]).map((k) => (
                      <div key={k} className="p-3 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB]">
                        <span className="text-[11px] text-[#6B7280] block">{k} Gold</span>
                        <strong className="text-sm font-bold tabular-nums">{formatINR(goldRates[k])}/g</strong>
                      </div>
                    ))}
                    {(['999', '925'] as SilverPurity[]).map((sp) => (
                      <div key={sp} className="p-3 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB]">
                        <span className="text-[11px] text-[#6B7280] block">Silver {sp}</span>
                        <strong className="text-sm font-bold tabular-nums">
                          {formatINR(silverRates[sp], true)}/g
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TWO-PANE VENDOR VERIFICATION */}
          {activeTab === 'vendors' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Vendor Queue */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-[#E4E1DB] overflow-hidden divide-y divide-[#E4E1DB]">
                <div className="p-4 bg-[#F6F5F2]/60 font-semibold text-xs text-[#6B7280]">
                  Applicant &amp; Verified Jewellers ({vendorsList.length})
                </div>
                {vendorsList.map((v) => {
                  const active = selectedVendor?.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVendorId(v.id)}
                      className={`w-full p-4 text-left transition-colors flex items-start justify-between gap-3 text-xs ${
                        active ? 'bg-[#F6F5F2] border-l-4 border-l-[#A67C2E]' : 'hover:bg-[#F6F5F2]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#111827] truncate">{v.name}</div>
                        <div className="text-[11px] text-[#6B7280]">
                          {v.city} · Applied {v.appliedDate}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold capitalize shrink-0 ${
                          v.status === 'approved'
                            ? 'bg-emerald-50 text-[#15803D]'
                            : v.status === 'rejected'
                            ? 'bg-red-50 text-[#B91C1C]'
                            : 'bg-amber-50 text-[#B45309]'
                        }`}
                      >
                        {v.status.replace('_', ' ')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Two-Pane KYC Detail Inspector */}
              {selectedVendor && (
                <div className="lg:col-span-7 bg-white rounded-xl border border-[#E4E1DB] p-6 space-y-5 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E4E1DB]">
                    <div>
                      <span className="text-[11px] font-semibold text-[#A67C2E] block">
                        KYC &amp; Hallmarking Dossier
                      </span>
                      <h2 className="font-serif text-2xl font-bold text-[#111827]">
                        {selectedVendor.name}
                      </h2>
                      <p className="text-[#6B7280] mt-0.5">
                        {selectedVendor.city} · {selectedVendor.email} · {selectedVendor.phone}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB] font-semibold capitalize">
                      {selectedVendor.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB]">
                      <span className="text-[11px] text-[#6B7280] block">GSTIN</span>
                      <strong className="font-mono text-[#111827]">{selectedVendor.gstin}</strong>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB]">
                      <span className="text-[11px] text-[#6B7280] block">PAN Number</span>
                      <strong className="font-mono text-[#111827]">{selectedVendor.pan}</strong>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#F6F5F2] border border-[#E4E1DB]">
                      <span className="text-[11px] text-[#6B7280] block">BIS Licence</span>
                      <strong className="font-mono text-[#A67C2E]">{selectedVendor.bisLicense}</strong>
                    </div>
                  </div>

                  <div className="space-y-2 p-4 rounded-xl bg-[#F6F5F2] border border-[#E4E1DB]">
                    <strong className="text-[#111827] block">Compliance Checklist</strong>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 text-[#15803D]">
                        <ShieldCheck className="w-4 h-4" /> GSTIN Format &amp; Active Filing Verified
                      </span>
                      <span className="flex items-center gap-1.5 text-[#15803D]">
                        <ShieldCheck className="w-4 h-4" /> BIS Assay &amp; HUID Registration Valid
                      </span>
                      <span className="flex items-center gap-1.5 text-[#111827]">
                        <CheckCircle2 className="w-4 h-4 text-[#A67C2E]" /> Bank Mandate &amp; Penny Drop Ready
                      </span>
                      <span className="flex items-center gap-1.5 text-[#111827]">
                        <CheckCircle2 className="w-4 h-4 text-[#A67C2E]" /> SLA: 48h Insured Dispatch Signed
                      </span>
                    </div>
                  </div>

                  {selectedVendor.reviewNote && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[#92400E]">
                      <strong>Last Review Note:</strong> {selectedVendor.reviewNote}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="font-semibold text-[#111827] block">
                      Review / Compliance Note (Mandatory for Rejection)
                    </label>
                    <textarea
                      rows={2}
                      value={kycNote}
                      onChange={(e) => setKycNote(e.target.value)}
                      placeholder="Add verification note, requested document clarification, or rejection reason..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E4E1DB] bg-[#F6F5F2]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleVendorDecision('rejected')}
                      className="px-4 py-2 rounded-xl border border-red-200 text-[#B91C1C] font-semibold hover:bg-red-50 flex items-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVendorDecision('changes_requested')}
                      className="px-4 py-2 rounded-xl border border-amber-300 text-[#B45309] font-semibold hover:bg-amber-50"
                    >
                      Request Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVendorDecision('approved')}
                      className="px-4 py-2 rounded-xl bg-[#15803D] text-white font-semibold hover:opacity-90 flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Seller</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-xl border border-[#E4E1DB] overflow-hidden">
              <div className="p-4 border-b border-[#E4E1DB] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  {(['all', 'gold', 'silver'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setProductFilter(f)}
                      className={`px-3 py-1.5 rounded-lg font-semibold capitalize ${
                        productFilter === f
                          ? 'bg-[#1B2A41] text-white'
                          : 'bg-[#F6F5F2] text-[#6B7280]'
                      }`}
                    >
                      {f === 'all' ? 'All Metals' : `${f} Only`}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {filteredProducts.length} SKUs displayed
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F5F2] text-[#6B7280] font-semibold border-b border-[#E4E1DB]">
                    <tr>
                      <th className="p-3.5">Piece</th>
                      <th className="p-3.5">Purity</th>
                      <th className="p-3.5 text-right">Weight (g)</th>
                      <th className="p-3.5">BIS HUID</th>
                      <th className="p-3.5">Vendor</th>
                      <th className="p-3.5 text-right">Live Price</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1DB]">
                    {filteredProducts.map((p) => {
                      const price = computeProductPrice(p);
                      const isPaused = p.status === 'paused';
                      return (
                        <tr key={p.id} className="hover:bg-[#F6F5F2]/60">
                          <td className="p-3.5 flex items-center gap-3">
                            <img
                              src={p.images[0]}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-[#E4E1DB] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-[#111827] truncate max-w-[200px]">
                                {p.title}
                              </div>
                              <div className="text-[11px] text-[#6B7280]">{p.categoryName}</div>
                            </div>
                          </td>
                          <td className="p-3.5 font-semibold">
                            {p.metalType === 'silver' ? `${p.silverPurity || '999'} Silver` : p.karat}
                          </td>
                          <td className="p-3.5 text-right font-mono tabular-nums">{p.netWeightG.toFixed(3)}</td>
                          <td className="p-3.5 font-mono text-[#A67C2E]">{p.huid}</td>
                          <td className="p-3.5 text-[#6B7280]">{p.vendorName}</td>
                          <td className="p-3.5 text-right font-bold tabular-nums">{formatINR(price.totalDisplay)}</td>
                          <td className="p-3.5">
                            <span className={`font-semibold ${isPaused ? 'text-[#B45309]' : 'text-[#15803D]'}`}>
                              {isPaused ? 'Paused' : 'Active'}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleProductStatus(p.id)}
                              className="px-3 py-1 rounded-lg border border-[#E4E1DB] hover:border-[#A67C2E] font-semibold"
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

          {/* TAB: ORDERS & PURITY (WITH SLIDE-OVER DRAWER) */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-xl border border-[#E4E1DB] overflow-hidden">
              <div className="p-4 border-b border-[#E4E1DB] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={orderStageFilter}
                    onChange={(e) => setOrderStageFilter(e.target.value as 'all' | OrderLifecycleStage)}
                    className="px-3 py-1.5 rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] font-semibold"
                  >
                    <option value="all">All Lifecycle Stages</option>
                    {Object.entries(LIFECYCLE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[#6B7280] tabular-nums">
                  Click any order to open detail drawer
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F5F2] text-[#6B7280] font-semibold border-b border-[#E4E1DB]">
                    <tr>
                      <th className="p-3.5">Order ID</th>
                      <th className="p-3.5">Customer &amp; City</th>
                      <th className="p-3.5">Vendor</th>
                      <th className="p-3.5 text-right">Declared / Measured</th>
                      <th className="p-3.5 text-right">Auto-Refund</th>
                      <th className="p-3.5">Lifecycle</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1DB]">
                    {filteredOrders.map((ord) => (
                      <tr
                        key={ord.id}
                        onClick={() => setDrawerOrderId(ord.id)}
                        className="hover:bg-[#F6F5F2]/70 cursor-pointer transition-colors"
                      >
                        <td className="p-3.5 font-mono font-bold text-[#1B2A41]">{ord.id}</td>
                        <td className="p-3.5">
                          <div className="font-semibold text-[#111827]">{ord.customer}</div>
                          <div className="text-[11px] text-[#6B7280]">{ord.city || 'Mumbai'}</div>
                        </td>
                        <td className="p-3.5 text-[#6B7280]">{ord.vendorName}</td>
                        <td className="p-3.5 text-right font-mono tabular-nums">
                          {ord.declaredWeightG.toFixed(3)}g /{' '}
                          {ord.actualWeightG !== null ? `${ord.actualWeightG.toFixed(3)}g` : 'Pending'}
                        </td>
                        <td className="p-3.5 text-right font-bold tabular-nums text-[#15803D]">
                          {ord.refundAmount > 0 ? formatINR(ord.refundAmount, true) : '₹0.00'}
                        </td>
                        <td className="p-3.5 font-semibold capitalize">
                          {LIFECYCLE_LABELS[ord.lifecycleStage]}
                        </td>
                        <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          {ord.status !== 'purity_verified' ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPurityModal(ord.id, ord.declaredWeightG)}
                              className="px-3 py-1.5 rounded-lg bg-[#1B2A41] text-white font-semibold hover:bg-[#A67C2E]"
                            >
                              Record Scale Check
                            </button>
                          ) : (
                            <span className="text-[#15803D] font-semibold">Purity Settled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: FINANCE & SETTLEMENTS */}
          {activeTab === 'settlements' && (
            <div className="bg-white rounded-xl border border-[#E4E1DB] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E1DB]">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#111827]">
                    Vendor Payout Batches &amp; Reconciliation
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Approve verified order batches and export NEFT/IMPS settlement statements.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportSettlements}
                  className="px-4 py-2 rounded-xl border border-[#E4E1DB] text-xs font-semibold hover:border-[#1B2A41] flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>

              {!isFinanceOrSuper ? (
                <div className="p-6 rounded-xl bg-[#F6F5F2] border border-[#E4E1DB] text-xs text-[#6B7280]">
                  Settlement approval requires <strong className="text-[#111827]">Finance Admin</strong>,{' '}
                  <strong className="text-[#111827]">Ops Admin</strong>, or{' '}
                  <strong className="text-[#111827]">Super Admin</strong> role.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F6F5F2] text-[#6B7280] font-semibold border-b border-[#E4E1DB]">
                      <tr>
                        <th className="p-3.5">Vendor</th>
                        <th className="p-3.5 text-right">Orders</th>
                        <th className="p-3.5 text-right">Gross Value</th>
                        <th className="p-3.5 text-right">Commission</th>
                        <th className="p-3.5 text-right">Variance Refunds</th>
                        <th className="p-3.5 text-right">Net Payable</th>
                        <th className="p-3.5">Batch Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E1DB] tabular-nums">
                      {settlementBatches.map((batch) => (
                        <tr key={batch.vendorName}>
                          <td className="p-3.5 font-semibold text-[#111827]">{batch.vendorName}</td>
                          <td className="p-3.5 text-right">{batch.ordersCount}</td>
                          <td className="p-3.5 text-right">{formatINR(batch.grossINR)}</td>
                          <td className="p-3.5 text-right text-[#6B7280]">
                            -{formatINR(batch.commissionINR)}
                          </td>
                          <td className="p-3.5 text-right text-[#6B7280]">
                            -{formatINR(batch.refundINR, true)}
                          </td>
                          <td className="p-3.5 text-right font-bold text-[#15803D]">
                            {formatINR(batch.netPayableINR, true)}
                          </td>
                          <td className="p-3.5 capitalize font-semibold">{batch.status}</td>
                          <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                            {batch.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => approveSettlementBatch(batch.vendorName)}
                                className="px-3 py-1.5 rounded-lg bg-[#1B2A41] text-white font-semibold hover:bg-[#A67C2E]"
                              >
                                Approve Batch
                              </button>
                            )}
                            {batch.status !== 'paid' && (
                              <button
                                type="button"
                                onClick={() => markSettlementPaid(batch.vendorName)}
                                className="px-3 py-1.5 rounded-lg bg-[#15803D] text-white font-semibold hover:opacity-90"
                              >
                                Mark Paid
                              </button>
                            )}
                            {batch.status === 'paid' && (
                              <span className="text-[#15803D] font-semibold">Settled</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB: RFQS */}
          {activeTab === 'rfqs' && (
            <div className="bg-white rounded-xl border border-[#E4E1DB] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F5F2] text-[#6B7280] font-semibold border-b border-[#E4E1DB]">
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
                  <tbody className="divide-y divide-[#E4E1DB]">
                    {rfqInquiries.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3.5 font-mono font-bold text-[#A67C2E]">{r.id}</td>
                        <td className="p-3.5">{r.buyerName} ({r.buyerCity})</td>
                        <td className="p-3.5">{r.productTitle} · {r.desiredWeightG}g {r.karat} × {r.quantity}</td>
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
            <div className="bg-white rounded-xl border border-[#E4E1DB] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F6F5F2] text-[#6B7280] font-semibold border-b border-[#E4E1DB]">
                    <tr>
                      <th className="p-3.5">Timestamp</th>
                      <th className="p-3.5">Actor</th>
                      <th className="p-3.5">Action</th>
                      <th className="p-3.5">Target</th>
                      <th className="p-3.5">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E1DB]">
                    {auditLog.map((entry) => (
                      <tr key={entry.id}>
                        <td className="p-3.5 font-mono text-[11px] text-[#6B7280] tabular-nums">
                          {new Date(entry.timestamp).toLocaleString('en-IN')}
                        </td>
                        <td className="p-3.5 font-semibold">
                          {entry.actorName} ({entry.actorRole})
                        </td>
                        <td className="p-3.5 font-mono text-[#A67C2E]">{entry.action}</td>
                        <td className="p-3.5 font-medium">{entry.target}</td>
                        <td className="p-3.5 text-[#6B7280]">{entry.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Slide-Over Order Detail Drawer */}
      {drawerOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45"
          onClick={() => setDrawerOrderId(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E4E1DB] flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-5 text-xs">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E4E1DB]">
                <div>
                  <span className="font-mono font-bold text-[#A67C2E] block">{drawerOrder.id}</span>
                  <h3 className="font-serif text-xl font-bold text-[#111827] mt-0.5">
                    {drawerOrder.productTitle}
                  </h3>
                  <span className="text-[#6B7280]">
                    {drawerOrder.customer} · {drawerOrder.city || 'Mumbai'} · HUID {drawerOrder.huid}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOrderId(null)}
                  className="p-1.5 rounded-lg hover:bg-[#F6F5F2] text-[#6B7280]"
                  aria-label="Close drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#F6F5F2]">
                  <span className="text-[11px] text-[#6B7280] block">Order Value</span>
                  <strong className="text-sm font-bold tabular-nums">
                    {formatINR(drawerOrder.totalAmount)}
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-[#F6F5F2]">
                  <span className="text-[11px] text-[#6B7280] block">Declared / Measured</span>
                  <strong className="text-sm font-mono tabular-nums">
                    {drawerOrder.declaredWeightG}g /{' '}
                    {drawerOrder.actualWeightG !== null ? `${drawerOrder.actualWeightG}g` : 'Pending'}
                  </strong>
                </div>
              </div>

              <div className="space-y-2">
                <strong className="text-[#111827] block">Lifecycle Progression</strong>
                <div className="flex flex-wrap gap-1.5">
                  {(['confirmed', 'vendor_accepted', 'packing', 'shipped', 'delivered'] as OrderLifecycleStage[]).map(
                    (stage) => (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => advanceOrderLifecycle(drawerOrder.id, stage)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                          drawerOrder.lifecycleStage === stage
                            ? 'bg-[#1B2A41] text-white border-[#1B2A41]'
                            : 'bg-[#F6F5F2] text-[#6B7280] border-[#E4E1DB] hover:border-[#A67C2E]'
                        }`}
                      >
                        {LIFECYCLE_LABELS[stage]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F6F5F2] border border-[#E4E1DB] space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Assigned Purity Agent</span>
                  <strong className="text-[#111827]">{drawerOrder.agent}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Auto-Refund Settled</span>
                  <strong className="text-[#15803D] tabular-nums">
                    {formatINR(drawerOrder.refundAmount, true)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Settlement Status</span>
                  <strong className="capitalize">{drawerOrder.settlementStatus}</strong>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-[#E4E1DB] bg-[#F6F5F2] flex flex-wrap justify-between gap-2 text-xs">
              {drawerOrder.status === 'pending_dispatch' && (
                <button
                  type="button"
                  onClick={() => dispatchOrderToAgent(drawerOrder.id)}
                  className="px-3.5 py-2 rounded-lg border border-[#E4E1DB] bg-white font-semibold"
                >
                  Assign Purity Agent
                </button>
              )}
              {drawerOrder.status !== 'purity_verified' && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOrderId(null);
                    handleOpenPurityModal(drawerOrder.id, drawerOrder.declaredWeightG);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#1B2A41] text-white font-semibold hover:bg-[#A67C2E]"
                >
                  Record Scale Weight
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scale Purity Check Modal */}
      {checkingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#E4E1DB] shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#A67C2E]" />
              <h3 className="font-serif text-xl font-bold text-[#111827]">
                Record Purity Scale Weight ({checkingOrderId})
              </h3>
            </div>
            <p className="text-[#6B7280]">
              Enter verified assay scale weight in grams. Any shortfall triggers an automatic proportional refund.
            </p>
            <form onSubmit={handleSubmitPurity} className="space-y-4">
              <div className="space-y-1">
                <label className="font-semibold text-[#111827] block">Measured Weight (grams)</label>
                <input
                  type="number"
                  step="0.001"
                  value={measuredWeight}
                  onChange={(e) => setMeasuredWeight(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E1DB] bg-[#F6F5F2] font-mono font-bold text-sm tabular-nums"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCheckingOrderId(null)}
                  className="px-4 py-2 rounded-xl border border-[#E4E1DB] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1B2A41] text-white font-semibold hover:bg-[#A67C2E]"
                >
                  Verify &amp; Settle Variance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Bullion Rate Override Modal */}
      {showRateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#E4E1DB] shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#111827]">
                Override Spot Bullion Rate
              </h3>
              <button
                type="button"
                onClick={() => setShowRateModal(false)}
                className="p-1 text-[#6B7280]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="inline-flex rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] p-1 font-semibold">
              <button
                type="button"
                onClick={() => {
                  setOverrideMetal('gold');
                  setOverrideValue(goldRates[overrideKarat]);
                }}
                className={`px-3 py-1 rounded-md ${
                  overrideMetal === 'gold' ? 'bg-[#1B2A41] text-white' : 'text-[#6B7280]'
                }`}
              >
                Gold
              </button>
              <button
                type="button"
                onClick={() => {
                  setOverrideMetal('silver');
                  setOverrideValue(silverRates[overrideSilver]);
                }}
                className={`px-3 py-1 rounded-md ${
                  overrideMetal === 'silver' ? 'bg-[#1B2A41] text-white' : 'text-[#6B7280]'
                }`}
              >
                Silver
              </button>
            </div>

            <form onSubmit={handleApplyRateOverride} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Purity</label>
                  {overrideMetal === 'gold' ? (
                    <select
                      value={overrideKarat}
                      onChange={(e) => {
                        const k = e.target.value as Karat;
                        setOverrideKarat(k);
                        setOverrideValue(goldRates[k]);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] font-semibold"
                    >
                      {(['24K', '22K', '18K', '14K'] as Karat[]).map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      value={overrideSilver}
                      onChange={(e) => {
                        const s = e.target.value as SilverPurity;
                        setOverrideSilver(s);
                        setOverrideValue(silverRates[s]);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] font-semibold"
                    >
                      <option value="999">Silver 999</option>
                      <option value="925">Silver 925</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="font-semibold block mb-1">New Rate (₹/g)</label>
                  <input
                    type="number"
                    step={overrideMetal === 'silver' ? '0.1' : '1'}
                    value={overrideValue}
                    onChange={(e) => setOverrideValue(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E4E1DB] bg-[#F6F5F2] font-bold tabular-nums"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Mandatory Audit Reason</label>
                <input
                  type="text"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E4E1DB] bg-[#F6F5F2]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRateModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E4E1DB] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1B2A41] text-white font-semibold hover:bg-[#A67C2E]"
                >
                  Apply &amp; Log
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
      allowedRoles={['admin', 'super_admin', 'agent', 'finance_admin']}
      portalTitle="Suwarna Setu Operations & Finance Console"
      portalDescription="Sign in as an Operations Admin, Finance Admin, Purity Agent, or Super Admin to verify sellers, audit purity scale checks, and approve payouts."
      quickDemoRole="admin"
      quickDemoLabel="Sign In as Operations Admin (Meera Krishnan)"
    >
      <AdminDashboardContent />
    </PortalGuard>
  );
}
