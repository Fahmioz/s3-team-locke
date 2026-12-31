// Feature: Ratings and reviews | Owner: 2411601
import { useState, useEffect } from "react";
import { db } from "../../firebase";
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";

export default function RatingStars({ user, shopId, orderId, orderStatus }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pending, setPending] = useState(false);

  // Check once on mount whether a review already exists for THIS order.
  // (We use orderId as the review doc id, so this is a direct getDoc.)
  useEffect(() => {
    if (!orderId) {
      setChecking(false);
      return;
    }
    let active = true;
    getDoc(doc(db, "reviews", orderId))
      .then((snap) => {
        if (active) setAlreadyReviewed(snap.exists());
      })
      .catch(() => {
        if (active) setAlreadyReviewed(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  // Gate: signed-in student + order actually collected (case-insensitive)
  const canReview = !!user && String(orderStatus).toLowerCase() === "collected";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user || !shopId || !orderId || rating === 0) {
      alert("Please select a rating before submitting.");
      return;
    }
    // Offline, setDoc only resolves once the server has the write,
    // so update the screen now and clear the note later.
    setPending(true);
    setSubmitted(true);
    setDoc(doc(db, "reviews", orderId), {
      orderId,
      shopId,
      userId: user.uid,
      userName: user.displayName || user.email || "Anonymous",
      rating,
      comment,
      timestamp: serverTimestamp(),
    })
      .then(() => setPending(false))
      .catch((err) => {
        setPending(false);
        setSubmitted(false);
        alert("Submit failed: " + err.message);
      });
  };

  if (checking) return null;
  if (pending)
    return <p className="pending-note">Review saved. Waiting to send.</p>;
  if (submitted || alreadyReviewed)
    return (
      <p className="muted" style={{ marginTop: 12, color: "#0f6b5c" }}>
        ✓ You've already reviewed this order. Thank you!
      </p>
    );
  if (!canReview) return null;

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        marginTop: 12,
        padding: 12,
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#f9f9f9",
      }}
    >
      <p style={{ fontWeight: 700, margin: "0 0 8px" }}>Rate this shop</p>
      <div style={{ fontSize: 28, cursor: "pointer", marginBottom: 8 }}>
        {[1, 2, 3, 4, 5].map((s) => (
          <span
            key={s}
            onClick={() => setRating(s)}
            style={{ color: s <= rating ? "#f5c518" : "#ccc" }}
          >
            ★
          </span>
        ))}
      </div>
      <textarea
        rows={2}
        placeholder="How was your experience?"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        style={{
          width: "100%",
          padding: 8,
          borderRadius: 4,
          border: "1px solid #ccc",
        }}
      />
      <button
        type="submit"
        style={{
          marginTop: 8,
          padding: "6px 14px",
          background: "#0f6b5c",
          color: "#fff",
          border: 0,
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        Submit Review
      </button>
    </form>
  );
}
