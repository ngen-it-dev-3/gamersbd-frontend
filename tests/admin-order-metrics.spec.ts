import assert from "node:assert/strict";
import test from "node:test";
import {
  BANGLADESH_DISTRICTS,
  collectPaginatedOrders,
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

test("refund metrics count initiated refunds using partial or full order amounts", () => {
  const metrics = getRefundMetrics([
    { status: "refund_initiated", refundAmount: 450, order: { total: 900 } },
    { status: "completed", refundInitiatedAt: "2026-01-01", order: { total: 700 } },
    { status: "refund_approved", order: { total: 500 } },
  ]);

  assert.deepEqual(metrics, { count: 2, amount: 1150 });
});
