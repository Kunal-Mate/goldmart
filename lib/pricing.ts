/**
 * Gold Marketplace - Pricing Engine
 * Server-side source of truth for gold jewellery pricing.
 * Formula:
 * P = (R_k * W) + M + G_g + G_m + A
 *
 * R_k = Rate per gram for karat k
 * W   = Net gold weight in grams
 * M   = Making charge (default 13% of gold value, or custom rule)
 * G_g = GST on gold (statutory default 3%)
 * G_m = GST on making (statutory default 5%)
 * A   = Admin-defined extra visible lines (hallmark, packaging, insurance, etc.)
 */

export type Karat = '24K' | '22K' | '18K' | '14K' | '9K';

export const KARAT_FINENESS: Record<Karat, number> = {
  '24K': 0.999, // 99.9%
  '22K': 0.916, // 91.6%
  '18K': 0.75,  // 75.0%
  '14K': 0.585, // 58.5%
  '9K': 0.375,  // 37.5%
};

export interface ExtraLineItem {
  id: string;
  name: string;
  amount: number; // Flat fee or precomputed fee
  taxApplicable?: boolean;
}

export interface PricingRuleConfig {
  makingChargePercent: number; // default 13%
  gstGoldPercent: number;      // default 3%
  gstMakingPercent: number;    // default 5%
  applyAlternative18Gst?: boolean; // Comparison mode for user-note audit
}

export interface PriceBreakdown {
  karat: Karat;
  netWeightGrams: number;
  ratePerGram: number;
  goldValue: number;
  makingCharge: number;
  makingChargePercent: number;
  gstOnGold: number;
  gstOnMaking: number;
  gstTotal: number;
  extras: { name: string; amount: number }[];
  extrasTotal: number;
  totalStatutory: number;
  totalDisplay: number; // Rounded to whole rupees for customers
  alternative18GstTotal?: number; // 18% mode for comparison/notes
  calculatedAt?: string;
}

export const DEFAULT_PRICE_RULES: PricingRuleConfig = {
  makingChargePercent: 13,
  gstGoldPercent: 3,
  gstMakingPercent: 5,
  applyAlternative18Gst: false,
};

/**
 * Helper to round to 2 decimal places (paise)
 */
export function roundPaise(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates karat-specific rate given base 24K rate or explicit karat rate.
 */
export function getRateForKarat(base24kRate: number, karat: Karat): number {
  if (karat === '24K') return base24kRate;
  return roundPaise(base24kRate * KARAT_FINENESS[karat]);
}

/**
 * Computes price breakdown.
 * @param ratePerGram - The exact per-gram rate for the given karat (e.g. 9593 for 18K)
 * @param netWeightGrams - Weight of gold in grams
 * @param config - Pricing rules (making charges, tax percentages)
 * @param extras - Any admin-defined visible lines (hallmark, cert, etc.)
 */
export function calculateJewelleryPrice(
  ratePerGram: number,
  netWeightGrams: number,
  karat: Karat,
  config: Partial<PricingRuleConfig> = {},
  extras: ExtraLineItem[] = []
): PriceBreakdown {
  const rules: PricingRuleConfig = { ...DEFAULT_PRICE_RULES, ...config };

  // 1. Gold Value = Rate * Weight
  const exactGoldValue = ratePerGram * netWeightGrams;
  const goldValue = roundPaise(exactGoldValue);

  // 2. Making Charge = Making % * Gold Value
  const exactMakingCharge = exactGoldValue * (rules.makingChargePercent / 100);
  const makingCharge = roundPaise(exactMakingCharge);

  // 3. GST on Gold (statutory default 3%)
  const exactGstOnGold = exactGoldValue * (rules.gstGoldPercent / 100);
  const gstOnGold = roundPaise(exactGstOnGold);

  // 4. GST on Making (statutory default 5%)
  const exactGstOnMaking = exactMakingCharge * (rules.gstMakingPercent / 100);
  const gstOnMaking = roundPaise(exactGstOnMaking);

  const gstTotal = roundPaise(gstOnGold + gstOnMaking);

  // 5. Admin Extras (visible line items)
  const extrasTotal = roundPaise(
    extras.reduce((sum, item) => sum + item.amount, 0)
  );

  // 6. Statutory Total = exact sum rounded to paise to prevent intermediate penny-rounding drift
  const totalStatutory = roundPaise(
    exactGoldValue + exactMakingCharge + exactGstOnGold + exactGstOnMaking + extrasTotal
  );

  // 7. Alternative 18% Total for notes / CA comparison mode (18% on gold + making)
  const gst18 = roundPaise((exactGoldValue + exactMakingCharge) * 0.18);
  const alternative18GstTotal = roundPaise(
    exactGoldValue + exactMakingCharge + gst18 + extrasTotal
  );

  return {
    karat,
    netWeightGrams,
    ratePerGram,
    goldValue,
    makingCharge,
    makingChargePercent: rules.makingChargePercent,
    gstOnGold,
    gstOnMaking,
    gstTotal,
    extras: extras.map((e) => ({ name: e.name, amount: e.amount })),
    extrasTotal,
    totalStatutory,
    totalDisplay: Math.round(totalStatutory),
    alternative18GstTotal,
    calculatedAt: '2026-11-23T12:45:00.000Z',
  };
}

/**
 * Calculates weight variance refund if actual delivered weight is less than declared.
 */
export function calculateWeightVarianceRefund(
  declaredWeight: number,
  actualWeight: number,
  lockedRatePerGram: number,
  makingChargePercent: number = 13,
  gstGoldPercent: number = 3,
  gstMakingPercent: number = 5
): { diffWeightGrams: number; refundAmount: number } {
  if (actualWeight >= declaredWeight) {
    return { diffWeightGrams: 0, refundAmount: 0 };
  }

  const diffWeight = roundPaise(declaredWeight - actualWeight);
  const diffGold = roundPaise(diffWeight * lockedRatePerGram);
  const diffMaking = roundPaise(diffGold * (makingChargePercent / 100));
  const diffGstGold = roundPaise(diffGold * (gstGoldPercent / 100));
  const diffGstMaking = roundPaise(diffMaking * (gstMakingPercent / 100));

  const totalRefund = roundPaise(diffGold + diffMaking + diffGstGold + diffGstMaking);

  return {
    diffWeightGrams: diffWeight,
    refundAmount: totalRefund,
  };
}

/**
 * Formats a number to Indian currency format (e.g. ₹11,190 or ₹1,12,345.50)
 */
export function formatINR(amount: number, includeDecimals: boolean = false): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(amount);

  return formatted;
}
