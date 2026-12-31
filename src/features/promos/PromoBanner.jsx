// Feature: promos
// Owner: 2410493
// Student-facing shop coupon strip displaying active shop promos and personal VIP voucher grants.

import { useState } from "react";
import { useShopPromos } from "./usePromos.js";
import "./promos.css";

function PromoBanner({ shopId, userEmail }) {
  const { promos, fromCache } = useShopPromos(shopId);
  const [copiedCode, setCopiedCode] = useState("");

  const cleanEmail = String(userEmail || "").trim().toLowerCase();
  const activePromos = promos.filter((p) => p.active === true);

  if (activePromos.length === 0) {
    return null;
  }

  function handleCopy(code) {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? "" : prev));
    }, 2000);
  }

  return (
    <div className="promo-banner">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong style={{ fontSize: "0.95rem", color: "#14532d" }}>
          Available Shop Vouchers
        </strong>
        <span className="muted" style={{ fontSize: "0.78rem" }}>
          Tap a voucher to copy code
        </span>
      </div>

      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}

      <div className="promo-banner-strip">
        {activePromos.map((promo) => {
          const vouchers = Array.isArray(promo.grantedVouchers)
            ? promo.grantedVouchers
            : [];
          const vipGrant = cleanEmail
            ? vouchers.find(
                (v) => String(v.email || "").trim().toLowerCase() === cleanEmail && Number(v.uses) > 0
              )
            : null;

          return (
            <button
              key={promo.id}
              type="button"
              className={`promo-ticket ${vipGrant ? "promo-ticket--vip" : ""}`}
              onClick={() => handleCopy(promo.code)}
            >
              <div className="promo-ticket-top">
                <span className="promo-code-badge" style={{ marginRight: 0 }}>
                  {promo.code}
                </span>
                <span className="promo-discount-label" style={{ fontSize: "0.88rem" }}>
                  {promo.discountType === "percent"
                    ? `${promo.discountValue}% OFF`
                    : `RM ${Number(promo.discountValue).toFixed(2)} OFF`}
                </span>
              </div>

              {Number(promo.minSpend) > 0 && (
                <div className="muted" style={{ fontSize: "0.78rem", marginTop: "0.3rem" }}>
                  Min spend RM {Number(promo.minSpend).toFixed(2)}
                </div>
              )}

              {promo.description && (
                <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.2rem" }}>
                  {promo.description}
                </div>
              )}

              {vipGrant && (
                <div className="promo-vip-ribbon">
                  {vipGrant.uses} VIP {vipGrant.uses === 1 ? "Voucher" : "Vouchers"} Granted
                </div>
              )}

              <div className="promo-copy-tag">
                {copiedCode === promo.code ? "Copied to clipboard!" : "Tap to copy"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default PromoBanner;