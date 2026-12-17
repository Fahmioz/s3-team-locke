// Feature:Queue Estimator
// Owner: 2415935
// assumes 5 minutes per order
// received and preparing orders are counted, collected orders are ignored
// received 1 order (5 minues), preparing 1 order (5 minutes) = 10 minutes wait time for the next order
export const PREPARATION_TIME = 5;

export function calculateQueue(orders) {
  const activeOrders = orders
    .filter((order) => ["Received", "Preparing"].includes(order.status))
    .sort((a, b) => {
      const timeA = a.createdAt?.toMillis?.() ?? 0;
      const timeB = b.createdAt?.toMillis?.() ?? 0;

      return timeA - timeB;
    });

  return activeOrders.map((order, index) => ({
    orderId: order.id,
    studentUid: order.studentUid,
    position: index + 1,
    estimatedWait: (index + 1) * PREPARATION_TIME,
    status: order.status,
  }));
}
