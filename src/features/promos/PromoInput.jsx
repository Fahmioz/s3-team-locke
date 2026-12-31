// Feature: promos
// Owner: 2410493
// Student cart checkout promo code selector, validator, and discount summary box.

import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase.js";
import { useShopPromos } from "./usePromos.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";
import "./promos.css";

function calculateDiscount(promo, subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!promo) return 0;

  if (promo.discountType === "percent") {
    const raw = (safeSubtotal * Number(promo.discountValue || 0)) / 100;
    return Math.min(safeSubtotal, Number(raw.toFixed(2)));
  }

  return Math.min(safeSubtotal, Math.max(0, Number(promo.discountValue || 0)));
}

function PromoInput({
  shopId,
  subtotal,
  studentUid,
  studentEmail,
  appliedPromo,
  onApplyPromo,
}) {
  const { promos } = useShopPromos(shopId);
  const online = useOnlineStatus();
  const [codeInput, setCodeInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [checking, setChecking] = useState(false);

  const cleanEmail = String(studentEmail || "").trim().toLowerCase();
  const activePromos = promos.filter((p) => p.active === true);

  // Clear applied promo if cart switches to a different vendor or drops below minSpend
  useEffect(() => {
    if (!appliedPromo) return;
    if (appliedPromo.shopId !== shopId) {
      onApplyPromo(null);
      return;
    }
    const minSpend = Number(appliedPromo.minSpend) || 0;
    if (Number(subtotal) < minSpend) {
      onApplyPromo(null);
      setPromoError(`Promo removed: minimum spend is RM ${minSpend.toFixed(2)}.`);
      return;
    }
    const updatedDiscount = calculateDiscount(appliedPromo, subtotal);
    if (updatedDiscount !== appliedPromo.discountAmount) {
      onApplyPromo({
        ...appliedPromo,
        discountAmount: updatedDiscount,
      });
    }
  }, [shopId, subtotal, appliedPromo, onApplyPromo]);

  async function handleApplyCode(rawCode) {
    setPromoError("");
    const targetCode = String(rawCode ?? codeInput).trim().toUpperCase();

    if (!targetCode) {
      setPromoError("Please enter a promo code.");
      return;
    }

    if (!shopId) {
      setPromoError("No vendor selected for this cart.");
      return;
    }

    const found = promos.find(
      (p) => String(p.code || "").trim().toUpperCase() === targetCode
    );

    if (!found || found.shopId !== shopId) {
      setPromoError("Invalid promo code for this shop.");
      return;
    }

    if (found.active !== true) {
      setPromoError("This promo code is currently inactive.");
      return;
    }

    const minSpend = Number(found.minSpend) || 0;
    if (Number(subtotal) < minSpend) {
      setPromoError(`Minimum spend of RM ${minSpend.toFixed(2)} required.`);
      return;
    }

    setChecking(true);
    try {
      // Check student's past orders at this shop for this code
      let userPublicUses = 0;
      let userVipUses = 0;

      if (studentUid) {
        const ordersQ = query(
          collection(db, "orders"),
          where("studentUid", "==", studentUid),
          where("vendorId", "==", shopId)
        );
        const ordersSnap = await getDocs(ordersQ);
        ordersSnap.forEach((docSnap) => {
          const order = docSnap.data();
          if (String(order.promoCode || "").trim().toUpperCase() === targetCode) {
            if (order.isVipPromo === true) {
              userVipUses += 1;
            } else {
              userPublicUses += 1;
            }
          }
        });
      }

      const vouchers = Array.isArray(found.grantedVouchers)
        ? found.grantedVouchers
        : [];
      const vipGrant = cleanEmail
        ? vouchers.find(
            (v) => String(v.email || "").trim().toLowerCase() === cleanEmail
          )
        : null;
      const vipGrantedCount = Number(vipGrant?.uses || 0);
      const remainingVipUses = Math.max(0, vipGrantedCount - userVipUses);

      let isVip = false;
      if (remainingVipUses > 0) {
        isVip = true;
      } else {
        // Fallback to public redemption rules (1 per student, up to maxUses)
        if (userPublicUses >= 1) {
          setPromoError("You have already redeemed this public promo code.");
          setChecking(false);
          return;
        }
        const publicUsedCount = Number(found.publicUsedCount) || 0;
        const maxUses = Math.max(1, Number(found.maxUses) || 1);
        if (publicUsedCount >= maxUses) {
          setPromoError("This promo code has reached its public redemption limit.");
          setChecking(false);
          return;
        }
      }

      const discountAmount = calculateDiscount(found, subtotal);
      setCodeInput(targetCode);
      onApplyPromo({
        promoId: found.id,
        shopId: found.shopId,
        code: found.code,
        discountType: found.discountType,
        discountValue: Number(found.discountValue),
        minSpend,
        discountAmount,
        isVip,
      });
    } catch (err) {
      setPromoError(err.message || "Could not verify promo code.");
    } finally {
      setChecking(false);
    }
  }

  function handleRemove() {
    setPromoError("");
    setCodeInput("");
    onApplyPromo(null);
  }

  return (
    <div className="promo-cart-box">
      <label htmlFor="cart-promo-input" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
        Promo Code
      </label>

      {activePromos.length > 0 && (
        <div className="promo-chip-row">
          {activePromos.map((p) => {
            const isSelected = appliedPromo?.code === p.code;
            return (
              <button
                key={p.id}
                type="button"
                className={`promo-chip ${isSelected ? "promo-chip--active" : ""}`}
                onClick={() => handleApplyCode(p.code)}
                disabled={checking || !online}
              >
                {p.code} (
                {p.discountType === "percent"
                  ? `${p.discountValue}%`
                  : `RM ${Number(p.discountValue).toFixed(2)}`}
                )
              </button>
            );
          })}
        </div>
      )}

      <div className="promo-input-row">
        <input
          id="cart-promo-input"
          placeholder="Enter promo code"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          disabled={checking}
        />
        <button
          type="button"
          className="btn"
          style={{ width: "auto" }}
          onClick={() => handleApplyCode()}
          disabled={checking || !online}
        >
          {checking ? "Checking…" : "Apply"}
        </button>
      </div>

      {!online && <p className="muted">Applying a promo needs a connection.</p>}

      {promoError && (
        <p className="field-error" style={{ marginTop: "0.4rem" }}>
          {promoError}
        </p>
      )}

      {appliedPromo && (
        <div className="promo-applied-card">
          <div className="promo-applied-row">
            <div>
              <strong>{appliedPromo.code}</strong> applied
              {appliedPromo.isVip ? " (VIP Voucher)" : ""} · Saving{" "}
              <strong>RM {Number(appliedPromo.discountAmount).toFixed(2)}</strong>
            </div>
            <button
              type="button"
              className="btn promo-btn-secondary"
              style={{ width: "auto" }}
              onClick={handleRemove}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PromoInput;