// Feature:Queue Estimator
// Owner: 2415935
// Component for displaying queue estimates for a student's order
import { useStudentQueueEstimate } from "./useStudentQueueEstimate.js";

function StudentQueueEstimate({ uid, order }) {
  const { estimate, loading, error, fromCache } = useStudentQueueEstimate(
    uid,
    order.vendorId,
    order.id,
  );

  if (loading) {
    return <p className="muted">Loading queue estimate...</p>;
  }

  if (error) {
    return <p className="muted">Unable to load queue estimate: {error}</p>;
  }

  if (!estimate) {
    if (order.status === "Ready") {
      return <p className="tag">Your order is ready!</p>;
    }

    if (order.status === "Collected") {
      return <p className="muted">Order completed.</p>;
    }

    return <p className="muted">Queue estimate is not available yet.</p>;
  }

  return (
    <div>
      {fromCache && (
        <p className="muted">
          Saved copy from your last visit. Some information may be outdated.
        </p>
      )}

      <p className="cart-name">Queue position: #{estimate.position}</p>

      <p className="price">
        Estimated waiting time: {estimate.estimatedWait} minutes
      </p>
    </div>
  );
}

export default StudentQueueEstimate;
