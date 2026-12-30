// Feature:Queue Estimator
// Owner: 2415935
// Unit tests for queueEstimator.js
import { describe, expect, it } from "vitest";
import {
  PREPARATION_TIME,
  calculateQueue,
} from "../features/queue-estimator/queueEstimator.js";

const createOrder = (id, status, minutesAgo, studentUid = `student-${id}`) => ({
  id,
  status,
  studentUid,
  createdAt: {
    toMillis: () => 100000000 - minutesAgo * 60 * 1000,
  },
});

describe("PREPARATION_TIME", () => {
  it("uses 5 minutes as the default preparation time", () => {
    expect(PREPARATION_TIME).toBe(5);
  });
});

describe("calculateQueue", () => {
  it("returns an empty queue when there are no orders", () => {
    expect(calculateQueue([])).toEqual([]);
  });

  it("assigns position 1 to a single active order", () => {
    const orders = [createOrder("A", "Received", 10)];

    expect(calculateQueue(orders)).toEqual([
      {
        id: "A",
        orderId: "A",
        studentUid: "student-A",
        position: 1,
        estimatedWait: 5,
        status: "Received",
      },
    ]);
  });

  it("sorts orders by creation time, oldest first", () => {
    const orders = [
      createOrder("C", "Received", 5),
      createOrder("A", "Received", 20),
      createOrder("B", "Preparing", 10),
    ];

    const result = calculateQueue(orders);

    expect(result.map((order) => order.orderId)).toEqual(["A", "B", "C"]);
  });

  it("calculates the correct queue positions and waiting times", () => {
    const orders = [
      createOrder("A", "Received", 30),
      createOrder("B", "Preparing", 20),
      createOrder("C", "Received", 10),
    ];

    const result = calculateQueue(orders);

    expect(
      result.map((order) => ({
        position: order.position,
        estimatedWait: order.estimatedWait,
      })),
    ).toEqual([
      { position: 1, estimatedWait: 5 },
      { position: 2, estimatedWait: 10 },
      { position: 3, estimatedWait: 15 },
    ]);
  });

  it("excludes Ready and Collected orders", () => {
    const orders = [
      createOrder("A", "Received", 30),
      createOrder("B", "Ready", 20),
      createOrder("C", "Collected", 10),
    ];

    const result = calculateQueue(orders);

    expect(result.map((order) => order.orderId)).toEqual(["A"]);
  });

  it("recalculates positions when an order becomes Ready", () => {
    const orders = [
      createOrder("A", "Received", 30),
      createOrder("B", "Received", 20),
      createOrder("C", "Received", 10),
    ];

    const updatedOrders = [
      createOrder("A", "Ready", 30),
      createOrder("B", "Received", 20),
      createOrder("C", "Received", 10),
    ];

    const result = calculateQueue(updatedOrders);

    expect(result.map((order) => order.orderId)).toEqual(["B", "C"]);
    expect(result.map((order) => order.position)).toEqual([1, 2]);
    expect(result.map((order) => order.estimatedWait)).toEqual([5, 10]);
  });

  it("does not modify the original orders array", () => {
    const orders = [
      createOrder("B", "Received", 10),
      createOrder("A", "Received", 20),
    ];

    const originalIds = orders.map((order) => order.id);

    calculateQueue(orders);

    expect(orders.map((order) => order.id)).toEqual(originalIds);
  });
});
