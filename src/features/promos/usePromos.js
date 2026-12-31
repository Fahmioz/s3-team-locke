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
  const [fromCache, setFromCache] = useState(false);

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
      // Run again when a queued write reaches the server
      { includeMetadataChanges: true },
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites,
        }));
        setFromCache(snapshot.metadata.fromCache);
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

  return { promos, loading, error, fromCache };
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

export async function createPromo(shopId, data, onError) {
  if (!shopId) {
    throw new Error("Missing shop ID.");
  }

  const cleanCode = String(data.code || "").trim().toUpperCase();
  if (!cleanCode) {
    throw new Error("Promo code is required.");
  }

  // Offline, the form's check against the cached list is the duplicate guard.
  if (navigator.onLine) {
    const existingQ = query(
      collection(db, "promos"),
      where("shopId", "==", shopId),
      where("code", "==", cleanCode)
    );
    const existingSnap = await getDocs(existingQ);
    if (!existingSnap.empty) {
      throw new Error(`Promo code "${cleanCode}" already exists for this shop.`);
    }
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

  // Writes are not awaited: offline they wait in the queue on the phone.
  addDoc(collection(db, "promos"), {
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
  }).catch(onError);
}

export async function togglePromoActive(promoOrId, active, onError) {
  const promoId = resolvePromoId(promoOrId);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }
  updateDoc(doc(db, "promos", promoId), {
    active: Boolean(active),
  }).catch(onError);
}

export async function deletePromo(promoOrId, onError) {
  const promoId = resolvePromoId(promoOrId);
  if (!promoId) {
    throw new Error("Invalid promo ID.");
  }
  deleteDoc(doc(db, "promos", promoId)).catch(onError);
}

export async function grantPromoVip(promo, rawEmail, rawAmount, onError) {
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

  updateDoc(doc(db, "promos", promoId), {
    grantedVouchers: currentVouchers,
  }).catch(onError);
}

export async function revokePromoVip(promo, targetEmail, onError) {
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

  updateDoc(doc(db, "promos", promoId), {
    grantedVouchers: updatedVouchers,
  }).catch(onError);
}