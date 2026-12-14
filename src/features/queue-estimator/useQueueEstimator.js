// Feature:Queue Estimator
// Owner: 2415935
// custom hook for estimating queue
// onSnaphot as listener, setQueue calculates queue
import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "../../firebase.js";
import { calculateQueue } from "./queueEstimator.js";

export function useQueueEstimator(ownerUid, vendorId) {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ownerUid || !vendorId) {
      setQueue([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const ordersQuery = query(
      collection(db, "orders"),
      where("vendorOwnerUid", "==", ownerUid),
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      async (snapshot) => {
        try {
          const orders = snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          }));

          const newQueue = calculateQueue(orders);

          setQueue(newQueue);

          const estimatesRef = collection(
            db,
            "vendors",
            vendorId,
            "queueEstimates",
          );

          const existingEstimates = await getDocs(estimatesRef);

          const batch = writeBatch(db);
          const activeIds = new Set(newQueue.map((order) => order.orderId));

          newQueue.forEach((order) => {
            const estimateRef = doc(estimatesRef, order.orderId);

            batch.set(estimateRef, {
              studentUid: order.studentUid,
              position: order.position,
              estimatedWait: order.estimatedWait,
              status: order.status,
              updatedAt: serverTimestamp(),
            });
          });

          existingEstimates.docs.forEach((estimate) => {
            if (!activeIds.has(estimate.id)) {
              batch.delete(estimate.ref);
            }
          });

          if (newQueue.length > 0 || !existingEstimates.empty) {
            await batch.commit();
          }

          setLoading(false);
        } catch (err) {
          setError(err.message);
          setLoading(false);
        }
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [ownerUid, vendorId]);

  return { queue, loading, error };
}
