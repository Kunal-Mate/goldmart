'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '../lib/context/marketplace-context';
import { UserRole } from '../lib/rbac';

interface PortalGuardProps {
  allowedRoles: UserRole[];
  portalTitle: string;
  portalDescription: string;
  quickDemoRole: UserRole;
  quickDemoLabel: string;
  children: React.ReactNode;
}

export function PortalGuard({
  allowedRoles,
  portalTitle,
  portalDescription,
  quickDemoRole,
  quickDemoLabel,
  children,
}: PortalGuardProps) {
  const { currentUser, loginAsDemoRole } = useMarketplace();

  const hasAccess = currentUser && allowedRoles.includes(currentUser.role);

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[var(--paper)]">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[var(--line)] p-8 space-y-6 text-center shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-[var(--rose-soft)] text-[var(--rose)] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--gold-deep)] block">
            Role-Protected Workspace
          </span>
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {portalTitle}
          </h1>
          <p className="text-xs text-[var(--muted)] leading-relaxed">
            {currentUser
              ? `You are currently signed in as "${currentUser.fullName}" (${currentUser.role.replace('_', ' ')}). Switch to an authorized account to open this portal.`
              : portalDescription}
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() => loginAsDemoRole(quickDemoRole)}
            className="w-full py-3 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--rose)] transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{quickDemoLabel}</span>
          </button>

          <Link
            href="/login"
            className="w-full py-3 px-4 rounded-xl bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] text-xs font-semibold hover:border-[var(--rose)] transition-colors flex items-center justify-center gap-2"
          >
            <span>Open Full Sign In &amp; Registration</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
