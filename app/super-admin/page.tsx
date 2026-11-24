'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  SlidersHorizontal,
  Plus,
  TrendingUp,
  Settings,
  Users,
  History,
  Trash2,
  ExternalLink,
  Shield,
  Check,
} from 'lucide-react';
import {
  useMarketplace,
  DynamicPricingParameter,
  PriceRulesState,
} from '../../lib/context/marketplace-context';
import { Karat, formatINR } from '../../lib/pricing';
import { SilverPurity } from '../../lib/data/mock-catalog';
import { UserRole } from '../../lib/rbac';
import { PortalGuard } from '../../components/PortalGuard';

function SuperAdminContent() {
  const {
    goldRates,
    silverRates,
    rateUpdatedAt,
    updateGoldRate,
    updateSilverRate,
    rateOverrideLog,
    priceRules,
    updatePriceRules,
    pricingParameters,
    addPricingParameter,
    togglePricingParameter,
    updatePricingParameterValue,
    removePricingParameter,
    computeCustomPrice,
    usersDirectory,
    updateUserRole,
    auditLog,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<
    'parameters' | 'rules' | 'rates' | 'rbac' | 'audit'
  >('parameters');

  // New Pricing Parameter Form State
  const [paramName, setParamName] = useState('');
  const [paramDesc, setParamDesc] = useState('');
  const [paramType, setParamType] = useState<DynamicPricingParameter['calculationType']>('flat');
  const [paramValue, setParamValue] = useState<number>(99);
  const [paramKarat, setParamKarat] = useState<'ALL' | Karat>('ALL');
  const [paramMandatory, setParamMandatory] = useState(true);

  // Core Rules Local Draft Edits (falls back cleanly to hydrated priceRules)
  const [ruleEdits, setRuleEdits] = useState<Partial<PriceRulesState>>({});
  const makingPct = ruleEdits.makingChargePercent ?? priceRules.makingChargePercent;
  const minMaking = ruleEdits.minMakingPercent ?? priceRules.minMakingPercent;
  const maxMaking = ruleEdits.maxMakingPercent ?? priceRules.maxMakingPercent;
  const gstGold = ruleEdits.gstGoldPercent ?? priceRules.gstGoldPercent;
  const gstMaking = ruleEdits.gstMakingPercent ?? priceRules.gstMakingPercent;
  const commissionPct = ruleEdits.vendorCommissionPercent ?? priceRules.vendorCommissionPercent;
  const alt18Mode = ruleEdits.isAlternative18Gst ?? priceRules.isAlternative18Gst;

  // Rate Override Form State
  const [overrideMetal, setOverrideMetal] = useState<'gold' | 'silver'>('gold');
  const [overrideKarat, setOverrideKarat] = useState<Karat>('18K');
  const [overrideSilverPurity, setOverrideSilverPurity] = useState<SilverPurity>('999');
  const [customOverrideRate, setOverrideRate] = useState<number | null>(null);
  const [overrideReason, setOverrideReason] = useState('Afternoon bullion spot fix calibration');

  const overrideRate =
    customOverrideRate ??
    (overrideMetal === 'silver' ? silverRates[overrideSilverPurity] : goldRates[overrideKarat]);

  // Live 1.0g 18K Checkout Preview
  const livePreview = computeCustomPrice(goldRates['18K'], 1.0, '18K', makingPct);

  const handleAddParameter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paramName.trim()) return;
    addPricingParameter({
      name: paramName.trim(),
      description: paramDesc.trim() || 'Super Admin configured pricing line item',
      calculationType: paramType,
      value: paramValue,
      appliesToKarat: paramKarat,
      isActive: true,
      isMandatory: paramMandatory,
    });
    setParamName('');
    setParamDesc('');
    setParamValue(50);
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updatePriceRules({
      makingChargePercent: makingPct,
      minMakingPercent: minMaking,
      maxMakingPercent: maxMaking,
      gstGoldPercent: gstGold,
      gstMakingPercent: gstMaking,
      vendorCommissionPercent: commissionPct,
      isAlternative18Gst: alt18Mode,
    });
    setRuleEdits({});
  };

  const handleApplyOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideRate || overrideRate <= 0) return;
    if (!overrideReason.trim()) {
      showToast('Mandatory audit reason required for bullion override.');
      return;
    }
    if (overrideMetal === 'silver') {
      updateSilverRate(overrideSilverPurity, overrideRate, overrideReason.trim());
    } else {
      updateGoldRate(overrideKarat, overrideRate, overrideReason.trim());
    }
    setOverrideRate(null);
  };

  const calcTypeLabel = (t: DynamicPricingParameter['calculationType'], v: number) => {
    if (t === 'flat') return `Flat ₹${v} / item`;
    if (t === 'per_gram') return `₹${v} / gram`;
    if (t === 'percent_gold') return `${v}% of Gold Value`;
    return `${v}% of Making Charge`;
  };

  const navItems = [
    { id: 'parameters' as const, label: `Pricing Parameters (${pricingParameters.length})`, icon: SlidersHorizontal },
    { id: 'rules' as const, label: 'Tax & Making Guardrails', icon: Settings },
    { id: 'rates' as const, label: 'Bullion Rate Override', icon: TrendingUp },
    { id: 'rbac' as const, label: 'User Roles (RBAC)', icon: Users },
    { id: 'audit' as const, label: 'Immutable Audit Log', icon: History },
  ];

  return (
    <div className="min-h-screen bg-[var(--paper)] flex flex-col lg:flex-row">
      {/* Super Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-[var(--ink)] text-[var(--paper)] flex flex-col justify-between p-5 border-b lg:border-b-0 lg:border-r border-white/10 shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/10 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--rose)] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Suwarna Setu Super Admin</span>
            </span>
            <h2 className="font-serif text-xl font-bold text-white">
              Pricing &amp; Policy
            </h2>
            <p className="text-[11px] text-white/60">
              Full Parameter &amp; Bullion Control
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
            <span className="text-white/60 block">1g 18K Live Benchmark</span>
            <strong className="text-base font-bold text-[var(--gold)] tabular-nums block">
              {formatINR(livePreview.totalDisplay)}
            </strong>
            <span className="text-white/50 block">Incl. {pricingParameters.filter((p) => p.isActive).length} active parameters</span>
          </div>
          <Link
            href="/admin"
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span>Operations Admin</span>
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

      {/* Main Content Workspace */}
      <div className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto">
        <div className="pb-5 border-b border-[var(--line)]">
          <div className="text-xs text-[var(--muted)] flex items-center gap-1.5">
            <span>Super Admin</span>
            <span>/</span>
            <span className="font-semibold text-[var(--ink)] capitalize">{activeTab}</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)] mt-0.5">
            {activeTab === 'parameters' && 'Dynamic Pricing Parameters Builder'}
            {activeTab === 'rules' && 'Statutory GST & Vendor Making Guardrails'}
            {activeTab === 'rates' && 'Live Bullion Spot Rate Override'}
            {activeTab === 'rbac' && 'Role-Based Access Control (RBAC)'}
            {activeTab === 'audit' && 'Immutable Governance Audit Log'}
          </h1>
        </div>

        {/* TAB 1: ADD & MANAGE PRICING PARAMETERS */}
        {activeTab === 'parameters' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Add Parameter Form + Active Parameters Table (8 Cols) */}
            <div className="xl:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl border border-[var(--line)] p-6 space-y-5">
                <div className="border-b border-[var(--line)] pb-3">
                  <h2 className="font-serif text-xl font-bold text-[var(--ink)] flex items-center gap-2">
                    <Plus className="w-5 h-5 text-[var(--rose)]" />
                    <span>Add New Pricing Parameter</span>
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Any parameter added here is immediately applied to live storefront calculations, price breakups, and cart locks.
                  </p>
                </div>

                <form onSubmit={handleAddParameter} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Parameter Name</label>
                      <input
                        type="text"
                        value={paramName}
                        onChange={(e) => setParamName(e.target.value)}
                        placeholder="e.g. Certified Assay Lab Fee / Velvet Gift Box"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Customer-Facing Description</label>
                      <input
                        type="text"
                        value={paramDesc}
                        onChange={(e) => setParamDesc(e.target.value)}
                        placeholder="e.g. Third-party XRF spectrometer assay verification"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Calculation Type</label>
                      <select
                        value={paramType}
                        onChange={(e) =>
                          setParamType(e.target.value as DynamicPricingParameter['calculationType'])
                        }
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-medium"
                      >
                        <option value="flat">Flat Fee (₹ per piece)</option>
                        <option value="per_gram">Per Gram Fee (₹ × weight)</option>
                        <option value="percent_gold">% of Gold Value</option>
                        <option value="percent_making">% of Making Charge</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">
                        Value ({paramType.startsWith('percent') ? '%' : '₹'})
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={paramValue}
                        onChange={(e) => setParamValue(parseFloat(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">Applies To Karat</label>
                      <select
                        value={paramKarat}
                        onChange={(e) => setParamKarat(e.target.value as 'ALL' | Karat)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-medium"
                      >
                        <option value="ALL">All Karats</option>
                        <option value="24K">24K Only</option>
                        <option value="22K">22K Only</option>
                        <option value="18K">18K Only</option>
                        <option value="14K">14K Only</option>
                        <option value="9K">9K Only</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-[var(--ink)] font-medium">
                      <input
                        type="checkbox"
                        checked={paramMandatory}
                        onChange={(e) => setParamMandatory(e.target.checked)}
                        className="accent-[var(--rose)]"
                      />
                      <span>Show transparently as mandatory line item in customer breakup</span>
                    </label>

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Parameter to Engine</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Active Parameter Registry Table */}
              <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
                <div className="p-5 border-b border-[var(--line)] flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                    Configured Pricing Parameters
                  </h3>
                  <span className="text-xs text-[var(--muted)] tabular-nums">
                    {pricingParameters.filter((p) => p.isActive).length} active
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                      <tr>
                        <th className="p-3.5">Parameter</th>
                        <th className="p-3.5">Rule</th>
                        <th className="p-3.5">Scope</th>
                        <th className="p-3.5 text-right">Edit Value</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {pricingParameters.map((param) => (
                        <tr key={param.id} className="hover:bg-[var(--paper)] transition-colors">
                          <td className="p-3.5">
                            <div className="font-semibold text-[var(--ink)]">{param.name}</div>
                            <div className="text-[11px] text-[var(--muted)]">{param.description}</div>
                          </td>
                          <td className="p-3.5 font-mono text-[11px] text-[var(--ink)] tabular-nums">
                            {calcTypeLabel(param.calculationType, param.value)}
                          </td>
                          <td className="p-3.5 font-semibold">{param.appliesToKarat}</td>
                          <td className="p-3.5 text-right">
                            <input
                              type="number"
                              step="0.5"
                              value={param.value}
                              onChange={(e) =>
                                updatePricingParameterValue(param.id, parseFloat(e.target.value) || 0)
                              }
                              className="w-20 px-2 py-1 text-right rounded-lg border border-[var(--line)] bg-[var(--paper)] font-mono font-bold tabular-nums"
                              aria-label={`Value for ${param.name}`}
                            />
                          </td>
                          <td className="p-3.5">
                            <button
                              type="button"
                              onClick={() => togglePricingParameter(param.id)}
                              className={`px-2.5 py-1 rounded-lg font-semibold ${
                                param.isActive
                                  ? 'bg-emerald-50 text-[var(--ok)]'
                                  : 'bg-neutral-100 text-[var(--muted)]'
                              }`}
                            >
                              {param.isActive ? 'Active' : 'Disabled'}
                            </button>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => removePricingParameter(param.id)}
                              className="p-1.5 rounded-lg text-[var(--bad)] hover:bg-red-50 transition-colors"
                              title="Remove Parameter"
                              aria-label={`Remove ${param.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Live Impact Preview Card (4 Cols) */}
            <div className="xl:col-span-4 bg-white rounded-2xl border border-[var(--line)] p-6 space-y-4 lg:sticky lg:top-24">
              <div className="border-b border-[var(--line)] pb-3">
                <span className="text-[11px] font-semibold text-[var(--rose)] block">
                  Real-Time Formula Simulation
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                  1.000g 18K Piece Preview
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[var(--line)]">
                  <span className="text-[var(--muted)]">Gold Value (18K)</span>
                  <strong className="tabular-nums">{formatINR(livePreview.goldValue, true)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[var(--line)]">
                  <span className="text-[var(--muted)]">Making ({livePreview.makingChargePercent}%)</span>
                  <strong className="tabular-nums">{formatINR(livePreview.makingCharge, true)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[var(--line)]">
                  <span className="text-[var(--muted)]">Gold GST ({priceRules.gstGoldPercent}%)</span>
                  <strong className="tabular-nums">{formatINR(livePreview.gstOnGold, true)}</strong>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[var(--line)]">
                  <span className="text-[var(--muted)]">Making GST ({priceRules.gstMakingPercent}%)</span>
                  <strong className="tabular-nums">{formatINR(livePreview.gstOnMaking, true)}</strong>
                </div>
                {livePreview.extras.map((ex, i) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-[var(--line)] text-[var(--ink)]">
                    <span className="truncate pr-2">+ {ex.name}</span>
                    <strong className="tabular-nums shrink-0">{formatINR(ex.amount, true)}</strong>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[var(--blush)] border border-[var(--line)] flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink)]">Customer Price</span>
                <span className="text-2xl font-bold text-[var(--rose)] tabular-nums">
                  {formatINR(livePreview.totalDisplay)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STATUTORY TAXES & MAKING GUARDRAILS */}
        {activeTab === 'rules' && (
          <div className="max-w-3xl bg-white rounded-2xl border border-[var(--line)] p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSaveRules} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Default Making Charge (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={makingPct}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        makingChargePercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Vendor Min Making Cap (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={minMaking}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        minMakingPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Vendor Max Making Cap (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={maxMaking}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        maxMakingPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">GST on Gold Metal (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={gstGold}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        gstGoldPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">GST on Making (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={gstMaking}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        gstMakingPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Seller Commission (% Making)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={commissionPct}
                    onChange={(e) =>
                      setRuleEdits((prev) => ({
                        ...prev,
                        vendorCommissionPercent: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={alt18Mode}
                  onChange={(e) =>
                    setRuleEdits((prev) => ({
                      ...prev,
                      isAlternative18Gst: e.target.checked,
                    }))
                  }
                  className="mt-0.5 accent-[var(--rose)]"
                />
                <div>
                  <span className="font-bold text-[var(--ink)] block">
                    Display Alternative 18% GST Comparison Benchmark
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    Shows the 18% comparison calculation alongside statutory 3% gold + 5% making GST totals in price breakdown modals.
                  </span>
                </div>
              </label>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Core Pricing Rules</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: BULLION RATE OVERRIDE */}
        {activeTab === 'rates' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
              {(['24K', '22K', '18K', '14K'] as Karat[]).map((k) => (
                <div key={k} className="bg-white p-3.5 rounded-xl border border-[var(--line)]">
                  <span className="text-[11px] text-[var(--muted)] block">{k} Gold</span>
                  <strong className="text-base font-bold text-[var(--ink)] tabular-nums">
                    {formatINR(goldRates[k])}/g
                  </strong>
                </div>
              ))}
              {(['999', '925'] as SilverPurity[]).map((sp) => (
                <div key={sp} className="bg-white p-3.5 rounded-xl border border-[var(--line)]">
                  <span className="text-[11px] text-[var(--muted)] block">Silver {sp}</span>
                  <strong className="text-base font-bold text-[var(--ink)] tabular-nums">
                    {formatINR(silverRates[sp], true)}/g
                  </strong>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 bg-white rounded-2xl border border-[var(--line)] p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-bold text-[var(--ink)]">
                    Manual Spot Rate Override
                  </h2>
                  <span className="text-[11px] text-[var(--muted)] tabular-nums">
                    Updated: {rateUpdatedAt}
                  </span>
                </div>

                <div className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideMetal('gold');
                      setOverrideRate(goldRates[overrideKarat]);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      overrideMetal === 'gold' ? 'bg-[var(--ink)] text-white' : 'text-[var(--muted)]'
                    }`}
                  >
                    Gold Bullion (24K–9K)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideMetal('silver');
                      setOverrideRate(silverRates[overrideSilverPurity]);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      overrideMetal === 'silver' ? 'bg-[var(--ink)] text-white' : 'text-[var(--muted)]'
                    }`}
                  >
                    Silver Bullion (999 / 925)
                  </button>
                </div>

                <form onSubmit={handleApplyOverride} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">
                        {overrideMetal === 'silver' ? 'Silver Purity' : 'Gold Karat'}
                      </label>
                      {overrideMetal === 'gold' ? (
                        <select
                          value={overrideKarat}
                          onChange={(e) => {
                            const k = e.target.value as Karat;
                            setOverrideKarat(k);
                            setOverrideRate(goldRates[k]);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-semibold"
                        >
                          {(['24K', '22K', '18K', '14K', '9K'] as Karat[]).map((k) => (
                            <option key={k} value={k}>
                              {k} ({formatINR(goldRates[k])}/g)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <select
                          value={overrideSilverPurity}
                          onChange={(e) => {
                            const p = e.target.value as SilverPurity;
                            setOverrideSilverPurity(p);
                            setOverrideRate(silverRates[p]);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-semibold"
                        >
                          {(['999', '925'] as SilverPurity[]).map((p) => (
                            <option key={p} value={p}>
                              {p} ({formatINR(silverRates[p], true)}/g)
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-[var(--ink)] block">New Rate (₹/g)</label>
                      <input
                        type="number"
                        step={overrideMetal === 'silver' ? '0.1' : '1'}
                        value={overrideRate}
                        onChange={(e) => setOverrideRate(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-bold tabular-nums"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-[var(--ink)] block">Mandatory Audit Reason</label>
                    <textarea
                      rows={2}
                      value={overrideReason}
                      onChange={(e) => setOverrideReason(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[var(--ink)] text-white font-semibold hover:bg-[var(--rose)] transition-colors"
                  >
                    Apply Rate Override
                  </button>
                </form>
              </div>

              <div className="lg:col-span-6 bg-white rounded-2xl border border-[var(--line)] p-6 space-y-4">
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">Recent Rate Overrides</h3>
                {rateOverrideLog.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">
                    No manual overrides recorded in this session. Running live feed rates.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {rateOverrideLog.map((log, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-[var(--paper)] border border-[var(--line)] space-y-1">
                        <div className="flex justify-between font-bold">
                          <span>{log.karat}</span>
                          <span className="font-mono tabular-nums text-[var(--rose)]">
                            {formatINR(log.oldRate, true)} → {formatINR(log.newRate, true)}
                          </span>
                        </div>
                        <div className="text-[var(--muted)]">{log.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: RBAC DIRECTORY */}
        {activeTab === 'rbac' && (
          <div className="bg-white rounded-2xl border border-[var(--line)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--paper)] text-[var(--muted)] font-semibold border-b border-[var(--line)]">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Current Role</th>
                    <th className="p-3.5 text-right">Assign Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {usersDirectory.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3.5 font-semibold text-[var(--ink)]">{u.fullName}</td>
                      <td className="p-3.5 font-mono text-[var(--muted)]">{u.email}</td>
                      <td className="p-3.5 capitalize font-semibold text-[var(--gold-deep)]">
                        {u.role.replace('_', ' ')}
                      </td>
                      <td className="p-3.5 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                          className="px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--paper)] font-semibold"
                        >
                          <option value="customer">customer</option>
                          <option value="dealer">dealer (B2B)</option>
                          <option value="vendor">vendor</option>
                          <option value="vendor_staff">vendor_staff</option>
                          <option value="agent">agent</option>
                          <option value="finance_admin">finance_admin</option>
                          <option value="admin">admin</option>
                          <option value="super_admin">super_admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: IMMUTABLE AUDIT LOG */}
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
                      <td className="p-3.5 font-mono text-[var(--rose)]">{entry.action}</td>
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
    </div>
  );
}

export default function SuperAdminPage() {
  return (
    <PortalGuard
      allowedRoles={['super_admin']}
      portalTitle="Super Admin Pricing & Governance"
      portalDescription="Restricted to platform owners. Sign in as Super Admin to add dynamic pricing parameters, set vendor making guardrails, override bullion rates, and manage RBAC."
      quickDemoRole="super_admin"
      quickDemoLabel="Sign In as Super Admin (Vikramaditya Rao)"
    >
      <SuperAdminContent />
    </PortalGuard>
  );
}
