// Feature:Queue Estimator
// Owner: 2415935
// display live updates of the queue for a vendor, including estimated wait times
import { useQueueEstimator } from "./useQueueEstimator.js";

function QueueEstimator({ ownerUid, vendorId }) {
  const { queue, loading, error, fromCache } = useQueueEstimator(
    ownerUid,
    vendorId,
  );

  if (loading) {
    return <p className="muted">Loading queue...</p>;
  }

  if (error) {
    return <p className="muted">Unable to load queue: {error}</p>;
  }

  return (
    <div className="card">
      <h3>Queue Estimator</h3>

      {fromCache && (
        <p className="muted">
          Saved copy from your last visit. Some information may be outdated.
        </p>
      )}

      {queue.length === 0 ? (
        <p className="muted">There are no active orders in the queue.</p>
      ) : (
        <>
          <p className="muted">
            {queue.length} order(s) currently waiting or being prepared.
          </p>

          <ul className="cart-list">
            {queue.map((order) => (
              <li key={order.orderId} className="cart-line">
                <p className="cart-name">Queue Position: #{order.position}</p>

                <p className="muted">Order ID: {order.orderId}</p>

                <p className="tag">{order.status}</p>

                <p className="price">
                  Estimated wait: {order.estimatedWait} minutes
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default QueueEstimator;
