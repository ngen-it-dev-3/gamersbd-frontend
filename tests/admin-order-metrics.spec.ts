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

test("order statistics count only delivered revenue and exclude unpaid or undelivered orders", () => {
  const stats = deriveOrderStats([
    { status: "delivered", payment: { status: "completed" }, total: 1200 },
    { status: "delivered", payment: { status: "completed" }, total: 800 },
    { status: "processing", payment: { status: "completed" }, total: 900 },
    { status: "delivered", payment: { status: "pending" }, total: 400 },
    { status: "refunded", payment: { status: "completed" }, total: 500 },
    { status: "cancelled", payment: { status: "completed" }, total: 300 },
  ]);

  assert.equal(stats.totalOrders, 6);
  assert.equal(stats.byStatus.delivered, 3);
  assert.equal(stats.totalRevenue, 2000);
});

test("order revenue uses the persisted refund total once, including partial refunds", () => {
  const stats = deriveOrderStats([
    {
      status: "partially_refunded",
      payment: { status: "partially_refunded" },
      total: 1000,
      refundedAmount: 250,
    },
    {
      status: "partially_refunded",
      payment: { status: "partially_refunded" },
      total: 800,
      refundedAmount: 120,
    },
    {
      status: "refunded",
      payment: { status: "refunded" },
      total: 700,
      refundedAmount: 700,
    },
    {
      status: "delivered",
      payment: { status: "completed" },
      total: 500,
    },
  ]);

  assert.equal(stats.totalRevenue, 1930);
});

test("after-sales cards count every open request and approved refunds as revenue adjustments", () => {
  const stats = getAfterSalesStats([
    { status: "requested" },
    { status: "refund_approved", refundAmount: 200 },
    { status: "refund_initiated", refundAmount: 300 },
    { status: "refund_approved" },
    { status: "rejected" },
    { status: "completed" },
  ]);

  assert.equal(stats.total, 6);
  assert.equal(stats.inReview, 4);
  assert.deepEqual(stats.refunds, { count: 3, amount: 500 });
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
    { status: "refund_initiated", refundAmount: 450 },
    { status: "completed", refundInitiatedAt: "2026-01-01", refundAmount: 700 },
    { status: "refund_approved" },
  ]);

  assert.deepEqual(metrics, { count: 3, amount: 1150 });
});
