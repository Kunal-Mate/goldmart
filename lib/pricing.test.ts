import { describe, it, expect } from 'vitest';
import {
  calculateJewelleryPrice,
  calculateWeightVarianceRefund,
  formatINR,
  KARAT_FINENESS,
} from './pricing';

describe('Pricing Engine (lib/pricing.ts)', () => {
  /**
   * Verified against Giva's 23 Nov 2026 18K gold rate: ₹9,593 per gram, 13% making charges.
   *
   * Worked 1g piece:
   * - Gold value: 9,593.00
   * - Making charge 13%: 1,247.09
   * - GST on gold 3%: 287.79
   * - GST on making 5%: 62.35
   * - Total statutory: 11,190.23
   * - 18% variant: 12,791.31
   */
  it('calculates exact statutory total for 1g piece @ ₹9,593 (18K, 13% making)', () => {
    const rate = 9593;
    const weight = 1.0;
    const result = calculateJewelleryPrice(rate, weight, '18K', {
      makingChargePercent: 13,
      gstGoldPercent: 3,
      gstMakingPercent: 5,
    });

    expect(result.goldValue).toBe(9593.00);
    expect(result.makingCharge).toBe(1247.09);
    expect(result.gstOnGold).toBe(287.79);
    expect(result.gstOnMaking).toBe(62.35);
    expect(result.totalStatutory).toBe(11190.23);
    expect(result.totalDisplay).toBe(11190);
    expect(result.alternative18GstTotal).toBe(12791.31);
  });

  /**
   * Worked 1.5g piece:
   * - Gold value: 14,389.50
   * - Making charge 13%: 1,870.64
   * - GST on gold 3%: 431.69
   * - GST on making 5%: 93.53
   * - Total statutory: 16,785.35
   * - 18% variant: 19,186.96
   */
  it('calculates exact statutory total for 1.5g piece @ ₹9,593 (18K, 13% making)', () => {
    const rate = 9593;
    const weight = 1.5;
    const result = calculateJewelleryPrice(rate, weight, '18K', {
      makingChargePercent: 13,
      gstGoldPercent: 3,
      gstMakingPercent: 5,
    });

    expect(result.goldValue).toBe(14389.50);
    expect(result.makingCharge).toBe(1870.64);
    expect(result.gstOnGold).toBe(431.69);
    expect(result.gstOnMaking).toBe(93.53);
    expect(result.totalStatutory).toBe(16785.35);
    expect(result.totalDisplay).toBe(16785);
    expect(result.alternative18GstTotal).toBe(19186.96);
  });

  it('includes admin visible extras without hiding charges', () => {
    const rate = 9593;
    const weight = 1.0;
    const result = calculateJewelleryPrice(
      rate,
      weight,
      '18K',
      { makingChargePercent: 13, gstGoldPercent: 3, gstMakingPercent: 5 },
      [
        { id: '1', name: 'BIS Hallmarking Fee', amount: 45.00 },
        { id: '2', name: 'Insured Transit Box', amount: 99.00 },
      ]
    );

    expect(result.extrasTotal).toBe(144.00);
    expect(result.totalStatutory).toBe(11190.23 + 144.00);
    expect(result.extras).toHaveLength(2);
  });

  it('calculates weight variance refund when actual weight is lower', () => {
    // Declared 1.5g, actual delivered 1.45g (0.05g difference)
    const refund = calculateWeightVarianceRefund(1.5, 1.45, 9593, 13, 3, 5);

    expect(refund.diffWeightGrams).toBe(0.05);
    // Gold diff: 0.05 * 9593 = 479.65
    // Making diff: 479.65 * 13% = 62.35
    // GST gold diff: 479.65 * 3% = 14.39
    // GST making diff: 62.35 * 5% = 3.12
    // Total refund: 479.65 + 62.35 + 14.39 + 3.12 = 559.51
    expect(refund.refundAmount).toBe(559.51);
  });

  it('correctly formats Indian Rupee numbers', () => {
    expect(formatINR(11190)).toContain('11,190');
    expect(formatINR(112345)).toContain('1,12,345');
  });

  it('preserves accurate fineness standard multipliers', () => {
    expect(KARAT_FINENESS['24K']).toBe(0.999);
    expect(KARAT_FINENESS['22K']).toBe(0.916);
    expect(KARAT_FINENESS['18K']).toBe(0.75);
    expect(KARAT_FINENESS['14K']).toBe(0.585);
    expect(KARAT_FINENESS['9K']).toBe(0.375);
  });
});
