// Feature: promos
// Owner: 2410493
// Unit tests for promo normalization, discount calculation, public limits, 1-per-person guard, and exact voucher grants.

import { describe, it, expect } from "vitest";
import {
  normalizeCode,
  normalizeEmail,
  isVipUser,
  calculateDiscount,
  validatePromoEligibility,
} from "../../features/promos/promos.js";

const SAMPLE_PROMO = {
  shopId: "2410493-jazz-coffee",
  code: "JAZZ10",
  description: "First 10 persons only",
  discountType: "percent",
  discountValue: 10,
  minSpend: 10,
  maxUses: 5,
  grantedVouchers: [{ email: "vip@student.iium.edu.my", uses: 2 }],
  active: true,
};

describe("promos logic (owner 2410493)", () => {
  it("normalizes codes and emails cleanly", () => {
    expect(normalizeCode("  jazz10 ")).toBe("JAZZ10");
    expect(normalizeEmail("  VIP@Student.IIUM.edu.my ")).toBe(
      "vip@student.iium.edu.my"
    );
  });

  it("calculates percentage and fixed discounts and clamps total at zero", () => {
    expect(calculateDiscount({ discountType: "percent", discountValue: 20 }, 25)).toBe(5);
    expect(calculateDiscount({ discountType: "fixed", discountValue: 4 }, 15)).toBe(4);
    expect(calculateDiscount({ discountType: "fixed", discountValue: 10 }, 6)).toBe(6);
  });

  it("allows 1 redemption for a regular public student and blocks a 2nd attempt", () => {
    const firstTry = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "normal@student.iium.edu.my",
      publicUsedCount: 2,
      userPublicUsedCount: 0,
      userVipUsedCount: 0,
    });
    expect(firstTry.valid).toBe(true);
    expect(firstTry.isVip).toBe(false);

    const secondTry = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "normal@student.iium.edu.my",
      publicUsedCount: 3,
      userPublicUsedCount: 1,
      userVipUsedCount: 0,
    });
    expect(secondTry.valid).toBe(false);
  });

  it("allows a student with 2 granted vouchers to redeem twice, then blocks on the 3rd try", () => {
    expect(isVipUser(SAMPLE_PROMO, "VIP@STUDENT.IIUM.EDU.MY")).toBe(true);

    // 1st voucher use (even when public cap 5/5 is full)
    const use1 = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "vip@student.iium.edu.my",
      publicUsedCount: 5,
      userPublicUsedCount: 0,
      userVipUsedCount: 0,
    });
    expect(use1.valid).toBe(true);
    expect(use1.isVip).toBe(true);
    expect(use1.remainingVipUses).toBe(2);

    // 2nd voucher use
    const use2 = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "vip@student.iium.edu.my",
      publicUsedCount: 5,
      userPublicUsedCount: 0,
      userVipUsedCount: 1,
    });
    expect(use2.valid).toBe(true);
    expect(use2.remainingVipUses).toBe(1);

    // 3rd attempt (all 2 granted vouchers used and public cap is full)
    const use3 = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "vip@student.iium.edu.my",
      publicUsedCount: 5,
      userPublicUsedCount: 0,
      userVipUsedCount: 2,
    });
    expect(use3.valid).toBe(false);
  });
});
