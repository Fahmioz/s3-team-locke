// Feature: promos
// Owner: 2410493
// Pure validation, exact VIP voucher grants, and discount calculation helpers for shop promotions.

export function normalizeCode(code) {
  return String(code || "").trim().toUpperCase();
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function getVipGrant(promo, userEmail) {
  const email = normalizeEmail(userEmail);
  if (!email || !Array.isArray(promo?.grantedVouchers)) return null;
  return (
    promo.grantedVouchers.find((entry) => normalizeEmail(entry.email) === email) ||
    null
  );
}

export function isVipUser(promo, userEmail) {
  const grant = getVipGrant(promo, userEmail);
  return Boolean(grant && Number(grant.uses) > 0);
}

export function calculateDiscount(promo, subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const value = Math.max(0, Number(promo?.discountValue) || 0);

  if (promo?.discountType === "percent") {
    const pct = Math.min(100, value);
    return Number(((safeSubtotal * pct) / 100).toFixed(2));
  }

  return Number(Math.min(safeSubtotal, value).toFixed(2));
}

export function validatePromoEligibility({
  promo,
  shopId,
  subtotal,
  userEmail,
  publicUsedCount = 0,
  userPublicUsedCount = 0,
  userVipUsedCount = 0,
}) {
  if (!promo) {
    return { valid: false, reason: "Invalid promo code for this shop." };
  }

  if (promo.shopId !== shopId) {
    return { valid: false, reason: "This promo code belongs to a different shop." };
  }

  if (!promo.active) {
    return { valid: false, reason: "This promo code is currently inactive." };
  }

  const minSpend = Number(promo.minSpend) || 0;
  if (subtotal < minSpend) {
    return {
      valid: false,
      reason: `Minimum spend of RM ${minSpend.toFixed(2)} required.`,
    };
  }

  const grant = getVipGrant(promo, userEmail);
  const grantedUses = grant ? Math.max(0, Math.floor(Number(grant.uses) || 0)) : 0;
  const hasRemainingVipGrant = grantedUses > 0 && userVipUsedCount < grantedUses;

  // If the student still has remaining vendor-granted VIP uses, consume 1 VIP grant (no public cap check)
  if (hasRemainingVipGrant) {
    const discountAmount = calculateDiscount(promo, subtotal);
    const finalTotal = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
    return {
      valid: true,
      isVip: true,
      remainingVipUses: grantedUses - userVipUsedCount,
      discountAmount,
      finalTotal,
      reason: "",
    };
  }

  // Otherwise, enforce strict 1-use-per-person public rule + total public limit
  if (userPublicUsedCount >= 1) {
    return {
      valid: false,
      reason:
        grantedUses > 0
          ? `You have used all ${grantedUses} granted promo uses.`
          : "You have already redeemed this promo code (limit 1 per person).",
    };
  }

  const maxUses = Math.max(1, Math.floor(Number(promo.maxUses) || 1));
  if (publicUsedCount >= maxUses) {
    return {
      valid: false,
      reason: "This promo code has reached its redemption limit.",
    };
  }

  const discountAmount = calculateDiscount(promo, subtotal);
  const finalTotal = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  return {
    valid: true,
    isVip: false,
    remainingVipUses: 0,
    discountAmount,
    finalTotal,
    reason: "",
  };
}