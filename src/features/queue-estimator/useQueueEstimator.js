// Feature:Queue Estimator
// Owner: 2415935
// custom hook for estimating queue
// onSnaphot as listener, setQueue calculates queue
import { useEffect, useState } from "react";
import {
  collection,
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
  const [preparationTime, setPreparationTime] = useState(5);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    async function loadConfig() {
      try {
        const response = await fetch("/data/queue-estimator.json");

        if (!response.ok) {
          throw new Error("Failed to load queue configuration");
        }

        const config = await response.json();

        if (
          typeof config.preparationTime === "number" &&
          config.preparationTime > 0
        ) {
          setPreparationTime(config.preparationTime);
        }
      } catch (err) {
        console.error("Using default preparation time:", err);
      }
    }

    loadConfig();
  }, []);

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
      { includeMetadataChanges: true },
      async (snapshot) => {
        try {
          const orders = snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          }));

          const fromCache = snapshot.metadata.fromCache;

          const newQueue = calculateQueue(orders, preparationTime);

          setQueue(newQueue);
          setFromCache(fromCache);

          if (fromCache) {
            setLoading(false);
            return;
          }

          const estimatesRef = collection(
            db,
            "vendors",
            vendorId,
            "queueEstimates",
          );

          const existingEstimates = await getDocs(estimatesRef);

          const batch = writeBatch(db);
          const activeIds = new Set(newQueue.map((order) => order.id));

          newQueue.forEach((order) => {
            const estimateRef = doc(estimatesRef, order.id);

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
  }, [ownerUid, vendorId, preparationTime]);

  return { queue, loading, error, fromCache };
}
