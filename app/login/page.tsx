'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Store,
  Shield,
  LayoutDashboard,
  Scale,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { useMarketplace } from '../../lib/context/marketplace-context';
import { UserRole } from '../../lib/rbac';

export default function LoginPage() {
  const router = useRouter();
  const {
    currentUser,
    loginWithEmail,
    loginAsDemoRole,
    registerCustomer,
    registerVendor,
    logout,
  } = useMarketplace();

  const [mode, setMode] = useState<'signin' | 'signup' | 'vendor'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign In state
  const [email, setEmail] = useState('customer@suwarnasetu.in');
  const [password, setPassword] = useState('password123');

  // Buyer Sign Up state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Vendor Onboarding state
  const [vBusinessName, setVBusinessName] = useState('');
  const [vContactName, setVContactName] = useState('');
  const [vEmail, setVEmail] = useState('');
  const [vPhone, setVPhone] = useState('');
  const [vCity, setVCity] = useState('Jaipur');
  const [vGstin, setVGstin] = useState('');
  const [vPan, setVPan] = useState('');
  const [vBis, setVBis] = useState('');
  const [vPassword, setVPassword] = useState('');

  const routeForRole = (role: UserRole) => {
    if (role === 'super_admin') return '/super-admin';
    if (role === 'admin' || role === 'finance_admin' || role === 'agent') return '/admin';
    if (role === 'vendor' || role === 'vendor_staff') return '/vendor';
    if (role === 'dealer') return '/orders';
    return '/';
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      const res = await loginWithEmail(email, password);
      if (!res.ok || !res.user) {
        setErrorMsg(res.error || 'Unable to sign in');
        return;
      }
      router.push(routeForRole(res.user.role));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickRole = (role: UserRole) => {
    const user = loginAsDemoRole(role);
    router.push(routeForRole(user.role));
  };

  const handleCustomerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      const res = await registerCustomer(regName, regEmail, regPhone, regPassword);
      if (!res.ok) {
        setErrorMsg(res.error || 'Registration failed');
        return;
      }
      if (res.requiresEmailConfirmation) {
        setInfoMsg('Account created. Check your inbox to confirm your email before signing in.');
        setMode('signin');
        return;
      }
      router.push('/');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVendorSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      const res = await registerVendor({
        businessName: vBusinessName,
        fullName: vContactName,
        email: vEmail,
        phone: vPhone,
        city: vCity,
        gstin: vGstin,
        pan: vPan,
        bisLicense: vBis,
        password: vPassword,
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Vendor registration failed');
        return;
      }
      if (res.requiresEmailConfirmation) {
        setInfoMsg('Seller application created! Please verify your email and sign in.');
        setMode('signin');
        return;
      }
      router.push('/vendor');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Auth Form Card (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[var(--line)] p-6 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--rose)]">
              Suwarna Setu Unified Access
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)]">
              Sign In or Register
            </h1>
            <p className="text-xs text-[var(--muted)]">
              Access your buyer wishlist &amp; rooms, verified seller dashboard, or platform governance controls.
            </p>
          </div>

          {currentUser && (
            <div className="p-4 rounded-xl bg-[var(--blush)] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[var(--ok)] shrink-0" />
                <div className="text-xs">
                  <div className="font-bold text-[var(--ink)]">
                    Active Session: {currentUser.fullName}
                  </div>
                  <div className="text-[var(--muted)] capitalize">
                    Role: {currentUser.role.replace('_', ' ')} · {currentUser.email}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={routeForRole(currentUser.role)}
                  className="px-3.5 py-2 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors"
                >
                  Open Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="p-2 rounded-lg border border-[var(--line)] bg-white text-[var(--bad)] hover:bg-red-50 transition-colors"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Segmented Mode Switcher */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--blush)] rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`py-2.5 px-3 rounded-lg transition-colors whitespace-nowrap ${
                mode === 'signin' ? 'bg-white text-[var(--ink)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2.5 px-3 rounded-lg transition-colors whitespace-nowrap ${
                mode === 'signup' ? 'bg-white text-[var(--ink)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Buyer Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('vendor');
                setErrorMsg(null);
              }}
              className={`py-2.5 px-3 rounded-lg transition-colors whitespace-nowrap ${
                mode === 'vendor' ? 'bg-white text-[var(--ink)] shadow-xs' : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Become a Seller
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-[var(--bad)]">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-[var(--ok)]">
              {infoMsg}
            </div>
          )}

          {/* MODE 1: SIGN IN */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--ink)] block">
                  Email Address or Phone
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. customer@suwarnasetu.in"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:bg-white focus:outline-none focus:border-[var(--rose)]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--ink)] block">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[var(--line)] bg-[var(--paper)] focus:bg-white focus:outline-none focus:border-[var(--rose)]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[11px] text-[var(--muted)] block">
                  Demo password for preset accounts: <code className="font-mono">password123</code>
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Signing In...' : 'Sign In to Suwarna Setu'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* MODE 2: BUYER SIGN UP */}
          {mode === 'signup' && (
            <form onSubmit={handleCustomerSignUp} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-[var(--ink)] block">Full Name</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ananya Deshmukh"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-[var(--ink)] block">Mobile Number</label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--ink)] block">Email Address</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[var(--ink)] block">Create Password</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Buyer Account'}
              </button>
            </form>
          )}

          {/* MODE 3: VENDOR / SELLER REGISTRATION */}
          {mode === 'vendor' && (
            <form onSubmit={handleVendorSignUp} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Jewellery Store / Business Name</label>
                  <input
                    type="text"
                    value={vBusinessName}
                    onChange={(e) => setVBusinessName(e.target.value)}
                    placeholder="e.g. Royal Jewels Jaipur"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Owner / Contact Name</label>
                  <input
                    type="text"
                    value={vContactName}
                    onChange={(e) => setVContactName(e.target.value)}
                    placeholder="e.g. Harshvardhan Singh"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Business Email</label>
                  <input
                    type="email"
                    value={vEmail}
                    onChange={(e) => setVEmail(e.target.value)}
                    placeholder="sales@royaljewels.in"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">Phone</label>
                  <input
                    type="tel"
                    value={vPhone}
                    onChange={(e) => setVPhone(e.target.value)}
                    placeholder="+91 98290 12345"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">City</label>
                  <input
                    type="text"
                    value={vCity}
                    onChange={(e) => setVCity(e.target.value)}
                    placeholder="Mumbai / Jaipur / Surat"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">GSTIN</label>
                  <input
                    type="text"
                    value={vGstin}
                    onChange={(e) => setVGstin(e.target.value)}
                    placeholder="08AABCR1234F1Z5"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">PAN</label>
                  <input
                    type="text"
                    value={vPan}
                    onChange={(e) => setVPan(e.target.value)}
                    placeholder="AABCR1234F"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-[var(--ink)] block">BIS Licence No.</label>
                  <input
                    type="text"
                    value={vBis}
                    onChange={(e) => setVBis(e.target.value)}
                    placeholder="BIS-HM-RJ-2026-11"
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)] font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[var(--ink)] block">Portal Password</label>
                <input
                  type="password"
                  value={vPassword}
                  onChange={(e) => setVPassword(e.target.value)}
                  minLength={6}
                  placeholder="Create password"
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--paper)]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--gold-deep)] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting KYC...' : 'Submit KYC & Open Seller Dashboard'}
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Instant Demo Role Access (5 Cols) */}
        <div className="lg:col-span-5 bg-[var(--blush)] rounded-2xl border border-[var(--line)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[var(--gold-deep)]">
              Instant Role Switcher
            </span>
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
              1-Click Demo Access
            </h2>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              Sign in directly to test each marketplace role without typing credentials.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                role: 'customer' as UserRole,
                title: 'B2C Customer (Priya Patel)',
                desc: 'Shop gold & silver, track orders, download invoices & send RFQs',
                email: 'customer@suwarnasetu.in',
                icon: User,
              },
              {
                role: 'dealer' as UserRole,
                title: 'B2B Buyer (Aarav Bullion Traders)',
                desc: 'Wholesale sourcing, supplier quotations & repeat bulk orders',
                email: 'b2b@suwarnasetu.in',
                icon: Store,
              },
              {
                role: 'vendor' as UserRole,
                title: 'Vendor Owner (Zaveri & Sons)',
                desc: '6-step product upload, orders, B2B RFQs & settlement ledger',
                email: 'vendor@zaveri.in',
                icon: Store,
              },
              {
                role: 'vendor_staff' as UserRole,
                title: 'Vendor Staff (Rutuja Kulkarni)',
                desc: 'Scoped catalog & packing/dispatch fulfillment for Zaveri & Sons',
                email: 'staff@zaveri.in',
                icon: User,
              },
              {
                role: 'finance_admin' as UserRole,
                title: 'Finance Admin (Siddharth Joshi)',
                desc: 'Payments, commission ledger, refunds & vendor payout batches',
                email: 'finance@suwarnasetu.in',
                icon: Scale,
              },
              {
                role: 'admin' as UserRole,
                title: 'Operations Admin (Meera Krishnan)',
                desc: 'Command center: vendor KYC, moderation, orders & rate feed',
                email: 'admin@suwarnasetu.in',
                icon: LayoutDashboard,
              },
              {
                role: 'super_admin' as UserRole,
                title: 'Super Admin (Vikramaditya Rao)',
                desc: 'Dynamic pricing parameters, tax guardrails, bullion overrides & RBAC',
                email: 'superadmin@suwarnasetu.in',
                icon: Shield,
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentUser?.role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleQuickRole(item.role)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-white border-[var(--rose)] shadow-xs'
                      : 'bg-white/80 border-[var(--line)] hover:bg-white hover:border-[var(--gold)]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[var(--paper)] border border-[var(--line)] flex items-center justify-center text-[var(--ink)] shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                        <span className="truncate">{item.title}</span>
                        {isActive && (
                          <span className="text-[10px] font-semibold text-[var(--ok)]">Active</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--muted)] mt-0.5 line-clamp-1">
                        {item.desc}
                      </p>
                      <span className="text-[10px] font-mono text-[var(--muted)]">{item.email}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
