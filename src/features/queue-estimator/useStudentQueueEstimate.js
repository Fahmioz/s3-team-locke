// Feature:Queue Estimator
// Owner: 2415935
// listener for queue estimates for a student, returns the estimate for the student's order if it exists
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import { db } from "../../firebase.js";

export function useStudentQueueEstimate(uid, vendorId, orderId) {
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!uid || !vendorId || !orderId) {
      setEstimate(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const estimatesQuery = query(
      collection(db, "vendors", vendorId, "queueEstimates"),
      where("studentUid", "==", uid),
    );

    const unsubscribe = onSnapshot(
      estimatesQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        const matchingEstimate = snapshot.docs.find(
          (document) => document.id === orderId,
        );

        setEstimate(
          matchingEstimate
            ? { id: matchingEstimate.id, ...matchingEstimate.data() }
            : null,
        );

        setFromCache(snapshot.metadata.fromCache);

        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [uid, vendorId, orderId]);

  return { estimate, loading, error, fromCache };
}
