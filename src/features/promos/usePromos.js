// Feature: promos
// Owner: 2410493
// Firestore hooks and CRUD actions for shop promos, redemption tracking, and VIP voucher grants.

import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase.js";

function resolvePromoId(promoOrId) {
  if (typeof promoOrId === "string") return promoOrId.trim();
  if (promoOrId && typeof promoOrId === "object" && typeof promoOrId.id === "string") {
    return promoOrId.id.trim();
  }
  return "";
}

export function useShopPromos(shopId) {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!shopId) {
      setPromos([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setError("");

    const q = query(collection(db, "promos"), where("shopId", "==", shopId));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setPromos(list);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [shopId]);

  return { promos, loading, error };
}

export function useShopPromoOrders(shopId, ownerUid) {
  const [promoOrders, setPromoOrders] = useState([]);

  useEffect(() => {
    if (!shopId || !ownerUid) {
      setPromoOrders([]);
      return undefined;
    }

    const q = query(
      collection(db, "orders"),
      where("vendorId", "==", shopId),
      where("vendorOwnerUid", "==", ownerUid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const orders = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((o) => Boolean(o.promoCode));
        setPromoOrders(orders);
      },
      () => {
        setPromoOrders([]);
      }
    );

    return () => unsubscribe();
  }, [shopId, ownerUid]);

  return promoOrders;
}

export async function createPromo(shopId, data) {
  if (!shopId) {
    throw new Error("Missing shop ID.");
  }

  const cleanCode = String(data.code || "").trim().toUpperCase();
  if (!cleanCode) {
    throw new Error("Promo code is required.");
  }

  const existingQ = query(
    collection(db, "promos"),
    where("shopId", "==", shopId),
    where("code", "==", cleanCode)
  );
  const existingSnap = await getDocs(existingQ);
  if (!existingSnap.empty) {
    throw new Error(`Promo code "${cleanCode}" already exists for this shop.`);
  }

  const discountValue = Number(data.discountValue);
  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    throw new Error("Discount value must be greater than 0.");
  }

  if (data.discountType === "percent" && discountValue > 100) {
    throw new Error("Percentage discount cannot exceed 100%.");
  }

  const minSpend = Math.max(0, Number(data.minSpend) || 0);
  const maxUses = Math.max(1, Math.floor(Number(data.maxUses) || 1));

  await addDoc(collection(db, "promos"), {
    shopId,
    code: cleanCode,
    description: String(data.description || "").trim(),
    discountType: data.discountType === "fixed" ? "fixed" : "percent",
    discountValue,
    minSpend,
    maxUses,
    publicUsedCount: 0,
    active: true,
    grantedVouchers: [],
    createdAt: serverTimestamp(),
  });
}

export async function togglePromoActive(promoOrId, active) {
  const promoId = resolvePromoId(promoOrId);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }
  await updateDoc(doc(db, "promos", promoId), {
    active: Boolean(active),
  });
}

export async function deletePromo(promoOrId) {
  const promoId = resolvePromoId(promoOrId);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }
  await deleteDoc(doc(db, "promos", promoId));
}

export async function grantPromoVip(promo, rawEmail, rawAmount) {
  const promoId = resolvePromoId(promo);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }

  const cleanEmail = String(rawEmail || "").trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("Please enter a valid student email address.");
  }

  const amount = Math.floor(Number(rawAmount));
  if (!Number.isFinite(amount) || amount < 1) {
    throw new Error("Voucher amount must be at least 1.");
  }

  const currentVouchers = Array.isArray(promo?.grantedVouchers)
    ? [...promo.grantedVouchers]
    : [];

  const existingIndex = currentVouchers.findIndex(
    (v) => String(v.email || "").trim().toLowerCase() === cleanEmail
  );

  if (existingIndex >= 0) {
    currentVouchers[existingIndex] = {
      email: cleanEmail,
      uses: Number(currentVouchers[existingIndex].uses || 0) + amount,
    };
  } else {
    currentVouchers.push({
      email: cleanEmail,
      uses: amount,
    });
  }

  await updateDoc(doc(db, "promos", promoId), {
    grantedVouchers: currentVouchers,
  });
}

export async function revokePromoVip(promo, targetEmail) {
  const promoId = resolvePromoId(promo);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }

  const cleanEmail = String(targetEmail || "").trim().toLowerCase();
  const currentVouchers = Array.isArray(promo?.grantedVouchers)
    ? promo.grantedVouchers
    : [];

  const updatedVouchers = currentVouchers.filter(
    (v) => String(v.email || "").trim().toLowerCase() !== cleanEmail
  );

  await updateDoc(doc(db, "promos", promoId), {
    grantedVouchers: updatedVouchers,
  });
}