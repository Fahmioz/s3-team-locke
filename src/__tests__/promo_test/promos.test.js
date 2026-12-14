// Feature: Promotions (Owner: 2410493)
// Unit tests for promo normalization, discount calculation, public limits, 1-per-person guard, and exact voucher grants.
import { describe, it, expect } from "vitest";
import {
  normalizePromoCode,
  isVipUser,
  calculateDiscount,
  validatePromoEligibility,
} from "../../../features/promos/promos.js";

const SAMPLE_PROMO = {
  shopId: "2410493-jazz-coffee",
  code: "JAZZ10",
  discountType: "percent",
  discountValue: 10,
  minSpend: 10,
  maxUses: 20,
  publicUsedCount: 5,
  active: true,
  grantedVouchers: [{ email: "vip@campus.edu", uses: 2 }],
};

describe("Promotions helpers", () => {
  it("normalizes promo codes by trimming and uppercasing", () => {
    expect(normalizePromoCode("  jazz10  ")).toBe("JAZZ10");
  });

  it("identifies VIP users case-insensitively", () => {
    expect(isVipUser(SAMPLE_PROMO, "VIP@CAMPUS.EDU")).toBe(true);
    expect(isVipUser(SAMPLE_PROMO, "regular@campus.edu")).toBe(false);
  });

  it("calculates percentage and fixed discounts without exceeding subtotal", () => {
    expect(calculateDiscount(SAMPLE_PROMO, 20)).toBe(2);
    expect(
      calculateDiscount(
        { ...SAMPLE_PROMO, discountType: "fixed", discountValue: 50 },
        20
      )
    ).toBe(20);
  });

  it("rejects promo from another vendor shop", () => {
    const result = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "other-shop",
      subtotal: 20,
      userEmail: "regular@campus.edu",
      userRedemptions: 0,
    });
    expect(result.valid).toBe(false);
  });

  it("rejects promo when subtotal is below minSpend", () => {
    const result = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 5,
      userEmail: "regular@campus.edu",
      userRedemptions: 0,
    });
    expect(result.valid).toBe(false);
  });

  it("blocks non-VIP users after 1 redemption or when public maxUses is reached", () => {
    const repeatUser = validatePromoEligibility({
      promo: SAMPLE_PROMO,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "regular@campus.edu",
      userRedemptions: 1,
    });
    expect(repeatUser.valid).toBe(false);

    const cappedPromo = validatePromoEligibility({
      promo: { ...SAMPLE_PROMO, maxUses: 5, publicUsedCount: 5 },
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "newstudent@campus.edu",
      userRedemptions: 0,
    });
    expect(cappedPromo.valid).toBe(false);
  });

  it("allows VIP users up to their exact granted voucher uses even when public cap is full", () => {
    const cappedPromo = { ...SAMPLE_PROMO, maxUses: 5, publicUsedCount: 5 };

    const firstUse = validatePromoEligibility({
      promo: cappedPromo,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "vip@campus.edu",
      userRedemptions: 1,
    });
    expect(firstUse.valid).toBe(true);

    const exhaustedVip = validatePromoEligibility({
      promo: cappedPromo,
      shopId: "2410493-jazz-coffee",
      subtotal: 20,
      userEmail: "vip@campus.edu",
      userRedemptions: 2,
    });
    expect(exhaustedVip.valid).toBe(false);
  });
});
