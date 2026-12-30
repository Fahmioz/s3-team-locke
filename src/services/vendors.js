import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));

export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", true));
  return onSnapshot(q, (s) => onData(list(s)), onError);
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, "vendors", vendorId),
    (snapshot) => {
      onData(
        snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null,
      );
    },
    onError,
  );
}

// GP PWA Guide B2.1: includeMetadataChanges so screens can show
// "Saved copy from your last visit." when Firestore serves from its cache.
export function subscribeToVendorMenu(vendorId, onData, onError) {
  const menuRef = collection(db, "vendors", vendorId, "menu");
  return onSnapshot(
    menuRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      onData({
        items: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })),
        fromCache: snapshot.metadata.fromCache,
      });
    },
    onError,
  );
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, "vendors"), where("ownerUid", "==", uid));
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError);
}
export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, "vendors"), where("approved", "==", false));
  return onSnapshot(q, (s) => onData(list(s)), onError);
}
export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, "vendors"), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  });
}
// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db);
  batch.update(doc(db, "vendors", vendor.id), { approved: true });
  batch.update(doc(db, "users", vendor.ownerUid), { role: "vendor" });
  await batch.commit();
}
export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, "vendors", vendorId), { isOpen });
export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, "vendors", vendorId, "menu"));
  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
  });
}
export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, "vendors", vendorId, "menu", itemId), { available });
export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, "vendors", vendorId, "menu", itemId));

export async function seedDemoData(data) {
  const vendors = Array.isArray(data) ? data : data.vendors;
  if (!Array.isArray(vendors)) throw new Error("Vendor data must be an array.");

  const batch = writeBatch(db);
  vendors.forEach((vendor) => {
    const { menu, id, ...vendorData } = vendor;
    const vendorRef = doc(db, "vendors", id);
    batch.set(
      vendorRef,
      {
        ...vendorData,
        approved: true,
      },
      { merge: true },
    );
    if (!Array.isArray(menu))
      throw new Error(`Vendor "${id}" has no menu array.`);

    menu.forEach((item) => {
      const { id: itemId, ...itemData } = item;
      batch.set(doc(vendorRef, "menu", itemId), itemData, { merge: true });
    });
  });

  await batch.commit();
  return vendors.length;
}
