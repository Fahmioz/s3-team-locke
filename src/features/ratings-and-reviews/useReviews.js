// Feature: Ratings and reviews | Owner: 2411601
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";

export function useReviews(shopId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If no shopId is passed, stop loading immediately
    if (!shopId) {
      console.log("useReviews: No shopId provided");
      setLoading(false);
      return;
    }

    console.log("useReviews: Fetching reviews for shopId =", shopId);
    const q = query(collection(db, "reviews"), where("shopId", "==", shopId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Sort newest first
        data.sort(
          (a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0),
        );
        setReviews(data);
        setLoading(false);
      },
      (error) => {
        // This catches errors like missing indexes or permission denied
        console.error("useReviews error:", error);
        setLoading(false); // Stop the spinner even if there's an error
      },
    );

    return () => unsubscribe();
  }, [shopId]);

  return { reviews, loading };
}
