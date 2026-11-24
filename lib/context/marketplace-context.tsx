'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Karat,
  PriceBreakdown,
  ExtraLineItem,
  calculateJewelleryPrice,
  calculateWeightVarianceRefund,
  roundPaise,
} from '../pricing';
import { UserRole, UserSessionProfile } from '../rbac';
import {
  CatalogProduct,
  MOCK_GOLD_RATES,
  MOCK_SILVER_RATES,
  MOCK_PRODUCTS,
  SilverPurity,
} from '../data/mock-catalog';

export interface CartItem {
  id: string;
  product: CatalogProduct;
  variantId?: string;
  variantSize?: string;
  qty: number;
  lockedRatePerGram: number;
  lockedBreakdown: PriceBreakdown;
  lockedUntil: number;
}

export interface RoomItem {
  productId: string;
  note?: string;
  addedAt: string;
}

export interface UserRoom {
  id: string;
  name: string;
  description: string;
  theme: string;
  occasionDate?: string;
  items: RoomItem[];
  shareToken: string;
  isPublic: boolean;
  createdAt: string;
}

export interface DynamicPricingParameter {
  id: string;
  name: string;
  description: string;
  calculationType: 'flat' | 'percent_gold' | 'percent_making' | 'per_gram';
  value: number;
  appliesToKarat: 'ALL' | Karat;
  isActive: boolean;
  isMandatory: boolean;
  createdAt: string;
  createdBy: string;
}

export interface PriceRulesState {
  makingChargePercent: number;
  minMakingPercent: number;
  maxMakingPercent: number;
  gstGoldPercent: number;
  gstMakingPercent: number;
  vendorCommissionPercent: number;
  isAlternative18Gst: boolean;
}

export interface VendorRecord {
  id: string;
  name: string;
  city: string;
  gstin: string;
  pan: string;
  bisLicense: string;
  email: string;
  phone: string;
  status: 'approved' | 'pending' | 'rejected' | 'changes_requested' | 'suspended';
  itemsListed: number;
  rating: number;
  commissionPercent: number;
  totalSalesINR: number;
  reviewNote?: string;
  appliedDate: string;
}

export type OrderLifecycleStage =
  | 'confirmed'
  | 'vendor_accepted'
  | 'packing'
  | 'shipped'
  | 'delivered'
  | 'return_requested'
  | 'refunded';

export interface OrderRecord {
  id: string;
  customer: string;
  customerEmail?: string;
  city?: string;
  productTitle: string;
  vendorName: string;
  karat: Karat;
  declaredWeightG: number;
  actualWeightG: number | null;
  totalAmount: number;
  commissionAmount: number;
  status: 'pending_dispatch' | 'awaiting_agent_check' | 'purity_verified';
  lifecycleStage: OrderLifecycleStage;
  settlementStatus: 'pending' | 'approved' | 'paid';
  refundAmount: number;
  refundStatus: 'pending' | 'processed' | 'not_applicable';
  returnReason?: string;
  huid: string;
  agent: string;
  time: string;
}

export interface BuyerInquiry {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerCity: string;
  productId?: string;
  productTitle: string;
  vendorId: string;
  vendorName: string;
  karat: Karat;
  desiredWeightG: number;
  quantity: number;
  budgetINR: number;
  notes: string;
  status: 'open' | 'quoted' | 'closed';
  quotedAmountINR?: number;
  vendorReply?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export interface AuthAccount extends UserSessionProfile {
  password?: string;
  city?: string;
}

interface MarketplaceContextType {
  // Auth & Session
  currentUser: AuthAccount | null;
  isHydrated: boolean;
  usersDirectory: AuthAccount[];
  loginWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; user?: AuthAccount }>;
  loginAsDemoRole: (role: UserRole) => AuthAccount;
  registerCustomer: (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  registerVendor: (payload: {
    businessName: string;
    fullName: string;
    email: string;
    phone: string;
    city: string;
    gstin: string;
    pan: string;
    bisLicense: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; requiresEmailConfirmation?: boolean }>;
  updateUserRole: (userId: string, role: UserRole) => void;
  logout: () => Promise<void>;

  // Rates
  goldRates: Record<Karat, number>;
  silverRates: Record<SilverPurity, number>;
  rateUpdatedAt: string;
  feedHealth: 'healthy' | 'delayed' | 'stale';
  rateOverrideLog: { karat: string; oldRate: number; newRate: number; reason: string; timestamp: string }[];
  updateGoldRate: (karat: Karat, newRate: number, reason: string) => void;
  updateSilverRate: (purity: SilverPurity, newRate: number, reason: string) => void;

  // Price Rules & Super Admin Parameters
  priceRules: PriceRulesState;
  updatePriceRules: (rules: Partial<PriceRulesState>) => void;
  pricingParameters: DynamicPricingParameter[];
  addPricingParameter: (param: Omit<DynamicPricingParameter, 'id' | 'createdAt' | 'createdBy'>) => void;
  togglePricingParameter: (paramId: string) => void;
  updatePricingParameterValue: (paramId: string, newValue: number) => void;
  removePricingParameter: (paramId: string) => void;

  // Vendors & KYC
  vendorsList: VendorRecord[];
  approveVendor: (vendorId: string) => void;
  rejectVendor: (vendorId: string) => void;
  reviewVendorKyc: (vendorId: string, nextStatus: VendorRecord['status'], note: string) => void;

  // Products
  products: CatalogProduct[];
  getProductBySlug: (slug: string) => CatalogProduct | undefined;
  computeProductPrice: (product: CatalogProduct) => PriceBreakdown;
  computeCustomPrice: (ratePerGram: number, weightG: number, karat: Karat, makingPctOverride?: number) => PriceBreakdown;
  addVendorProduct: (input: {
    title: string;
    categorySlug: string;
    categoryName: string;
    metalType?: 'gold' | 'silver';
    silverPurity?: SilverPurity;
    karat: Karat;
    colour: 'yellow' | 'rose' | 'white';
    netWeightG: number;
    makingRuleValue: number;
    wastagePercent?: number;
    stoneCharge?: number;
    huid: string;
    description: string;
    sizeLabel?: string;
    stock?: number;
  }) => CatalogProduct;
  toggleProductStatus: (productId: string) => void;

  // Orders, Lifecycle, Weight Variance & Settlements
  ordersQueue: OrderRecord[];
  dispatchOrderToAgent: (orderId: string) => void;
  recordPurityCheck: (orderId: string, actualWeight: number) => void;
  advanceOrderLifecycle: (orderId: string, stage: OrderLifecycleStage) => void;
  requestOrderReturn: (orderId: string, reason: string) => void;
  approveSettlementBatch: (vendorName: string) => void;
  markSettlementPaid: (vendorName: string) => void;
  registerCheckoutOrder: (order: {
    orderNumber: string;
    customerName: string;
    productTitle: string;
    vendorName: string;
    karat: Karat;
    declaredWeightG: number;
    totalAmount: number;
    huid: string;
    city?: string;
    shippingAddress?: Record<string, unknown>;
  }) => Promise<void>;

  // IndiaMART / B2B Buyer Inquiries / RFQs
  rfqInquiries: BuyerInquiry[];
  submitInquiry: (inquiry: Omit<BuyerInquiry, 'id' | 'status' | 'createdAt'>) => void;
  sendVendorQuote: (inquiryId: string, quotedAmountINR: number, vendorReply: string) => void;
  convertRfqToCart: (inquiryId: string) => void;

  // Audit Log
  auditLog: AuditLogEntry[];

  // Cart & 15-Min Price Lock
  cart: CartItem[];
  addToCart: (product: CatalogProduct, variantSize?: string, qty?: number) => void;
  removeFromCart: (cartLineId: string) => void;
  updateCartQty: (cartLineId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  refreshPriceLock: (cartLineId?: string) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Customer Rooms
  rooms: UserRoom[];
  createRoom: (name: string, description?: string, occasionDate?: string) => UserRoom;
  addToRoom: (roomId: string, productId: string, note?: string) => void;
  removeFromRoom: (roomId: string, productId: string) => void;
  deleteRoom: (roomId: string) => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const PRICE_LOCK_DURATION_MS = 15 * 60 * 1000;
const AUTH_STORAGE_KEY = 'suwarna_session_user_v1';
const STATE_STORAGE_KEY = 'suwarna_marketplace_state_v1';

const EMAIL_ALIASES: Record<string, string> = {
  'customer@goldmart.in': 'customer@suwarnasetu.in',
  'admin@goldmart.in': 'admin@suwarnasetu.in',
  'superadmin@goldmart.in': 'superadmin@suwarnasetu.in',
  'agent@goldmart.in': 'agent@suwarnasetu.in',
};

const SLUG_ALIASES: Record<string, string> = {
  'suwarna-999-silver-lakshmi-coin-20g': 'demo-silver-lakshmi-coin',
};

const SEED_ACCOUNTS: AuthAccount[] = [
  {
    id: 'usr-customer-1',
    role: 'customer',
    fullName: 'Priya Patel',
    email: 'customer@suwarnasetu.in',
    phone: '+91 98765 43210',
    password: 'password123',
    city: 'Mumbai',
  },
  {
    id: 'usr-vendor-1',
    role: 'vendor',
    fullName: 'Zaveri & Sons Jewellers',
    email: 'vendor@zaveri.in',
    phone: '+91 98201 11223',
    password: 'password123',
    vendorId: 'v-01',
    city: 'Mumbai',
  },
  {
    id: 'usr-agent-1',
    role: 'agent',
    fullName: 'Rajesh Sharma (Purity Agent)',
    email: 'agent@suwarnasetu.in',
    phone: '+91 98111 44556',
    password: 'password123',
    city: 'Mumbai',
  },
  {
    id: 'usr-dealer-1',
    role: 'dealer',
    fullName: 'Aarav Bullion Traders (B2B)',
    email: 'b2b@suwarnasetu.in',
    phone: '+91 98222 88990',
    password: 'password123',
    city: 'Mumbai',
  },
  {
    id: 'usr-vendor-staff-1',
    role: 'vendor_staff',
    fullName: 'Rutuja Kulkarni (Zaveri Staff)',
    email: 'staff@zaveri.in',
    phone: '+91 98201 22334',
    password: 'password123',
    vendorId: 'v-01',
    city: 'Mumbai',
  },
  {
    id: 'usr-finance-1',
    role: 'finance_admin',
    fullName: 'Siddharth Joshi (Finance Admin)',
    email: 'finance@suwarnasetu.in',
    phone: '+91 98190 55443',
    password: 'password123',
    city: 'Mumbai',
  },
  {
    id: 'usr-admin-1',
    role: 'admin',
    fullName: 'Meera Krishnan (Ops Admin)',
    email: 'admin@suwarnasetu.in',
    phone: '+91 98450 77889',
    password: 'password123',
    city: 'Bengaluru',
  },
  {
    id: 'usr-super-1',
    role: 'super_admin',
    fullName: 'Vikramaditya Rao (Super Admin)',
    email: 'superadmin@suwarnasetu.in',
    phone: '+91 99000 10001',
    password: 'password123',
    city: 'Mumbai',
  },
];

const INITIAL_PRICING_PARAMETERS: DynamicPricingParameter[] = [
  {
    id: 'param-hallmark',
    name: 'BIS Hallmark & HUID Inscription',
    description: 'Statutory laser HUID stamping & assay certification fee per piece',
    calculationType: 'flat',
    value: 45,
    appliesToKarat: 'ALL',
    isActive: true,
    isMandatory: true,
    createdAt: '2026-11-20T09:00:00.000Z',
    createdBy: 'Vikramaditya Rao',
  },
  {
    id: 'param-transit',
    name: 'Tamper-Proof Transit Insurance',
    description: 'Doorstep insured logistics coverage (currently absorbed by platform)',
    calculationType: 'flat',
    value: 0,
    appliesToKarat: 'ALL',
    isActive: true,
    isMandatory: true,
    createdAt: '2026-11-20T09:05:00.000Z',
    createdBy: 'Vikramaditya Rao',
  },
];

const INITIAL_VENDORS: VendorRecord[] = [
  {
    id: 'v-01',
    name: 'Zaveri & Sons Jewellers',
    city: 'Mumbai',
    gstin: '27AABCZ1234F1Z1',
    pan: 'AABCZ1234F',
    bisLicense: 'BIS-HM-MH-2024-001',
    email: 'vendor@zaveri.in',
    phone: '+91 98201 11223',
    status: 'approved',
    itemsListed: 12,
    rating: 4.9,
    commissionPercent: 10,
    totalSalesINR: 284500,
    appliedDate: '15 Nov 2026',
  },
  {
    id: 'v-02',
    name: 'Heritage Gold Crafts',
    city: 'Pune',
    gstin: '27BBBCZ5678F1Z2',
    pan: 'BBBCZ5678F',
    bisLicense: 'BIS-HM-MH-2024-002',
    email: 'sales@heritagegold.in',
    phone: '+91 98220 33445',
    status: 'approved',
    itemsListed: 10,
    rating: 4.8,
    commissionPercent: 10,
    totalSalesINR: 196200,
    appliedDate: '18 Nov 2026',
  },
  {
    id: 'v-03',
    name: 'Malabar Regional Atelier',
    city: 'Bengaluru',
    gstin: '29CCCZ9012F1Z3',
    pan: 'CCCZ9012F',
    bisLicense: 'BIS-HM-KA-2024-003',
    email: 'atelier@malabarregional.in',
    phone: '+91 98451 99887',
    status: 'approved',
    itemsListed: 8,
    rating: 4.9,
    commissionPercent: 10,
    totalSalesINR: 164800,
    appliedDate: '20 Nov 2026',
  },
  {
    id: 'v-04',
    name: 'Surat Artisan Goldsmiths',
    city: 'Surat',
    gstin: '24DDDZZ3412F1Z4',
    pan: 'DDDZZ3412F',
    bisLicense: 'BIS-HM-GJ-2026-981',
    email: 'desk@suratgoldsmiths.in',
    phone: '+91 98251 55667',
    status: 'pending',
    itemsListed: 0,
    rating: 4.7,
    commissionPercent: 10,
    totalSalesINR: 0,
    appliedDate: '23 Nov 2026',
  },
];

const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'SS-2026-89412',
    customer: 'Priya Patel',
    city: 'Mumbai',
    productTitle: 'Classic Solitaire Impression Ring (18K)',
    vendorName: 'Zaveri & Sons Jewellers',
    karat: '18K',
    declaredWeightG: 1.0,
    actualWeightG: 0.985,
    totalAmount: 11190,
    commissionAmount: 125,
    status: 'purity_verified',
    lifecycleStage: 'delivered',
    settlementStatus: 'approved',
    refundAmount: 167.85,
    refundStatus: 'processed',
    huid: 'HUID-9B2026A',
    agent: 'Rajesh Sharma',
    time: '12:30 PM IST',
  },
  {
    id: 'SS-2026-89413',
    customer: 'Rohan Deshmukh',
    city: 'Pune',
    productTitle: 'Filigree Bloom 18K Band',
    vendorName: 'Zaveri & Sons Jewellers',
    karat: '18K',
    declaredWeightG: 1.5,
    actualWeightG: 1.5,
    totalAmount: 16785,
    commissionAmount: 187,
    status: 'purity_verified',
    lifecycleStage: 'shipped',
    settlementStatus: 'pending',
    refundAmount: 0,
    refundStatus: 'not_applicable',
    huid: 'HUID-9B2026B',
    agent: 'Rajesh Sharma',
    time: '11:45 AM IST',
  },
  {
    id: 'SS-2026-89414',
    customer: 'Ananya Roy',
    city: 'Bengaluru',
    productTitle: 'Infinity Knot Daily Mangalsutra',
    vendorName: 'Malabar Regional Atelier',
    karat: '18K',
    declaredWeightG: 1.4,
    actualWeightG: null,
    totalAmount: 15666,
    commissionAmount: 175,
    status: 'awaiting_agent_check',
    lifecycleStage: 'packing',
    settlementStatus: 'pending',
    refundAmount: 0,
    refundStatus: 'pending',
    huid: 'HUID-9B2026E',
    agent: 'Unassigned',
    time: '10:15 AM IST',
  },
  {
    id: 'SS-2026-89415',
    customer: 'Kavita Nair',
    city: 'Mumbai',
    productTitle: 'Sleek Rope 14K Gold Chain',
    vendorName: 'Zaveri & Sons Jewellers',
    karat: '14K',
    declaredWeightG: 1.6,
    actualWeightG: null,
    totalAmount: 14015,
    commissionAmount: 156,
    status: 'pending_dispatch',
    lifecycleStage: 'confirmed',
    settlementStatus: 'pending',
    refundAmount: 0,
    refundStatus: 'pending',
    huid: 'HUID-9B2026F',
    agent: 'Pending dispatch',
    time: '09:40 AM IST',
  },
];

const INITIAL_INQUIRIES: BuyerInquiry[] = [
  {
    id: 'RFQ-2026-101',
    buyerName: 'Sneha Kulkarni',
    buyerPhone: '+91 98230 11200',
    buyerCity: 'Pune',
    productId: 'prod-01',
    productTitle: 'Classic Solitaire Impression Ring',
    vendorId: 'v-01',
    vendorName: 'Zaveri & Sons Jewellers',
    karat: '18K',
    desiredWeightG: 2.2,
    quantity: 2,
    budgetINR: 48000,
    notes: 'Looking for couple engagement bands in 18K yellow gold with engraving.',
    status: 'open',
    createdAt: '2026-11-23T09:15:00.000Z',
  },
  {
    id: 'RFQ-2026-102',
    buyerName: 'Meenakshi Iyer',
    buyerPhone: '+91 98400 77812',
    buyerCity: 'Chennai',
    productId: 'prod-05',
    productTitle: 'Infinity Knot Daily Mangalsutra',
    vendorId: 'v-03',
    vendorName: 'Malabar Regional Atelier',
    karat: '22K',
    desiredWeightG: 3.5,
    quantity: 1,
    budgetINR: 46000,
    notes: 'Prefer 22K gold upgrade with 18 inch length and BIS certificate.',
    status: 'quoted',
    quotedAmountINR: 44950,
    vendorReply: 'Available in 22K 3.50g with 18 inch chain. Ready in 5 business days.',
    createdAt: '2026-11-22T16:40:00.000Z',
  },
];

const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorName: 'Vikramaditya Rao',
    actorRole: 'super_admin',
    action: 'RULE_INIT',
    target: 'Statutory GST Engine',
    details: 'Gold GST 3.0%, Making GST 5.0%, Default Making 13.0%',
    timestamp: '2026-11-23T08:00:00.000Z',
  },
  {
    id: 'aud-2',
    actorName: 'Meera Krishnan',
    actorRole: 'admin',
    action: 'PURITY_REFUND_SETTLED',
    target: 'SS-2026-89412',
    details: '0.015g variance detected; ₹167.85 auto-refund credited to Priya Patel',
    timestamp: '2026-11-23T12:30:00.000Z',
  },
];

const INITIAL_ROOMS: UserRoom[] = [
  {
    id: 'room-wedding-2027',
    name: 'Wedding 2027 Edit',
    description: 'Bridal gold jewellery pieces & lightweight matching sets',
    theme: 'classic-gold',
    occasionDate: '2027-02-14',
    items: [
      { productId: 'prod-01', note: 'Center solitaire impression band for engagement', addedAt: '2026-11-23T12:00:00.000Z' },
      { productId: 'prod-05', note: 'Daily infinity mangalsutra in 18K gold', addedAt: '2026-11-23T12:00:00.000Z' },
      { productId: 'prod-08', note: 'Stackable slim bangles for mehendi function', addedAt: '2026-11-23T12:00:00.000Z' },
    ],
    shareToken: 'wedding-share-987a',
    isPublic: true,
    createdAt: '2026-11-23T12:00:00.000Z',
  },
  {
    id: 'room-moms-bday',
    name: "Mom's 50th Birthday",
    description: 'Under ₹20,000 timeless gifts for mother',
    theme: 'warm-rose',
    occasionDate: '2026-12-25',
    items: [
      { productId: 'prod-03', note: 'Teardrop pendant in satin gold finish', addedAt: '2026-11-23T12:00:00.000Z' },
      { productId: 'prod-04', note: 'Rose gold star studs', addedAt: '2026-11-23T12:00:00.000Z' },
    ],
    shareToken: 'moms-bday-562b',
    isPublic: true,
    createdAt: '2026-11-23T12:00:00.000Z',
  },
];

async function postJson(url: string, method: 'POST' | 'PATCH', body: unknown) {
  try {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    // Graceful non-blocking fallback when offline or unconfigured
  }
}

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [usersDirectory, setUsersDirectory] = useState<AuthAccount[]>(SEED_ACCOUNTS);
  const [currentUser, setCurrentUser] = useState<AuthAccount | null>(null);

  const [goldRates, setGoldRates] = useState<Record<Karat, number>>(MOCK_GOLD_RATES);
  const [silverRates, setSilverRates] = useState<Record<SilverPurity, number>>(MOCK_SILVER_RATES);
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string>('24 Nov 2026, 01:30 PM IST');
  const [feedHealth] = useState<'healthy' | 'delayed' | 'stale'>('healthy');
  const [rateOverrideLog, setRateOverrideLog] = useState<
    { karat: string; oldRate: number; newRate: number; reason: string; timestamp: string }[]
  >([]);

  const [priceRules, setPriceRules] = useState<PriceRulesState>({
    makingChargePercent: 13,
    minMakingPercent: 8,
    maxMakingPercent: 25,
    gstGoldPercent: 3,
    gstMakingPercent: 5,
    vendorCommissionPercent: 10,
    isAlternative18Gst: false,
  });

  const [pricingParameters, setPricingParameters] = useState<DynamicPricingParameter[]>(INITIAL_PRICING_PARAMETERS);
  const [vendorsList, setVendorsList] = useState<VendorRecord[]>(INITIAL_VENDORS);
  const [products, setProducts] = useState<CatalogProduct[]>(MOCK_PRODUCTS);
  const [ordersQueue, setOrdersQueue] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [rfqInquiries, setRfqInquiries] = useState<BuyerInquiry[]>(INITIAL_INQUIRIES);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['prod-01', 'prod-04']);
  const [rooms, setRooms] = useState<UserRoom[]>(INITIAL_ROOMS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const supabaseConfiguredRef = useRef(false);

  // Hydrate from localStorage + Supabase API on mount
  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const savedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser) as AuthAccount;
          if (parsedUser?.id && parsedUser?.role && active) {
            setCurrentUser(parsedUser);
          }
        }

        const savedStateRaw = window.localStorage.getItem(STATE_STORAGE_KEY);
        if (savedStateRaw && active) {
          const saved = JSON.parse(savedStateRaw);
          if (Array.isArray(saved.cart)) setCart(saved.cart);
          if (Array.isArray(saved.wishlist)) setWishlist(saved.wishlist);
          if (Array.isArray(saved.rooms) && saved.rooms.length > 0) setRooms(saved.rooms);
          if (Array.isArray(saved.usersDirectory)) setUsersDirectory(saved.usersDirectory);
          if (Array.isArray(saved.vendorsList)) setVendorsList(saved.vendorsList);
          if (Array.isArray(saved.products) && saved.products.length > 0) setProducts(saved.products);
          if (Array.isArray(saved.ordersQueue)) setOrdersQueue(saved.ordersQueue);
          if (Array.isArray(saved.rfqInquiries)) setRfqInquiries(saved.rfqInquiries);
          if (Array.isArray(saved.auditLog)) setAuditLog(saved.auditLog);
          if (Array.isArray(saved.pricingParameters)) setPricingParameters(saved.pricingParameters);
          if (saved.goldRates) setGoldRates((prev) => ({ ...prev, ...saved.goldRates }));
          if (saved.silverRates) setSilverRates((prev) => ({ ...prev, ...saved.silverRates }));
          if (saved.priceRules) setPriceRules((prev) => ({ ...prev, ...saved.priceRules }));
          if (Array.isArray(saved.rateOverrideLog)) setRateOverrideLog(saved.rateOverrideLog);
        }
      } catch {
        // ignore malformed storage
      }

      // Query Supabase-backed API routes
      try {
        const [mktRes, sessionRes] = await Promise.all([
          fetch('/api/marketplace', { cache: 'no-store' }),
          fetch('/api/auth/session', { cache: 'no-store' }),
        ]);

        if (mktRes.ok && active) {
          const mkt = await mktRes.json();
          supabaseConfiguredRef.current = Boolean(mkt.supabaseConfigured);
          if (mkt.source === 'supabase') {
            if (mkt.goldRates) setGoldRates((prev) => ({ ...prev, ...mkt.goldRates }));
            if (mkt.silverRates) setSilverRates((prev) => ({ ...prev, ...mkt.silverRates }));
            if (mkt.rateUpdatedAt) setRateUpdatedAt(mkt.rateUpdatedAt);
            if (mkt.priceRules) setPriceRules((prev) => ({ ...prev, ...mkt.priceRules }));
            if (Array.isArray(mkt.pricingParameters)) setPricingParameters(mkt.pricingParameters);
            if (Array.isArray(mkt.vendors)) setVendorsList(mkt.vendors);
            if (Array.isArray(mkt.products) && mkt.products.length > 0) setProducts(mkt.products);
            if (Array.isArray(mkt.orders) && mkt.orders.length > 0) setOrdersQueue(mkt.orders);
            if (Array.isArray(mkt.rfqs) && mkt.rfqs.length > 0) setRfqInquiries(mkt.rfqs);
            if (Array.isArray(mkt.auditLog) && mkt.auditLog.length > 0) setAuditLog(mkt.auditLog);
          }
        }

        if (sessionRes.ok && active) {
          const sess = await sessionRes.json();
          if (sess.supabaseConfigured && sess.user) {
            setCurrentUser(sess.user);
            window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sess.user));
            const userStateRes = await fetch('/api/user-state', { cache: 'no-store' });
            if (userStateRes.ok) {
              const userState = await userStateRes.json();
              if (Array.isArray(userState.wishlist) && userState.wishlist.length > 0) {
                setWishlist(userState.wishlist);
              }
              if (Array.isArray(userState.rooms) && userState.rooms.length > 0) {
                setRooms(userState.rooms);
              }
            }
          }
        }
      } catch {
        // Offline or dev reload safe fallback
      } finally {
        if (active) setIsHydrated(true);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Persist workspace mutations to localStorage once hydrated
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload = {
        cart,
        wishlist,
        rooms,
        usersDirectory,
        vendorsList,
        products,
        ordersQueue,
        rfqInquiries,
        auditLog,
        pricingParameters,
        goldRates,
        silverRates,
        priceRules,
        rateOverrideLog,
      };
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    isHydrated,
    cart,
    wishlist,
    rooms,
    usersDirectory,
    vendorsList,
    products,
    ordersQueue,
    rfqInquiries,
    auditLog,
    pricingParameters,
    goldRates,
    silverRates,
    priceRules,
    rateOverrideLog,
  ]);

  const persistSession = (user: AuthAccount | null) => {
    setCurrentUser(user);
    try {
      if (user) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const appendAudit = useCallback(
    (action: string, target: string, details: string, actorOverride?: AuthAccount | null) => {
      const actor = actorOverride ?? currentUser;
      setAuditLog((prev) => [
        {
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          actorName: actor?.fullName || 'System Operator',
          actorRole: actor?.role || 'super_admin',
          action,
          target,
          details,
          timestamp: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [currentUser]
  );

  // Auth Actions
  const loginWithEmail = async (email: string, password: string) => {
    const raw = email.trim().toLowerCase();
    const normalized = EMAIL_ALIASES[raw] || raw;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized, password }),
      });
      const data = await res.json();
      if (data.mode === 'supabase') {
        if (!res.ok || !data.ok || !data.user) {
          return { ok: false, error: data.error || 'Invalid credentials.' };
        }
        persistSession(data.user);
        showToast(`Signed in as ${data.user.fullName} (${data.user.role.replace('_', ' ')})`);
        return { ok: true, user: data.user as AuthAccount };
      }
    } catch {
      // Fall through to local validation if network interrupted
    }

    const found = usersDirectory.find(
      (u) =>
        u.email?.toLowerCase() === normalized ||
        u.email?.toLowerCase() === raw ||
        u.phone === email.trim()
    );
    if (!found) {
      return { ok: false, error: 'Account not found. Try a demo sign-in or create a new account.' };
    }
    if (found.password && found.password !== password) {
      return { ok: false, error: 'Incorrect password. Demo accounts use "password123".' };
    }
    persistSession(found);
    showToast(`Signed in as ${found.fullName} (${found.role.replace('_', ' ')})`);
    return { ok: true, user: found };
  };

  const loginAsDemoRole = (role: UserRole): AuthAccount => {
    const found = usersDirectory.find((u) => u.role === role) || SEED_ACCOUNTS[0];
    persistSession(found);
    showToast(`Signed in as ${found.fullName}`);
    return found;
  };

  const registerCustomer = async (fullName: string, email: string, phone: string, password: string) => {
    const normalized = email.trim().toLowerCase();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'customer',
          fullName: fullName.trim(),
          email: normalized,
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (data.mode === 'supabase') {
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || 'Registration failed.' };
        }
        if (data.requiresEmailConfirmation) {
          showToast('Verification link sent to your email. Please confirm to sign in.');
          return { ok: true, requiresEmailConfirmation: true };
        }
        persistSession(data.user);
        showToast(`Welcome to Suwarna Setu, ${data.user.fullName}!`);
        return { ok: true };
      }
    } catch {
      // Fallback
    }

    if (usersDirectory.some((u) => u.email?.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newAccount: AuthAccount = {
      id: `usr-${Date.now()}`,
      role: 'customer',
      fullName: fullName.trim(),
      email: normalized,
      phone: phone.trim(),
      password,
      city: 'Mumbai',
    };
    setUsersDirectory((prev) => [...prev, newAccount]);
    persistSession(newAccount);
    showToast(`Welcome to Suwarna Setu, ${newAccount.fullName}!`);
    return { ok: true };
  };

  const registerVendor = async (payload: {
    businessName: string;
    fullName: string;
    email: string;
    phone: string;
    city: string;
    gstin: string;
    pan: string;
    bisLicense: string;
    password: string;
  }) => {
    const normalized = payload.email.trim().toLowerCase();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'vendor',
          businessName: payload.businessName.trim(),
          fullName: payload.fullName.trim(),
          email: normalized,
          phone: payload.phone.trim(),
          city: payload.city.trim(),
          gstin: payload.gstin.trim(),
          pan: payload.pan.trim(),
          bisLicense: payload.bisLicense.trim(),
          password: payload.password,
        }),
      });
      const data = await res.json();
      if (data.mode === 'supabase') {
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || 'Vendor registration failed.' };
        }
        if (data.requiresEmailConfirmation) {
          showToast('Seller application created! Please check your email to verify.');
          return { ok: true, requiresEmailConfirmation: true };
        }
        persistSession(data.user);
        showToast(`Seller application submitted for ${payload.businessName.trim()}!`);
        return { ok: true };
      }
    } catch {
      // Fallback
    }

    if (usersDirectory.some((u) => u.email?.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const vendorId = `v-${Date.now().toString().slice(-4)}`;
    const newVendor: VendorRecord = {
      id: vendorId,
      name: payload.businessName.trim(),
      city: payload.city.trim(),
      gstin: payload.gstin.trim().toUpperCase(),
      pan: payload.pan.trim().toUpperCase(),
      bisLicense: payload.bisLicense.trim().toUpperCase(),
      email: normalized,
      phone: payload.phone.trim(),
      status: 'pending',
      itemsListed: 0,
      rating: 5.0,
      commissionPercent: 10,
      totalSalesINR: 0,
      appliedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    const newAccount: AuthAccount = {
      id: `usr-vendor-${Date.now()}`,
      role: 'vendor',
      fullName: payload.businessName.trim(),
      email: normalized,
      phone: payload.phone.trim(),
      password: payload.password,
      vendorId,
      city: payload.city.trim(),
    };
    setVendorsList((prev) => [newVendor, ...prev]);
    setUsersDirectory((prev) => [...prev, newAccount]);
    persistSession(newAccount);
    appendAudit('VENDOR_REGISTERED', newVendor.name, `KYC submitted with GSTIN ${newVendor.gstin} & BIS ${newVendor.bisLicense}`, newAccount);
    showToast(`Seller application submitted for ${newVendor.name}!`);
    return { ok: true };
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    setUsersDirectory((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    if (currentUser?.id === userId) {
      persistSession({ ...currentUser, role });
    }
    appendAudit('RBAC_ROLE_UPDATED', userId, `Assigned role "${role}"`);
    postJson('/api/admin/rules', 'POST', { action: 'update_user_role', userId, role });
    showToast(`Updated user role to ${role.replace('_', ' ')}`);
  };

  const logout = async () => {
    persistSession(null);
    await postJson('/api/auth/logout', 'POST', {});
    showToast('Signed out cleanly.');
  };

  // Dynamic Pricing Parameter Resolver
  const resolveExtrasForCalculation = useCallback(
    (ratePerGram: number, weightG: number, karat: Karat, makingPct: number): ExtraLineItem[] => {
      const goldValue = ratePerGram * weightG;
      const makingValue = goldValue * (makingPct / 100);

      return pricingParameters
        .filter((p) => p.isActive && (p.appliesToKarat === 'ALL' || p.appliesToKarat === karat))
        .map((p) => {
          let amount = 0;
          if (p.calculationType === 'flat') {
            amount = p.value;
          } else if (p.calculationType === 'per_gram') {
            amount = roundPaise(p.value * weightG);
          } else if (p.calculationType === 'percent_gold') {
            amount = roundPaise(goldValue * (p.value / 100));
          } else if (p.calculationType === 'percent_making') {
            amount = roundPaise(makingValue * (p.value / 100));
          }
          return {
            id: p.id,
            name: p.name,
            amount,
          };
        });
    },
    [pricingParameters]
  );

  const computeCustomPrice = useCallback(
    (ratePerGram: number, weightG: number, karat: Karat, makingPctOverride?: number): PriceBreakdown => {
      const effectiveMaking = makingPctOverride ?? priceRules.makingChargePercent;
      const extras = resolveExtrasForCalculation(ratePerGram, weightG, karat, effectiveMaking);
      return calculateJewelleryPrice(
        ratePerGram,
        weightG,
        karat,
        {
          makingChargePercent: effectiveMaking,
          gstGoldPercent: priceRules.gstGoldPercent,
          gstMakingPercent: priceRules.gstMakingPercent,
          applyAlternative18Gst: priceRules.isAlternative18Gst,
        },
        extras
      );
    },
    [priceRules, resolveExtrasForCalculation]
  );

  const computeProductPrice = useCallback(
    (product: CatalogProduct): PriceBreakdown => {
      const isSilver = product.metalType === 'silver';
      const ratePerGram = isSilver
        ? silverRates[product.silverPurity || '999']
        : goldRates[product.karat];
      const clampedMaking = isSilver
        ? product.makingRuleValue || 12
        : Math.min(
            Math.max(product.makingRuleValue || priceRules.makingChargePercent, priceRules.minMakingPercent),
            priceRules.maxMakingPercent
          );
      const effectiveMaking =
        !isSilver && priceRules.makingChargePercent !== 13 ? priceRules.makingChargePercent : clampedMaking;

      const baseExtras = resolveExtrasForCalculation(ratePerGram, product.netWeightG, product.karat, effectiveMaking);
      const stoneExtras: ExtraLineItem[] = [...baseExtras];
      if (product.stoneCharge && product.stoneCharge > 0) {
        stoneExtras.push({ id: 'stone-charge', name: 'Gemstone / Spinel Value', amount: product.stoneCharge });
      }
      if (product.wastagePercent && product.wastagePercent > 0) {
        stoneExtras.push({
          id: 'wastage',
          name: `Wastage (${product.wastagePercent}%)`,
          amount: roundPaise(ratePerGram * product.netWeightG * (product.wastagePercent / 100)),
        });
      }

      return calculateJewelleryPrice(
        ratePerGram,
        product.netWeightG,
        product.karat,
        {
          makingChargePercent: effectiveMaking,
          gstGoldPercent: priceRules.gstGoldPercent,
          gstMakingPercent: priceRules.gstMakingPercent,
          applyAlternative18Gst: priceRules.isAlternative18Gst,
        },
        stoneExtras
      );
    },
    [
      goldRates,
      silverRates,
      priceRules.makingChargePercent,
      priceRules.minMakingPercent,
      priceRules.maxMakingPercent,
      priceRules.gstGoldPercent,
      priceRules.gstMakingPercent,
      priceRules.isAlternative18Gst,
      resolveExtrasForCalculation,
    ]
  );

  // Super Admin Pricing Parameters Management
  const addPricingParameter = (param: Omit<DynamicPricingParameter, 'id' | 'createdAt' | 'createdBy'>) => {
    const slugId = `param-${Date.now()}`;
    const created: DynamicPricingParameter = {
      ...param,
      id: slugId,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.fullName || 'Super Admin',
    };
    setPricingParameters((prev) => [...prev, created]);
    appendAudit(
      'PRICING_PARAM_ADDED',
      created.name,
      `Type: ${created.calculationType}, Value: ${created.value}, Scope: ${created.appliesToKarat}`
    );
    postJson('/api/admin/rules', 'POST', {
      action: 'add_param',
      param: {
        slugId,
        name: created.name,
        description: created.description,
        calculationType: created.calculationType,
        value: created.value,
        appliesToKarat: created.appliesToKarat,
        isActive: created.isActive,
        isMandatory: created.isMandatory,
      },
    });
    showToast(`Added pricing parameter "${created.name}" to live engine!`);
  };

  const togglePricingParameter = (paramId: string) => {
    setPricingParameters((prev) =>
      prev.map((p) => {
        if (p.id === paramId) {
          const nextState = !p.isActive;
          appendAudit('PRICING_PARAM_TOGGLED', p.name, `Set active=${nextState}`);
          postJson('/api/admin/rules', 'POST', {
            action: 'toggle_param',
            slugId: paramId,
            isActive: nextState,
          });
          return { ...p, isActive: nextState };
        }
        return p;
      })
    );
    showToast('Updated pricing parameter status.');
  };

  const updatePricingParameterValue = (paramId: string, newValue: number) => {
    setPricingParameters((prev) =>
      prev.map((p) => {
        if (p.id === paramId) {
          appendAudit('PRICING_PARAM_UPDATED', p.name, `Changed value from ${p.value} to ${newValue}`);
          postJson('/api/admin/rules', 'POST', {
            action: 'update_param_value',
            slugId: paramId,
            value: newValue,
          });
          return { ...p, value: newValue };
        }
        return p;
      })
    );
    showToast('Updated pricing parameter value.');
  };

  const removePricingParameter = (paramId: string) => {
    const target = pricingParameters.find((p) => p.id === paramId);
    setPricingParameters((prev) => prev.filter((p) => p.id !== paramId));
    if (target) {
      appendAudit('PRICING_PARAM_REMOVED', target.name, 'Deleted custom pricing parameter');
    }
    postJson('/api/admin/rules', 'POST', { action: 'remove_param', slugId: paramId });
    showToast('Removed pricing parameter.');
  };

  const getProductBySlug = (slug: string) => {
    const normalizedSlug = SLUG_ALIASES[slug] || slug;
    return products.find((p) => p.slug === normalizedSlug || p.slug === slug);
  };

  const addVendorProduct = (input: {
    title: string;
    categorySlug: string;
    categoryName: string;
    metalType?: 'gold' | 'silver';
    silverPurity?: SilverPurity;
    karat: Karat;
    colour: 'yellow' | 'rose' | 'white';
    netWeightG: number;
    makingRuleValue: number;
    wastagePercent?: number;
    stoneCharge?: number;
    huid: string;
    description: string;
    sizeLabel?: string;
    stock?: number;
  }): CatalogProduct => {
    const imageMap: Record<string, string> = {
      rings: '/images/jewellery_gold_ring.jpg',
      earrings: '/images/jewellery_gold_earrings.jpg',
      pendants: '/images/jewellery_gold_pendant.jpg',
      mangalsutras: '/images/jewellery_gold_mangalsutra.jpg',
      'bangles-bracelets': '/images/jewellery_gold_mangalsutra.jpg',
      chains: '/images/jewellery_gold_chain.jpg',
      silver: '/images/jewellery_gold_pendant.jpg',
      coins: '/images/hero_giva_gold_campaign.jpg',
    };
    const img = imageMap[input.categorySlug] || '/images/jewellery_gold_ring.jpg';
    const num = products.length + 1;
    const activeVendorName =
      currentUser?.role === 'vendor' ? currentUser.fullName || 'Zaveri & Sons Jewellers' : 'Zaveri & Sons Jewellers';
    const activeVendorCity = currentUser?.city || 'Mumbai';

    const created: CatalogProduct = {
      id: `prod-live-${Date.now()}`,
      title: input.title,
      slug: `suwarna-${input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${num}`,
      categorySlug: input.categorySlug,
      categoryName: input.categoryName,
      metalType: input.metalType || 'gold',
      silverPurity: input.silverPurity,
      karat: input.karat,
      colour: input.colour,
      netWeightG: input.netWeightG,
      stoneWeightG: 0,
      stoneCharge: input.stoneCharge || 0,
      wastagePercent: input.wastagePercent || 0,
      makingRuleType: 'percent',
      makingRuleValue: input.makingRuleValue,
      huid: input.huid.toUpperCase(),
      isDemo: false,
      images: [img, '/images/hero_giva_gold_campaign.jpg'],
      description: input.description || `Certified ${input.karat} ${input.categoryName.toLowerCase()} with BIS HUID ${input.huid}.`,
      variants: [
        {
          id: `var-live-${Date.now()}`,
          size: input.sizeLabel || 'Standard',
          stock: input.stock || 10,
          sku: `SS-${num}-${input.karat}`,
        },
      ],
      vendorId: currentUser?.vendorId || 'v-01',
      vendorName: activeVendorName,
      vendorCity: activeVendorCity,
      status: 'active',
      isDealOfDay: false,
      isBestSeller: false,
    };

    setProducts((prev) => [created, ...prev]);
    appendAudit('PRODUCT_PUBLISHED', created.title, `Weight: ${created.netWeightG}g ${created.karat}, HUID: ${created.huid}`);
    postJson('/api/products', 'POST', {
      title: created.title,
      slug: created.slug,
      categorySlug: created.categorySlug,
      metalType: created.metalType,
      silverPurity: created.silverPurity,
      karat: created.karat,
      colour: created.colour,
      netWeightG: created.netWeightG,
      makingRuleValue: created.makingRuleValue,
      wastagePercent: created.wastagePercent,
      stoneCharge: created.stoneCharge,
      huid: created.huid,
      description: created.description,
      imageUrl: img,
      sizeLabel: input.sizeLabel || 'Standard',
      stock: input.stock || 10,
    });
    showToast(`Published "${created.title}" to Suwarna Setu marketplace!`);
    return created;
  };

  const toggleProductStatus = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const next = p.status === 'paused' ? 'active' : 'paused';
          appendAudit('PRODUCT_STATUS_CHANGED', p.title, `Changed status to ${next}`);
          postJson('/api/products', 'PATCH', { id: productId, status: next });
          return { ...p, status: next };
        }
        return p;
      })
    );
    showToast('Updated product listing status.');
  };

  const reviewVendorKyc = (vendorId: string, nextStatus: VendorRecord['status'], note: string) => {
    const v = vendorsList.find((item) => item.id === vendorId);
    setVendorsList((prev) =>
      prev.map((item) =>
        item.id === vendorId ? { ...item, status: nextStatus, reviewNote: note } : item
      )
    );
    if (v) {
      appendAudit(`VENDOR_${nextStatus.toUpperCase()}`, v.name, note || `Status updated to ${nextStatus}`);
    }
    postJson('/api/admin/vendors', 'PATCH', { vendorId, status: nextStatus, reviewNote: note });
    showToast(`Vendor status updated to ${nextStatus.replace('_', ' ')}.`);
  };

  const approveVendor = (vendorId: string) => {
    reviewVendorKyc(vendorId, 'approved', 'KYC, GSTIN, PAN & BIS licence verified');
  };

  const rejectVendor = (vendorId: string) => {
    reviewVendorKyc(vendorId, 'rejected', 'KYC documents rejected by compliance team');
  };

  const dispatchOrderToAgent = (orderId: string) => {
    setOrdersQueue((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, status: 'awaiting_agent_check', agent: 'Rajesh Sharma' } : ord
      )
    );
    appendAudit('ORDER_DISPATCHED_TO_AGENT', orderId, 'Assigned to field agent Rajesh Sharma for purity scale verification');
    postJson('/api/orders', 'PATCH', { action: 'dispatch_agent', orderId });
    showToast(`Order ${orderId} dispatched to Purity Agent Rajesh Sharma!`);
  };

  const recordPurityCheck = (orderId: string, actualWeight: number) => {
    setOrdersQueue((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const isSilverOrder = ord.productTitle.toLowerCase().includes('silver');
          const rate = isSilverOrder
            ? ord.productTitle.includes('925')
              ? silverRates['925']
              : silverRates['999']
            : goldRates[ord.karat] || goldRates['18K'];
          const refund = calculateWeightVarianceRefund(
            ord.declaredWeightG,
            actualWeight,
            rate,
            priceRules.makingChargePercent,
            priceRules.gstGoldPercent,
            priceRules.gstMakingPercent
          );
          appendAudit(
            'PURITY_VERIFIED',
            ord.id,
            `Declared ${ord.declaredWeightG}g, Measured ${actualWeight}g, Auto-Refund: ₹${refund.refundAmount}`
          );
          postJson('/api/orders', 'PATCH', {
            action: 'purity_check',
            orderId,
            actualWeightG: actualWeight,
            refundAmount: refund.refundAmount,
          });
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
    showToast(`Purity check recorded for ${orderId}. Variance settled automatically.`);
  };

  const advanceOrderLifecycle = (orderId: string, stage: OrderLifecycleStage) => {
    setOrdersQueue((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, lifecycleStage: stage } : ord))
    );
    appendAudit('ORDER_STAGE_UPDATED', orderId, `Transitioned lifecycle stage to "${stage.replace('_', ' ')}"`);
    postJson('/api/orders', 'PATCH', { action: 'lifecycle', orderId, lifecycleStage: stage });
    showToast(`Order ${orderId} updated to ${stage.replace('_', ' ')}.`);
  };

  const requestOrderReturn = (orderId: string, reason: string) => {
    setOrdersQueue((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? { ...ord, lifecycleStage: 'return_requested', returnReason: reason, refundStatus: 'pending' }
          : ord
      )
    );
    appendAudit('RETURN_REQUESTED', orderId, reason);
    postJson('/api/orders', 'PATCH', { action: 'return_request', orderId, reason });
    showToast(`Return request submitted for ${orderId}.`);
  };

  const approveSettlementBatch = (vendorName: string) => {
    setOrdersQueue((prev) =>
      prev.map((ord) =>
        ord.vendorName === vendorName && ord.settlementStatus === 'pending'
          ? { ...ord, settlementStatus: 'approved' }
          : ord
      )
    );
    appendAudit('SETTLEMENT_APPROVED', vendorName, 'Finance approved vendor payout batch');
    postJson('/api/orders', 'PATCH', { action: 'settlement', vendorName, settlementStatus: 'approved' });
    showToast(`Approved payout batch for ${vendorName}.`);
  };

  const markSettlementPaid = (vendorName: string) => {
    setOrdersQueue((prev) =>
      prev.map((ord) =>
        ord.vendorName === vendorName && ord.settlementStatus !== 'paid'
          ? { ...ord, settlementStatus: 'paid' }
          : ord
      )
    );
    appendAudit('SETTLEMENT_PAID', vendorName, 'Payout settled via NEFT/IMPS');
    postJson('/api/orders', 'PATCH', { action: 'settlement', vendorName, settlementStatus: 'paid' });
    showToast(`Marked settlement paid for ${vendorName}!`);
  };

  const registerCheckoutOrder = async (order: {
    orderNumber: string;
    customerName: string;
    productTitle: string;
    vendorName: string;
    karat: Karat;
    declaredWeightG: number;
    totalAmount: number;
    huid: string;
    city?: string;
    shippingAddress?: Record<string, unknown>;
  }) => {
    const newOrder: OrderRecord = {
      id: order.orderNumber,
      customer: order.customerName,
      customerEmail: currentUser?.email,
      city: order.city || 'Mumbai',
      productTitle: order.productTitle,
      vendorName: order.vendorName,
      karat: order.karat,
      declaredWeightG: order.declaredWeightG,
      actualWeightG: null,
      totalAmount: order.totalAmount,
      commissionAmount: Math.round(order.totalAmount * 0.012),
      status: 'pending_dispatch',
      lifecycleStage: 'confirmed',
      settlementStatus: 'pending',
      refundAmount: 0,
      refundStatus: 'pending',
      huid: order.huid,
      agent: 'Pending dispatch',
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
    };
    setOrdersQueue((prev) => [newOrder, ...prev]);
    appendAudit('ORDER_PLACED', order.orderNumber, `${order.customerName} placed order worth ₹${order.totalAmount}`);
    await postJson('/api/orders', 'POST', {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: currentUser?.email,
      productTitle: order.productTitle,
      vendorName: order.vendorName,
      karat: order.karat,
      declaredWeightG: order.declaredWeightG,
      totalAmount: order.totalAmount,
      huid: order.huid,
      city: order.city || 'Mumbai',
      shippingAddress: order.shippingAddress,
    });
  };

  const submitInquiry = (inquiry: Omit<BuyerInquiry, 'id' | 'status' | 'createdAt'>) => {
    const created: BuyerInquiry = {
      ...inquiry,
      id: `RFQ-2026-${Math.floor(200 + Math.random() * 799)}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setRfqInquiries((prev) => [created, ...prev]);
    appendAudit('RFQ_SUBMITTED', created.id, `Buyer ${created.buyerName} requested quote from ${created.vendorName}`);
    postJson('/api/rfqs', 'POST', {
      inquiryCode: created.id,
      buyerName: created.buyerName,
      buyerPhone: created.buyerPhone,
      buyerCity: created.buyerCity,
      productId: created.productId,
      productTitle: created.productTitle,
      vendorId: created.vendorId,
      vendorName: created.vendorName,
      karat: created.karat,
      desiredWeightG: created.desiredWeightG,
      quantity: created.quantity,
      budgetINR: created.budgetINR,
      notes: created.notes,
    });
    showToast(`Inquiry ${created.id} sent directly to ${created.vendorName}!`);
  };

  const sendVendorQuote = (inquiryId: string, quotedAmountINR: number, vendorReply: string) => {
    setRfqInquiries((prev) =>
      prev.map((inq) =>
        inq.id === inquiryId ? { ...inq, status: 'quoted', quotedAmountINR, vendorReply } : inq
      )
    );
    appendAudit('RFQ_QUOTED', inquiryId, `Quoted ₹${quotedAmountINR.toLocaleString('en-IN')}`);
    postJson('/api/rfqs', 'PATCH', {
      inquiryCode: inquiryId,
      status: 'quoted',
      quotedAmountINR,
      vendorReply,
    });
    showToast(`Quote sent to buyer for ${inquiryId}!`);
  };

  const convertRfqToCart = (inquiryId: string) => {
    const inq = rfqInquiries.find((r) => r.id === inquiryId);
    if (!inq) return;
    const matched = products.find((p) => p.id === inq.productId) || products[0];
    if (matched) {
      const unitProduct: CatalogProduct = {
        ...matched,
        title: inq.productTitle || matched.title,
        karat: inq.karat,
        netWeightG: inq.desiredWeightG || matched.netWeightG,
      };
      addToCart(unitProduct, `Quoted (${inq.desiredWeightG}g ${inq.karat})`, inq.quantity);
    }
    setRfqInquiries((prev) => prev.map((r) => (r.id === inquiryId ? { ...r, status: 'closed' } : r)));
    appendAudit('RFQ_ACCEPTED', inquiryId, `Converted quote ₹${inq.quotedAmountINR || inq.budgetINR} to bag`);
    postJson('/api/rfqs', 'PATCH', {
      inquiryCode: inquiryId,
      status: 'closed',
      quotedAmountINR: inq.quotedAmountINR,
      vendorReply: inq.vendorReply,
    });
  };

  // Cart operations (handles both Gold and Silver rates accurately)
  const addToCart = (product: CatalogProduct, variantSize?: string, qty: number = 1) => {
    const isSilver = product.metalType === 'silver';
    const ratePerGram = isSilver
      ? silverRates[product.silverPurity || '999']
      : goldRates[product.karat];
    const breakdown = computeProductPrice(product);
    const lockedUntil = Date.now() + PRICE_LOCK_DURATION_MS;

    setCart((prev) => {
      const resolvedSize = variantSize || product.variants[0]?.size || 'Standard';
      const existingIdx = prev.findIndex(
        (i) => i.product.id === product.id && i.variantSize === resolvedSize
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          qty: updated[existingIdx].qty + qty,
          lockedUntil,
        };
        return updated;
      }

      return [
        ...prev,
        {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          product,
          variantSize: resolvedSize,
          qty,
          lockedRatePerGram: ratePerGram,
          lockedBreakdown: breakdown,
          lockedUntil,
        },
      ];
    });

    showToast(`Added "${product.title}" to bag with 15-min price lock!`);
  };

  const removeFromCart = (cartLineId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartLineId));
    showToast('Item removed from bag.');
  };

  const updateCartQty = (cartLineId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartLineId);
      return;
    }
    setCart((prev) => prev.map((item) => (item.id === cartLineId ? { ...item, qty } : item)));
  };

  const clearCart = () => setCart([]);

  const refreshPriceLock = (cartLineId?: string) => {
    setCart((prev) =>
      prev.map((item) => {
        if (!cartLineId || item.id === cartLineId) {
          const freshBreakdown = computeProductPrice(item.product);
          const isSilver = item.product.metalType === 'silver';
          const freshRate = isSilver
            ? silverRates[item.product.silverPurity || '999']
            : goldRates[item.product.karat];
          return {
            ...item,
            lockedRatePerGram: freshRate,
            lockedBreakdown: freshBreakdown,
            lockedUntil: Date.now() + PRICE_LOCK_DURATION_MS,
          };
        }
        return item;
      })
    );
    showToast('Bullion price lock renewed for 15 minutes.');
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.lockedBreakdown.totalStatutory * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      postJson('/api/user-state', 'POST', {
        action: 'toggle_wishlist',
        productId,
        wishlisted: !exists,
      });
      if (exists) {
        showToast('Removed from wishlist.');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to wishlist!');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const updateGoldRate = (karat: Karat, newRate: number, reason: string) => {
    const oldRate = goldRates[karat];
    setGoldRates((prev) => ({ ...prev, [karat]: newRate }));
    setRateUpdatedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST');
    setRateOverrideLog((prev) => [
      { karat, oldRate, newRate, reason, timestamp: new Date().toISOString() },
      ...prev,
    ]);
    appendAudit('GOLD_RATE_OVERRIDE', `${karat} Bullion Rate`, `₹${oldRate} → ₹${newRate}/g (${reason})`);
    postJson('/api/admin/rates', 'POST', {
      metal: 'gold',
      karatOrPurity: karat,
      newRate,
      reason,
    });
    showToast(`Updated ${karat} gold rate to ₹${newRate.toLocaleString('en-IN')}/g`);
  };

  const updateSilverRate = (purity: SilverPurity, newRate: number, reason: string) => {
    const oldRate = silverRates[purity];
    setSilverRates((prev) => ({ ...prev, [purity]: newRate }));
    setRateUpdatedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST');
    setRateOverrideLog((prev) => [
      { karat: `Silver ${purity}`, oldRate, newRate, reason, timestamp: new Date().toISOString() },
      ...prev,
    ]);
    appendAudit('SILVER_RATE_OVERRIDE', `Silver ${purity}`, `₹${oldRate} → ₹${newRate}/g (${reason})`);
    postJson('/api/admin/rates', 'POST', {
      metal: 'silver',
      karatOrPurity: purity,
      newRate,
      reason,
    });
    showToast(`Updated Silver ${purity} rate to ₹${newRate.toLocaleString('en-IN')}/g`);
  };

  const updatePriceRules = (newRules: Partial<PriceRulesState>) => {
    setPriceRules((prev) => ({ ...prev, ...newRules }));
    appendAudit('PRICE_RULES_UPDATED', 'Platform Pricing Engine', JSON.stringify(newRules));
    postJson('/api/admin/rules', 'POST', { action: 'update_rules', rules: newRules });
    showToast('Updated platform pricing rules & statutory tax configuration.');
  };

  const createRoom = (name: string, description: string = '', occasionDate?: string): UserRoom => {
    const shareToken = `share-${Math.random().toString(36).substring(2, 10)}`;
    const newRoom: UserRoom = {
      id: `room-${Date.now()}`,
      name,
      description,
      theme: 'classic-gold',
      occasionDate,
      items: [],
      shareToken,
      isPublic: true,
      createdAt: new Date().toISOString(),
    };
    setRooms((prev) => [newRoom, ...prev]);
    postJson('/api/user-state', 'POST', {
      action: 'create_room',
      name,
      description,
      occasionDate,
      shareToken,
    });
    showToast(`Created board "${name}"!`);
    return newRoom;
  };

  const addToRoom = (roomId: string, productId: string, note?: string) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id === roomId) {
          if (room.items.some((i) => i.productId === productId)) return room;
          postJson('/api/user-state', 'POST', {
            action: 'add_room_item',
            roomId,
            productId,
            note,
          });
          return {
            ...room,
            items: [...room.items, { productId, note, addedAt: new Date().toISOString() }],
          };
        }
        return room;
      })
    );
    showToast('Pinned piece to your Room!');
  };

  const removeFromRoom = (roomId: string, productId: string) => {
    setRooms((prev) =>
      prev.map((room) =>
        room.id === roomId ? { ...room, items: room.items.filter((i) => i.productId !== productId) } : room
      )
    );
    postJson('/api/user-state', 'POST', { action: 'remove_room_item', roomId, productId });
    showToast('Removed piece from Room.');
  };

  const deleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    postJson('/api/user-state', 'POST', { action: 'delete_room', roomId });
    showToast('Deleted Room.');
  };

  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        isHydrated,
        usersDirectory,
        loginWithEmail,
        loginAsDemoRole,
        registerCustomer,
        registerVendor,
        updateUserRole,
        logout,
        goldRates,
        silverRates,
        rateUpdatedAt,
        feedHealth,
        rateOverrideLog,
        updateGoldRate,
        updateSilverRate,
        priceRules,
        updatePriceRules,
        pricingParameters,
        addPricingParameter,
        togglePricingParameter,
        updatePricingParameterValue,
        removePricingParameter,
        vendorsList,
        approveVendor,
        rejectVendor,
        reviewVendorKyc,
        products,
        getProductBySlug,
        computeProductPrice,
        computeCustomPrice,
        addVendorProduct,
        toggleProductStatus,
        ordersQueue,
        dispatchOrderToAgent,
        recordPurityCheck,
        advanceOrderLifecycle,
        requestOrderReturn,
        approveSettlementBatch,
        markSettlementPaid,
        registerCheckoutOrder,
        rfqInquiries,
        submitInquiry,
        sendVendorQuote,
        convertRfqToCart,
        auditLog,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartTotal,
        cartCount,
        refreshPriceLock,
        wishlist,
        toggleWishlist,
        isInWishlist,
        rooms,
        createRoom,
        addToRoom,
        removeFromRoom,
        deleteRoom,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[var(--ink)] text-white px-5 py-3 rounded-xl shadow-xl text-xs font-medium border border-white/10"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
