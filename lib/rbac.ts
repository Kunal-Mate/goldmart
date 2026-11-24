/**
 * Role-Based Access Control (RBAC) definitions and permission helpers.
 * Roles:
 * - customer: B2C buyer (browse, buy, wishlist, rooms, reviews, returns)
 * - vendor: registered seller after KYC (list products, set weight/making rule within limits, fulfil orders, view own payouts)
 * - agent: field person linked to vendors (onboard vendors, attend purity checks)
 * - dealer: purity-checking lab / wholesale party (record purity reports, wholesale ordering in Phase 3)
 * - delivery: courier / logistics staff (update shipment status, delivery OTP)
 * - admin: operations team (approve vendors/products, handle orders, refunds, CMS)
 * - super_admin: platform owner (price rules, rate source, overrides, commission, roles, audit log)
 */

export type UserRole =
  | 'customer'
  | 'dealer'
  | 'vendor'
  | 'vendor_staff'
  | 'agent'
  | 'delivery'
  | 'finance_admin'
  | 'admin'
  | 'super_admin';

export interface UserSessionProfile {
  id: string;
  role: UserRole;
  fullName: string | null;
  phone: string | null;
  email?: string;
  vendorId?: string | null;
}

export const PERMISSIONS = {
  // Price Rules & Rate Overrides
  MANAGE_PRICE_RULES: ['super_admin'] as UserRole[],
  OVERRIDE_GOLD_RATES: ['super_admin', 'admin'] as UserRole[],
  MANAGE_ROLES: ['super_admin'] as UserRole[],
  VIEW_AUDIT_LOGS: ['super_admin', 'admin', 'finance_admin'] as UserRole[],

  // Product & Vendor Moderation
  APPROVE_VENDORS: ['admin', 'super_admin'] as UserRole[],
  MODERATE_PRODUCTS: ['admin', 'super_admin'] as UserRole[],
  MANAGE_CATEGORIES: ['admin', 'super_admin'] as UserRole[],
  MANAGE_BANNERS: ['admin', 'super_admin'] as UserRole[],

  // Finance & Settlements
  MANAGE_SETTLEMENTS: ['finance_admin', 'admin', 'super_admin'] as UserRole[],

  // Vendor Operations
  MANAGE_OWN_PRODUCTS: ['vendor', 'vendor_staff'] as UserRole[],
  VIEW_OWN_ORDERS: ['vendor', 'vendor_staff'] as UserRole[],
  VIEW_OWN_PAYOUTS: ['vendor', 'finance_admin'] as UserRole[],

  // Field & Verification Roles
  PERFORM_PURITY_CHECK: ['agent', 'dealer', 'admin', 'super_admin'] as UserRole[],
  UPDATE_SHIPMENT_STATUS: ['delivery', 'vendor', 'vendor_staff', 'admin', 'super_admin'] as UserRole[],

  // Storefront & Buying
  CUSTOMER_SHOPPING: ['customer', 'dealer', 'admin', 'super_admin'] as UserRole[],
  B2B_WHOLESALE: ['dealer', 'admin', 'super_admin'] as UserRole[],
  MANAGE_ROOMS: ['customer', 'dealer', 'admin', 'super_admin'] as UserRole[],
} as const;

export function hasPermission(role: UserRole, allowedRoles: readonly UserRole[]): boolean {
  return allowedRoles.includes(role);
}

export function canManagePriceRules(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.MANAGE_PRICE_RULES);
}

export function canOverrideGoldRates(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.OVERRIDE_GOLD_RATES);
}

export function canModerateVendors(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.APPROVE_VENDORS);
}

export function canManageSettlements(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.MANAGE_SETTLEMENTS);
}

export function canPerformPurityCheck(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.PERFORM_PURITY_CHECK);
}

export function canManageOwnProducts(role: UserRole): boolean {
  return hasPermission(role, PERMISSIONS.MANAGE_OWN_PRODUCTS);
}
