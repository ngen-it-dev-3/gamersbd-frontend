import assert from "node:assert/strict";
import test from "node:test";
import {
  BANGLADESH_DISTRICTS,
  collectPaginatedOrders,
  getAfterSalesStats,
  deriveOrderStats,
  getRefundMetrics,
  matchesDistrict,
} from "../components/admin/pages/Order/orderMetrics";

test("order statistics count all delivered orders and exclude cancelled and refunded revenue", () => {
  const stats = deriveOrderStats([
    { status: "delivered", payment: { status: "completed" }, total: 1200 },
    { status: "delivered", payment: { status: "paid" }, total: 800 },
    { status: "refunded", payment: { status: "completed" }, total: 500 },
    { status: "cancelled", payment: { status: "completed" }, total: 300 },
  ]);

  assert.equal(stats.totalOrders, 4);
  assert.equal(stats.byStatus.delivered, 2);
  assert.equal(stats.totalRevenue, 2000);
});

test("order revenue subtracts approved or initiated refunds without exceeding the order total", () => {
  const stats = deriveOrderStats(
    [
      {
        _id: "partial",
        status: "delivered",
        payment: { status: "paid" },
        total: 1000,
      },
      {
        _id: "approved",
        status: "delivered",
        payment: { status: "completed" },
        total: 800,
      },
      {
        _id: "full",
        status: "delivered",
        payment: { status: "completed" },
        total: 700,
      },
      {
        _id: "already-refunded",
        status: "refunded",
        payment: { status: "completed" },
        total: 500,
      },
    ],
    [
      { status: "refund_initiated", refundAmount: 250, order: { _id: "partial" } },
      { status: "refund_approved", order: { _id: "approved", total: 800 } },
      { status: "refund_initiated", order: { _id: "full", total: 700 } },
      { status: "refund_initiated", order: { _id: "already-refunded", total: 500 } },
    ],
  );

  assert.equal(stats.totalRevenue, 750);
});

test("after-sales cards count every open request and approved refunds as revenue adjustments", () => {
  const stats = getAfterSalesStats([
    { status: "requested" },
    { status: "refund_approved", order: { total: 500 } },
    { status: "refund_initiated", refundAmount: 300, order: { total: 500 } },
    { status: "rejected" },
    { status: "completed" },
  ]);

  assert.equal(stats.total, 5);
  assert.equal(stats.inReview, 3);
  assert.deepEqual(stats.refunds, { count: 2, amount: 800 });
  assert.equal(stats.completed, 1);
});

test("order loading combines every API page before counting delivered orders", async () => {
  const orders = await collectPaginatedOrders(
    { pages: 2, orders: [{ status: "delivered" }, { status: "pending" }] },
    async (page) => ({
      pages: 2,
      orders: page === 2 ? [{ status: "delivered" }, { status: "delivered" }] : [],
    }),
  );
  const stats = deriveOrderStats(orders);

  assert.equal(orders.length, 4);
  assert.equal(stats.byStatus.delivered, 3);
});

test("Bangladesh districts can be used to match district fields on an order", () => {
  assert.equal(BANGLADESH_DISTRICTS.length, 64);
  assert.equal(matchesDistrict({ city: "Dhaka" }, "dhaka"), true);
  assert.equal(matchesDistrict({ state: "Sylhet" }, "Dhaka"), false);
  assert.equal(matchesDistrict(undefined, ""), true);
});

test("refund metrics count approved or initiated refunds using partial or full order amounts", () => {
  const metrics = getRefundMetrics([
    { status: "refund_initiated", refundAmount: 450, order: { total: 900 } },
    { status: "completed", refundInitiatedAt: "2026-01-01", order: { total: 700 } },
    { status: "refund_approved", order: { total: 500 } },
  ]);

  assert.deepEqual(metrics, { count: 3, amount: 1650 });
});
