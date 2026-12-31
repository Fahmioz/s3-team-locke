// Feature: promos
// Owner: 2410493
// Vendor dashboard panel to create promos, track public redemption progress, and grant exact VIP voucher counts.

import { useState } from "react";
import {
  useShopPromos,
  useShopPromoOrders,
  createPromo,
  togglePromoActive,
  deletePromo,
  grantPromoVip,
  revokePromoVip,
} from "./usePromos.js";
import { usePromoTips } from "./usePromoTips.js";
import "./promos.css";

function PromoManager({ shopId, ownerUid }) {
  const { promos, loading, error, fromCache } = useShopPromos(shopId);
  const tips = usePromoTips();
  const promoOrders = useShopPromoOrders(shopId, ownerUid);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minSpend, setMinSpend] = useState("0");
  const [maxUses, setMaxUses] = useState("10");

  const [openVipDrawers, setOpenVipDrawers] = useState({});
  const [vipEmails, setVipEmails] = useState({});
  const [vipAmounts, setVipAmounts] = useState({});
  const [formError, setFormError] = useState("");

  // e.g. rejected by the rules after syncing
  function reportError(err) {
    setFormError(err.message);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError("");

    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      setFormError("Please enter a promo code.");
      return;
    }

    const duplicate = promos.some(
      (p) => (p.code || "").trim().toUpperCase() === normalized
    );
    if (duplicate) {
      setFormError(`Promo code "${normalized}" already exists for this shop.`);
      return;
    }

    try {
      await createPromo(shopId, {
        code: normalized,
        description,
        discountType,
        discountValue,
        minSpend,
        maxUses,
      }, reportError);
      setCode("");
      setDescription("");
      setDiscountValue("10");
      setMinSpend("0");
      setMaxUses("10");
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleGrantVip(promo) {
    setFormError("");
    try {
      const email = vipEmails[promo.id] || "";
      const amount = Number(vipAmounts[promo.id] ?? 2);
      await grantPromoVip(promo, email, amount, reportError);
      setVipEmails((prev) => ({ ...prev, [promo.id]: "" }));
      setVipAmounts((prev) => ({ ...prev, [promo.id]: "2" }));
    } catch (err) {
      setFormError(err.message);
    }
  }

  function toggleDrawer(promoId) {
    setOpenVipDrawers((prev) => ({ ...prev, [promoId]: !prev[promoId] }));
  }

  function getPublicUsedCount(promo) {
    const fromOrders = promoOrders.filter(
      (o) => o.promoCode === promo.code && o.isVipPromo !== true
    ).length;
    const fromDoc = Number(promo.publicUsedCount) || 0;
    return Math.max(fromOrders, fromDoc);
  }

  return (
    <section className="card promo-section">
      <div className="promo-header">
        <h3>Promotions &amp; Voucher Grants</h3>
        <span className="muted" style={{ fontSize: "0.82rem" }}>
          {promos.length} {promos.length === 1 ? "promo" : "promos"}
        </span>
      </div>
      <p className="muted">
        Public promos allow 1 use per student up to the public cap. You can also grant exact VIP voucher counts to specific students on any promo below.
      </p>

      {tips.length > 0 && (
        <ul className="muted promo-tips">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      )}

      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      {error && <p className="field-error">{error}</p>}
      {formError && <p className="field-error">{formError}</p>}

      <form className="form" onSubmit={handleCreate}>
        <div className="promo-form-grid">
          <div className="promo-field">
            <label htmlFor="promo-code">Promo Code</label>
            <input
              id="promo-code"
              placeholder="e.g. JAZZ10"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>

          <div className="promo-field">
            <label htmlFor="promo-type">Discount Type</label>
            <select
              id="promo-type"
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount (RM)</option>
            </select>
          </div>

          <div className="promo-field">
            <label htmlFor="promo-value">
              {discountType === "percent" ? "Percent Off (%)" : "Amount Off (RM)"}
            </label>
            <input
              id="promo-value"
              type="number"
              min="1"
              step="0.5"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="promo-form-grid promo-form-grid--2col">
          <div className="promo-field">
            <label htmlFor="promo-min">Min Spend (RM)</label>
            <input
              id="promo-min"
              type="number"
              min="0"
              step="0.5"
              value={minSpend}
              onChange={(e) => setMinSpend(e.target.value)}
            />
          </div>

          <div className="promo-field">
            <label htmlFor="promo-limit">Public Limit (1 / student)</label>
            <input
              id="promo-limit"
              type="number"
              min="1"
              step="1"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="promo-field">
          <label htmlFor="promo-desc">Description (shown to students)</label>
          <input
            id="promo-desc"
            placeholder="e.g. RM 20 off orders above RM 50"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <button type="submit" className="btn">
          Create Promo
        </button>
      </form>

      {loading ? (
        <p className="muted">Loading promos…</p>
      ) : promos.length === 0 ? (
        <p className="muted" style={{ marginTop: "1rem" }}>
          No promos created yet.
        </p>
      ) : (
        <ul className="promo-list">
          {promos.map((promo) => {
            const publicUsed = getPublicUsedCount(promo);
            const max = Math.max(1, Number(promo.maxUses) || 1);
            const pct = Math.min(100, Math.round((publicUsed / max) * 100));
            const fillClass =
              pct >= 100
                ? "promo-progress-fill promo-progress-fill--full"
                : pct >= 80
                ? "promo-progress-fill promo-progress-fill--warn"
                : "promo-progress-fill";

            const vouchers = Array.isArray(promo.grantedVouchers)
              ? promo.grantedVouchers
              : [];
            const isDrawerOpen = Boolean(openVipDrawers[promo.id]);

            return (
              <li
                key={promo.id}
                className={`promo-card ${promo.active ? "" : "promo-card--inactive"}`}
              >
                <div className="promo-card-top">
                  <div>
                    <span className="promo-code-badge">{promo.code}</span>
                    <span className="promo-discount-label">
                      {promo.discountType === "percent"
                        ? `${promo.discountValue}% OFF`
                        : `RM ${Number(promo.discountValue).toFixed(2)} OFF`}
                    </span>
                    {Number(promo.minSpend) > 0 && (
                      <span className="muted" style={{ fontSize: "0.85rem" }}>
                        {" "}
                        · Min RM {Number(promo.minSpend).toFixed(2)}
                      </span>
                    )}
                    {promo.description && (
                      <p className="muted" style={{ margin: "0.3rem 0 0", fontSize: "0.85rem" }}>
                        {promo.description}
                      </p>
                    )}
                  </div>

                  <div className="promo-actions">
                    <button
                      type="button"
                      className={`btn ${vouchers.length > 0 ? "promo-btn-vip" : "promo-btn-secondary"}`}
                      onClick={() => toggleDrawer(promo.id)}
                    >
                      VIP Vouchers ({vouchers.length})
                    </button>

                    <label className="promo-toggle">
                      <input
                        type="checkbox"
                        checked={Boolean(promo.active)}
                        onChange={(e) => togglePromoActive(promo.id, e.target.checked, reportError)}
                      />
                      Active
                    </label>

                    <button
                      type="button"
                      className="btn promo-btn-danger"
                      onClick={() => deletePromo(promo.id, reportError)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {promo.pending && (
                  <small className="pending-note">Waiting to send</small>
                )}

                {/* Public Limit Progress Bar */}
                <div className="promo-progress-wrap">
                  <div className="promo-progress-meta">
                    <span>Public redemptions (1 per student)</span>
                    <span>
                      {publicUsed} / {max} used ({pct}%)
                    </span>
                  </div>
                  <div className="promo-progress-track">
                    <div className={fillClass} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Collapsible VIP Voucher Drawer */}
                {isDrawerOpen && (
                  <div className="promo-vip-drawer">
                    <small>
                      <strong>Grant VIP Vouchers</strong> (exact uses granted, bypasses public cap):
                    </small>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 85px auto",
                        gap: "0.5rem",
                        marginTop: "0.4rem",
                      }}
                    >
                      <input
                        type="email"
                        placeholder="student@email.com"
                        value={vipEmails[promo.id] || ""}
                        onChange={(e) =>
                          setVipEmails((prev) => ({ ...prev, [promo.id]: e.target.value }))
                        }
                      />
                      <input
                        type="number"
                        min="1"
                        step="1"
                        aria-label="Voucher amount"
                        title="Amount of vouchers"
                        value={vipAmounts[promo.id] ?? "2"}
                        onChange={(e) =>
                          setVipAmounts((prev) => ({ ...prev, [promo.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="btn"
                        onClick={() => handleGrantVip(promo)}
                      >
                        Give
                      </button>
                    </div>

                    {vouchers.length > 0 && (
                      <div className="promo-vip-pills">
                        {vouchers.map((voucher) => (
                          <span key={voucher.email} className="promo-vip-pill">
                            {voucher.email} ·{" "}
                            <strong>
                              {voucher.uses} {voucher.uses === 1 ? "voucher" : "vouchers"}
                            </strong>
                            <button
                              type="button"
                              className="promo-vip-remove"
                              onClick={() => revokePromoVip(promo, voucher.email, reportError)}
                              aria-label={`Revoke vouchers for ${voucher.email}`}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default PromoManager;