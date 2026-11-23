'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  TrendingUp,
  SlidersHorizontal,
  Package,
  Store,
  ShoppingBag,
  Scale,
  ShieldCheck,
  History,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  RefreshCw,
  Eye,
  Settings,
  ExternalLink,
  ChevronRight,
  FileText,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { Karat, formatINR, calculateWeightVarianceRefund } from '../../lib/pricing';

export default function AdminDashboardPage() {
  const {
    goldRates,
    updateGoldRate,
    rateOverrideLog,
    priceRules,
    updatePriceRules,
    products,
    showToast,
  } = useMarketplace();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<
    'overview' | 'rates' | 'products' | 'vendors' | 'orders' | 'purity' | 'audit'
  >('overview');

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');

  // Quick Rate Override Modal State
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideKarat, setOverrideKarat] = useState<Karat>('18K');
  const [overrideRate, setOverrideRate] = useState<number>(goldRates['18K']);
  const [overrideReason, setOverrideReason] = useState('Afternoon IBJA fix calibration');

  // Price Rules editing
  const [makingPct, setMakingPct] = useState<number>(priceRules.makingChargePercent);
  const [gstGold, setGstGold] = useState<number>(priceRules.gstGoldPercent);
  const [gstMaking, setGstMaking] = useState<number>(priceRules.gstMakingPercent);
  const [alt18Mode, setAlt18Mode] = useState<boolean>(priceRules.isAlternative18Gst);

  // Vendor KYC state for demonstration
  const [vendorsList, setVendorsList] = useState([
    {
      id: 'v-01',
      name: 'Zaveri & Sons Jewellers',
      city: 'Mumbai',
      gstin: '27AABCZ1234F1Z1',
      pan: 'AABCZ1234F',
      bisLicense: 'BIS-HM-MH-2024-001',
      status: 'approved',
      itemsListed: 12,
      appliedDate: '15 Nov 2026',
    },
    {
      id: 'v-02',
      name: 'Heritage Gold Crafts',
      city: 'Pune',
      gstin: '27BBBCZ5678F1Z2',
      pan: 'BBBCZ5678F',
      bisLicense: 'BIS-HM-MH-2024-002',
      status: 'approved',
      itemsListed: 10,
      appliedDate: '18 Nov 2026',
    },
    {
      id: 'v-03',
      name: 'Malabar Regional Atelier',
      city: 'Bengaluru',
      gstin: '29CCCZ9012F1Z3',
      pan: 'CCCZ9012F',
      bisLicense: 'BIS-HM-KA-2024-003',
      status: 'approved',
      itemsListed: 8,
      appliedDate: '20 Nov 2026',
    },
    {
      id: 'v-04',
      name: 'Surat Artisan Goldsmiths',
      city: 'Surat',
      gstin: '24DDDZZ3412F1Z4',
      pan: 'DDDZZ3412F',
      bisLicense: 'BIS-HM-GJ-2026-981',
      status: 'pending',
      itemsListed: 0,
      appliedDate: '23 Nov 2026',
    },
  ]);

  // Orders with weight variance demonstration
  const [ordersQueue, setOrdersQueue] = useState([
    {
      id: 'GM-2026-89412',
      customer: 'Priya Patel',
      productTitle: 'Classic Solitaire Impression Ring (18K)',
      declaredWeightG: 1.000,
      actualWeightG: 0.985, // 0.015g difference!
      status: 'purity_verified',
      refundAmount: 167.85,
      refundStatus: 'processed',
      huid: 'HUID-9B2026A',
      agent: 'Rajesh Sharma',
      time: '12:30 PM IST',
    },
    {
      id: 'GM-2026-89413',
      customer: 'Rohan Deshmukh',
      productTitle: 'Filigree Bloom 18K Band',
      declaredWeightG: 1.500,
      actualWeightG: 1.500,
      status: 'purity_verified',
      refundAmount: 0,
      refundStatus: 'not_applicable',
      huid: 'HUID-9B2026B',
      agent: 'Rajesh Sharma',
      time: '11:45 AM IST',
    },
    {
      id: 'GM-2026-89414',
      customer: 'Ananya Roy',
      productTitle: 'Infinity Knot Daily Mangalsutra',
      declaredWeightG: 1.400,
      actualWeightG: null,
      status: 'awaiting_agent_check',
      refundAmount: 0,
      refundStatus: 'pending',
      huid: 'HUID-9B2026E',
      agent: 'Unassigned',
      time: '10:15 AM IST',
    },
  ]);

  // Product moderation filter
  const [productFilter, setProductFilter] = useState<'all' | '18K' | '14K'>('all');

  const filteredProducts = products.filter((p) => {
    if (productFilter !== 'all' && p.karat !== productFilter) return false;
    if (searchQuery.trim()) {
      return (
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.huid.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.vendorName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return true;
  });

  const handleApplyOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideRate || overrideRate <= 0) return;
    if (!overrideReason.trim()) {
      showToast('Audit reason is mandatory for bullion overrides.');
      return;
    }
    updateGoldRate(overrideKarat, overrideRate, overrideReason.trim());
    setShowOverrideModal(false);
  };

  const handleSavePriceRules = (e: React.FormEvent) => {
    e.preventDefault();
    updatePriceRules({
      makingChargePercent: makingPct,
      gstGoldPercent: gstGold,
      gstMakingPercent: gstMaking,
      isAlternative18Gst: alt18Mode,
    });
  };

  const handleApproveVendor = (vendorId: string) => {
    setVendorsList((prev) =>
      prev.map((v) => (v.id === vendorId ? { ...v, status: 'approved' } : v))
    );
    showToast('Vendor approved & KYC verified! Catalog listing enabled.');
  };

  const handleRecordPurityCheck = (orderId: string, actualWeight: number) => {
    setOrdersQueue((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const refund = calculateWeightVarianceRefund(ord.declaredWeightG, actualWeight, goldRates['18K']);
          return {
            ...ord,
            actualWeightG: actualWeight,
            status: 'purity_verified',
            refundAmount: refund.refundAmount,
            refundStatus: refund.refundAmount > 0 ? 'processed' : 'not_applicable',
            agent: 'Rajesh Sharma',
          };
        }
        return ord;
      })
    );
    showToast(`Purity check recorded for ${orderId}. Variance auto-refund calculated.`);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] flex flex-col md:flex-row">
      {/* 1. ADMIN EXECUTIVE SIDEBAR */}
      <aside className="w-full md:w-64 bg-[var(--ink)] text-[var(--paper)] flex flex-col justify-between p-5 border-r border-[var(--gold)]/20 flex-shrink-0">
        <div className="space-y-6">
          {/* Brand & Role Header */}
          <div className="pb-4 border-b border-white/10 space-y-2">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--gold)] text-[var(--ink)] font-serif font-bold text-lg flex items-center justify-center">
                G
              </div>
              <div>
                <span className="font-serif text-lg font-bold text-white tracking-tight block">
                  Gold<span className="text-[var(--gold)]">Mart</span> Admin
                </span>
                <span className="text-[9px] uppercase tracking-widest text-[var(--gold)] font-bold block">
                  Command Center
                </span>
              </div>
            </Link>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-white/60">Role:</span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--gold)]/20 text-[var(--gold)] font-mono text-[10px] font-bold border border-[var(--gold)]/30">
                super_admin
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'overview'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Executive Overview</span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('rates')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'rates'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4" />
                <span>Bullion & Price Rules</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse" />
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'products'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Product Moderation</span>
              </span>
              <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/80">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('vendors')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'vendors'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Store className="w-4 h-4" />
                <span>Vendors & KYC</span>
              </span>
              <span className="text-[10px] bg-[var(--warn)]/20 text-[var(--warn)] px-1.5 py-0.5 rounded font-bold">
                1 Pending
              </span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'orders'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Orders & Weight Variance</span>
              </span>
              <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/80">
                {ordersQueue.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('purity')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'purity'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Scale className="w-4 h-4" />
                <span>Agent Purity Hub</span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('audit')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                activeTab === 'audit'
                  ? 'bg-[var(--gold)] text-[var(--ink)] font-bold shadow-sm'
                  : 'text-[var(--paper)]/75 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <History className="w-4 h-4" />
                <span>Immutable Audit Log</span>
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Live Feed Snapshot */}
        <div className="pt-6 border-t border-white/10 space-y-3">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between text-white/60">
              <span>Bullion Cron Feed</span>
              <span className="text-[var(--ok)] flex items-center gap-1 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)] animate-ping" />
                Active (15m)
              </span>
            </div>
            <div className="flex justify-between font-mono font-bold text-white">
              <span>18K: {formatINR(goldRates['18K'])}</span>
              <span>24K: {formatINR(goldRates['24K'])}</span>
            </div>
          </div>

          <Link
            href="/"
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <span>View Public Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* 2. MAIN ADMIN CONTENT WORKSPACE */}
      <main className="flex-1 p-6 sm:p-10 space-y-8 overflow-y-auto max-h-screen">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <div>
            <div className="text-xs text-[var(--ink)]/60 flex items-center gap-1.5">
              <span>Command Center</span>
              <span>/</span>
              <span className="font-bold text-[var(--ink)] capitalize">{activeTab}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-0.5">
              {activeTab === 'overview' && 'Operations Dashboard'}
              {activeTab === 'rates' && 'Bullion Rate Engine & Price Rules'}
              {activeTab === 'products' && 'Product Moderation & HUID Registry'}
              {activeTab === 'vendors' && 'Vendor KYC & IndiaMART Seller Review'}
              {activeTab === 'orders' && 'Order Dispatch & Weight Variance Guarantee'}
              {activeTab === 'purity' && 'Field Agent & Dealer Purity Verification'}
              {activeTab === 'audit' && 'Immutable Regulatory Audit Log'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowOverrideModal(true)}
              className="px-4 py-2 rounded-xl bg-[var(--bad)] text-white text-xs font-bold hover:opacity-90 transition flex items-center gap-2 shadow-xs"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Bullion Rate Override</span>
            </button>
          </div>
        </div>

        {/* TAB 1: EXECUTIVE OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* 4 Executive KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
                    Today's Benchmark 18K
                  </span>
                  <TrendingUp className="w-4 h-4 text-[var(--gold)]" />
                </div>
                <div className="text-3xl font-bold font-serif text-[var(--ink)]">
                  {formatINR(goldRates['18K'])}
                </div>
                <div className="text-[11px] text-[var(--ok)] font-medium flex items-center gap-1">
                  <span>+₹42.00 (0.44%)</span>
                  <span className="text-[var(--ink)]/50">vs yesterday fix</span>
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
                    Total Marketplace GMV
                  </span>
                  <DollarSign className="w-4 h-4 text-[var(--ok)]" />
                </div>
                <div className="text-3xl font-bold font-serif text-[var(--gold-deep)]">
                  ₹18.42 Lakhs
                </div>
                <div className="text-[11px] text-[var(--ok)] font-medium">
                  +14.2% week-on-week growth
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
                    Active Orders Today
                  </span>
                  <ShoppingBag className="w-4 h-4 text-[var(--ink)]/50" />
                </div>
                <div className="text-3xl font-bold font-serif text-[var(--ink)]">
                  48 Orders
                </div>
                <div className="text-[11px] text-[var(--warn)] font-medium">
                  8 in purity inspection queue
                </div>
              </div>

              <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 tracking-wider">
                    Weight Refunds Processed
                  </span>
                  <Scale className="w-4 h-4 text-[var(--gold)]" />
                </div>
                <div className="text-3xl font-bold font-serif text-[var(--ink)]">
                  ₹4,890.00
                </div>
                <div className="text-[11px] text-[var(--ink)]/60">
                  9 variances auto-settled to buyers
                </div>
              </div>
            </div>

            {/* Split Screen Operations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Live Operations Activity (7 Cols) */}
              <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                    Live Operations Stream
                  </h3>
                  <span className="text-xs text-[var(--gold-deep)] font-semibold">
                    Real-time updates
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  {ordersQueue.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--ink)] font-mono">{ord.id}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              ord.status === 'purity_verified'
                                ? 'bg-[var(--ok)]/10 text-[var(--ok)]'
                                : 'bg-[var(--warn)]/10 text-[var(--warn)]'
                            }`}
                          >
                            {ord.status === 'purity_verified' ? 'Purity Verified' : 'Awaiting Inspection'}
                          </span>
                        </div>
                        <div className="text-[var(--ink)]/70">
                          {ord.productTitle} • Customer: <strong>{ord.customer}</strong>
                        </div>
                        <div className="text-[11px] text-[var(--ink)]/50">
                          Declared: {ord.declaredWeightG}g | Actual: {ord.actualWeightG || 'Pending check'}g
                        </div>
                      </div>

                      {ord.refundAmount > 0 && (
                        <div className="text-right sm:self-center bg-white px-3 py-1.5 rounded-xl border border-[var(--line)]">
                          <span className="text-[10px] text-[var(--ok)] font-bold block">
                            Auto-Refund Sent
                          </span>
                          <strong className="text-sm font-serif font-bold text-[var(--ink)]">
                            {formatINR(ord.refundAmount)}
                          </strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Fast Bullion & Vendor Status (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                {/* Bullion Matrix */}
                <div className="bg-white p-6 rounded-3xl border border-[var(--line)] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-base font-bold text-[var(--ink)]">
                      Current Bullion Fix
                    </h3>
                    <span className="text-[10px] text-[var(--ok)] font-bold uppercase bg-[var(--ok)]/10 px-2 py-0.5 rounded-full">
                      Live
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {(['24K', '22K', '18K', '14K'] as Karat[]).map((k) => (
                      <div key={k} className="p-3 rounded-xl bg-[var(--paper)] border border-[var(--line)]">
                        <span className="text-[10px] font-bold text-[var(--ink)]/50 block">{k} Gold</span>
                        <strong className="text-lg font-serif font-bold text-[var(--ink)] block mt-0.5">
                          {formatINR(goldRates[k])}
                        </strong>
                        <span className="text-[10px] text-[var(--ink)]/50">per gram</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending KYC Action Card */}
                <div className="bg-[var(--gold)]/10 p-6 rounded-3xl border border-[var(--gold)]/30 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--gold-deep)]" />
                    <h4 className="font-serif font-bold text-[var(--gold-deep)] text-sm">
                      1 Retailer KYC Review Pending
                    </h4>
                  </div>
                  <p className="text-xs text-[var(--ink)]/75 leading-relaxed">
                    <strong>Surat Artisan Goldsmiths</strong> has submitted GSTIN & BIS certificate for hallmarking hub clearance.
                  </p>
                  <button
                    onClick={() => setActiveTab('vendors')}
                    className="w-full py-2 bg-[var(--gold-deep)] text-white text-xs font-bold rounded-xl hover:opacity-90 transition shadow-xs"
                  >
                    Open Vendor KYC Queue
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BULLION RATES & PRICE ENGINE */}
        {activeTab === 'rates' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Statutory Taxes & Formulas (7 Cols) */}
              <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-6">
                <div className="border-b border-[var(--line)] pb-4 space-y-1">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                    Statutory Pricing Engine Configuration
                  </h3>
                  <p className="text-xs text-[var(--ink)]/60">
                    Formula: <code className="font-mono bg-[var(--paper)] px-1.5 py-0.5 rounded text-[11px]">Price = (Rate × Weight) + Making + GST_gold + GST_making + Extras</code>
                  </p>
                </div>

                <form onSubmit={handleSavePriceRules} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-semibold text-[var(--ink)]">
                      <span>Default Making Charge Percentage</span>
                      <strong className="text-[var(--gold-deep)]">{makingPct}%</strong>
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      value={makingPct}
                      onChange={(e) => setMakingPct(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm"
                    />
                    <span className="text-[10px] text-[var(--ink)]/50 block">Standard marketplace default: 13.0%</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)]">GST on Gold Metal (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={gstGold}
                        onChange={(e) => setGstGold(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm"
                      />
                      <span className="text-[10px] text-[var(--ink)]/50 block">Statutory rate in India: 3.0%</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)]">GST on Making Charges (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={gstMaking}
                        onChange={(e) => setGstMaking(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-sm"
                      />
                      <span className="text-[10px] text-[var(--ink)]/50 block">Statutory rate in India: 5.0%</span>
                    </div>
                  </div>

                  {/* 18% Alternative Mode */}
                  <div className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={alt18Mode}
                        onChange={(e) => setAlt18Mode(e.target.checked)}
                        className="mt-1 accent-[var(--gold)]"
                      />
                      <div className="text-xs">
                        <span className="font-bold text-[var(--ink)] block">
                          Alternative 18% Mode (User Notes Audit Comparison)
                        </span>
                        <p className="text-[11px] text-[var(--ink)]/65 leading-relaxed mt-0.5">
                          When checked, the engine computes an alternative 18% GST mode alongside statutory figures for CA audit review.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[var(--ink)] text-white text-xs font-bold hover:bg-[var(--gold-deep)] transition"
                    >
                      Save Rule Changes to Engine
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Override History & Live Feed Check (5 Cols) */}
              <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[var(--line)] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
                  <h3 className="font-serif text-base font-bold text-[var(--ink)]">
                    Rate Override Audit Stream
                  </h3>
                  <button
                    onClick={() => setShowOverrideModal(true)}
                    className="text-xs font-bold text-[var(--bad)] hover:underline"
                  >
                    + Override
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  {rateOverrideLog.length > 0 ? (
                    rateOverrideLog.map((log, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                        <div className="flex justify-between font-bold">
                          <span className="text-[var(--ink)]">{log.karat} Gold</span>
                          <span className="text-[var(--gold-deep)] font-mono">
                            {formatINR(log.oldRate)} → {formatINR(log.newRate)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ink)]/70 italic">"{log.reason}"</p>
                        <span className="text-[10px] text-[var(--ink)]/40 block">
                          {new Date(log.timestamp).toLocaleTimeString()} IST • Actor: super_admin
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-[var(--ink)]/50 italic">
                      Zero manual overrides today. Running automated feed.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCT MODERATION */}
        {activeTab === 'products' && (
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs overflow-hidden space-y-4 p-6 sm:p-8 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                  Certified Gold Jewellery Inventory ({filteredProducts.length})
                </h3>
                <span className="text-xs text-[var(--ink)]/60">
                  All pieces are linked with laser-inscribed BIS HUID certificates.
                </span>
              </div>

              {/* Search & Karat Filter */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <input
                    type="text"
                    placeholder="Search by title, HUID, vendor..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  />
                  <Search className="w-3.5 h-3.5 text-[var(--ink)]/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>

                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value as any)}
                  className="text-xs bg-[var(--paper)] border border-[var(--line)] px-2.5 py-1.5 rounded-xl font-semibold"
                >
                  <option value="all">All Karats</option>
                  <option value="18K">18K Only</option>
                  <option value="14K">14K Only</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--ink)] uppercase font-semibold text-[10px] border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Piece Details</th>
                    <th className="p-3.5">Karat</th>
                    <th className="p-3.5">Net Weight</th>
                    <th className="p-3.5">BIS HUID</th>
                    <th className="p-3.5">Vendor</th>
                    <th className="p-3.5">Live Calculated Price</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredProducts.map((p) => {
                    const price = goldRates[p.karat] * p.netWeightG * 1.13 * 1.08 + 45;
                    return (
                      <tr key={p.id} className="hover:bg-[var(--paper)]/50 transition">
                        <td className="p-3.5 flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover border border-[var(--line)] bg-[var(--paper)] flex-shrink-0"
                          />
                          <div>
                            <span className="font-bold text-[var(--ink)] line-clamp-1">{p.title}</span>
                            <span className="text-[10px] text-[var(--ink)]/50 capitalize">{p.categoryName}</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-[var(--ink)]">{p.karat}</td>
                        <td className="p-3.5 font-semibold text-[var(--ink)]">{p.netWeightG} g</td>
                        <td className="p-3.5 font-mono text-[var(--gold-deep)]">{p.huid}</td>
                        <td className="p-3.5 text-[var(--ink)]/75">{p.vendorName}</td>
                        <td className="p-3.5 font-bold font-serif text-[var(--ink)] text-sm">
                          {formatINR(price)}
                        </td>
                        <td className="p-3.5">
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

        {/* TAB 4: VENDOR KYC & INDIA MART STYLE REGISTRATIONS */}
        {activeTab === 'vendors' && (
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                  Retailer & Craftsman KYC Verification
                </h3>
                <span className="text-xs text-[var(--ink)]/60">
                  Vendors must supply GSTIN, PAN, Bank verification, and BIS hallmarking center credentials.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {vendorsList.map((vendor) => (
                <div
                  key={vendor.id}
                  className="p-5 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-[var(--ink)] text-sm">{vendor.name}</h4>
                      <span className="text-xs text-[var(--ink)]/60">{vendor.city} • Applied {vendor.appliedDate}</span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        vendor.status === 'approved'
                          ? 'bg-[var(--ok)]/10 text-[var(--ok)]'
                          : 'bg-[var(--warn)]/10 text-[var(--warn)]'
                      }`}
                    >
                      {vendor.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-[var(--ink)]/75 border-t border-b border-[var(--line)] py-2.5">
                    <div>
                      <span className="text-[10px] uppercase text-[var(--ink)]/40 block">GSTIN</span>
                      <strong className="font-mono text-[11px]">{vendor.gstin}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-[var(--ink)]/40 block">BIS Licence</span>
                      <strong className="font-mono text-[11px] text-[var(--gold-deep)]">{vendor.bisLicense}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-[var(--ink)]/60">
                      Catalog: <strong>{vendor.itemsListed} designs</strong>
                    </span>

                    {vendor.status === 'pending' ? (
                      <button
                        onClick={() => handleApproveVendor(vendor.id)}
                        className="px-4 py-1.5 rounded-xl bg-[var(--ok)] text-white text-xs font-bold hover:opacity-90 transition shadow-xs"
                      >
                        Approve KYC & Enable Listing
                      </button>
                    ) : (
                      <span className="text-[11px] text-[var(--ok)] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified Active Seller
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ORDERS & WEIGHT VARIANCE GUARANTEE */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            <div className="pb-4 border-b border-[var(--line)] space-y-1">
              <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                Order Fulfillment & Weight Variance Protection
              </h3>
              <p className="text-xs text-[var(--ink)]/60 leading-relaxed">
                If the actual delivered piece weighs less than declared, the exact gold value difference is automatically calculated and refunded to the customer.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--ink)] uppercase font-semibold text-[10px] border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Item</th>
                    <th className="p-3.5">Declared Weight</th>
                    <th className="p-3.5">Actual Measured</th>
                    <th className="p-3.5">Weight Variance</th>
                    <th className="p-3.5">Auto-Refund</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {ordersQueue.map((ord) => {
                    const diff = ord.actualWeightG ? Number((ord.declaredWeightG - ord.actualWeightG).toFixed(3)) : 0;
                    return (
                      <tr key={ord.id} className="hover:bg-[var(--paper)]/50 transition">
                        <td className="p-3.5 font-mono font-bold text-[var(--ink)]">{ord.id}</td>
                        <td className="p-3.5 font-semibold text-[var(--ink)]">{ord.customer}</td>
                        <td className="p-3.5 text-[var(--ink)]/75">{ord.productTitle}</td>
                        <td className="p-3.5 font-semibold">{ord.declaredWeightG} g</td>
                        <td className="p-3.5 font-semibold">
                          {ord.actualWeightG ? `${ord.actualWeightG} g` : <span className="text-[var(--warn)]">Pending scale</span>}
                        </td>
                        <td className="p-3.5">
                          {diff > 0 ? (
                            <span className="font-bold text-[var(--bad)]">-{diff} g</span>
                          ) : ord.actualWeightG ? (
                            <span className="text-[var(--ok)] font-bold">Exact match</span>
                          ) : (
                            <span className="text-[var(--ink)]/40">—</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          {ord.refundAmount > 0 ? (
                            <strong className="text-[var(--ok)] font-serif text-sm">
                              {formatINR(ord.refundAmount)} (Credited)
                            </strong>
                          ) : (
                            <span className="text-[var(--ink)]/40">₹0.00</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          {!ord.actualWeightG ? (
                            <button
                              onClick={() => handleRecordPurityCheck(ord.id, 1.385)}
                              className="px-3 py-1 bg-[var(--ink)] text-white text-[11px] font-semibold rounded-lg hover:bg-[var(--gold-deep)] transition"
                            >
                              Simulate Inspection
                            </button>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--ok)]/10 text-[var(--ok)] font-bold">
                              Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: AGENT & DEALER PURITY HUB */}
        {activeTab === 'purity' && (
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            <div className="pb-4 border-b border-[var(--line)] space-y-1">
              <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                Field Agent & Dealer Purity Checking Hub
              </h3>
              <p className="text-xs text-[var(--ink)]/60">
                Purity agents inspect and weigh pieces before courier handover. If karat or weight mismatch occurs, orders are held automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--ink)]">Assigned Agent: Rajesh Sharma</span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--ok)]/10 text-[var(--ok)] font-bold text-[10px]">
                    Active on Field
                  </span>
                </div>
                <p className="text-[var(--ink)]/70">
                  Region: Mumbai Zaveri Bazaar & Bandra • Hallmarking Lab: Western India Hub
                </p>
                <div className="pt-2 border-t border-[var(--line)] flex justify-between">
                  <span>Inspections Done Today: <strong>14 pieces</strong></span>
                  <span className="text-[var(--ok)] font-bold">100% Pass Rate</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[var(--paper)] border border-[var(--line)] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[var(--ink)]">Partner Dealer Lab: Bharat Hallmarking</span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--gold)]/20 text-[var(--gold-deep)] font-bold text-[10px]">
                    Certified Lab
                  </span>
                </div>
                <p className="text-[var(--ink)]/70">
                  XRF Spectrometry & Fire Assay verification equipment installed.
                </p>
                <div className="pt-2 border-t border-[var(--line)] flex justify-between">
                  <span>Credit Limit: <strong>₹50.0 Lakhs</strong></span>
                  <span className="text-[var(--gold-deep)] font-bold">B2B Wholesale Ready</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: IMMUTABLE AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            <div className="pb-4 border-b border-[var(--line)] space-y-1">
              <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                Regulatory & Price Change Audit Log
              </h3>
              <p className="text-xs text-[var(--ink)]/60">
                Append-only log of every gold rate override, statutory tax adjustment, and KYC decision.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              {[
                {
                  action: 'PRICE_RULE_UPDATE',
                  target: 'price_rules.making_pct',
                  actor: 'super_admin',
                  detail: 'Making charge set to default 13.0%',
                  time: '23 Nov 2026, 12:45 PM',
                },
                {
                  action: 'BULLION_RATE_OVERRIDE',
                  target: 'gold_rates.18K',
                  actor: 'super_admin',
                  detail: '18K rate set to ₹9,593.00/g. Reason: Giva 23 Nov benchmark',
                  time: '23 Nov 2026, 12:40 PM',
                },
                {
                  action: 'VENDOR_KYC_APPROVED',
                  target: 'vendors.v-01',
                  actor: 'admin',
                  detail: 'Zaveri & Sons Jewellers approved with BIS-HM-MH-2024-001',
                  time: '23 Nov 2026, 11:30 AM',
                },
                {
                  action: 'WEIGHT_VARIANCE_REFUND',
                  target: 'orders.GM-2026-89412',
                  actor: 'system_purity_worker',
                  detail: 'Auto-refund of ₹167.85 calculated for 0.015g difference',
                  time: '23 Nov 2026, 11:15 AM',
                },
              ].map((entry, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[var(--paper)] border border-[var(--line)] flex items-start justify-between gap-4 font-mono text-[11px]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-black/10 text-[var(--ink)] font-bold">
                        {entry.action}
                      </span>
                      <span className="text-[var(--gold-deep)] font-semibold">{entry.target}</span>
                    </div>
                    <p className="font-sans text-xs text-[var(--ink)]/80 mt-1">{entry.detail}</p>
                  </div>
                  <div className="text-right flex-shrink-0 text-[10px] text-[var(--ink)]/50">
                    <div>{entry.time}</div>
                    <div className="text-[var(--gold-deep)] font-bold">Actor: {entry.actor}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* QUICK RATE OVERRIDE MODAL */}
      {showOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[var(--line)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                Bullion Rate Manual Override
              </h3>
              <button
                onClick={() => setShowOverrideModal(false)}
                className="text-[var(--ink)]/50 hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplyOverride} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">Select Karat</label>
                <select
                  value={overrideKarat}
                  onChange={(e) => {
                    const k = e.target.value as Karat;
                    setOverrideKarat(k);
                    setOverrideRate(goldRates[k]);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold"
                >
                  <option value="18K">18K (Current: {formatINR(goldRates['18K'])})</option>
                  <option value="24K">24K (Current: {formatINR(goldRates['24K'])})</option>
                  <option value="22K">22K (Current: {formatINR(goldRates['22K'])})</option>
                  <option value="14K">14K (Current: {formatINR(goldRates['14K'])})</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)]">New Rate Per Gram (₹)</label>
                <input
                  type="number"
                  step="1"
                  value={overrideRate}
                  onChange={(e) => setOverrideRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold text-base"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] flex justify-between">
                  <span>Mandatory Override Reason</span>
                  <span className="text-[10px] text-[var(--bad)]">* Required</span>
                </label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  placeholder="e.g. Afternoon market spot calibration"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowOverrideModal(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--line)] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[var(--bad)] text-white font-bold hover:opacity-90 transition"
                >
                  Override & Log to Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
