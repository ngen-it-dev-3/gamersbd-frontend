"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Eye,
  XCircle,
  Truck,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Loader2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useOrder, type Order } from "../../../contexts/OrderContext";
import { resolveImageSource } from "@/services/imageFallback";

export default function MyOrdersPage() {
  const { orders, isLoading, getMyOrders, cancelOrder } = useOrder();
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    await getMyOrders();
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      const succeeded = await cancelOrder(orderId);
      if (!succeeded) toast.error("Could not cancel this order");
    } catch (error) {
      console.error("Could not cancel order:", error);
      toast.error("Could not cancel this order");
    } finally {
      setCancellingId(null);
      setOrderToCancel(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: {
        color:
          "text-amber-700 bg-amber-100 border border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30",
        icon: Clock,
        text: "Pending",
      },
      confirmed: {
        color:
          "text-blue-700 bg-blue-100 border border-blue-200 dark:text-blue-300 dark:bg-blue-500/15 dark:border-blue-500/30",
        icon: CheckCircle,
        text: "Confirmed",
      },
      processing: {
        color:
          "text-purple-700 bg-purple-100 border border-purple-200 dark:text-purple-300 dark:bg-purple-500/15 dark:border-purple-500/30",
        icon: Package,
        text: "Processing",
      },
      shipped: {
        color:
          "text-indigo-700 bg-indigo-100 border border-indigo-200 dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-500/30",
        icon: Truck,
        text: "Shipped",
      },
      in_transit: {
        color:
          "text-cyan-700 bg-cyan-100 border border-cyan-200 dark:text-cyan-300 dark:bg-cyan-500/15 dark:border-cyan-500/30",
        icon: Truck,
        text: "In Transit",
      },
      out_for_delivery: {
        color:
          "text-orange-700 bg-orange-100 border border-orange-200 dark:text-orange-300 dark:bg-orange-500/15 dark:border-orange-500/30",
        icon: Truck,
        text: "Out for Delivery",
      },
      delivered: {
        color:
          "text-emerald-700 bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30",
        icon: CheckCircle,
        text: "Delivered",
      },
      cancelled: {
        color:
          "text-rose-700 bg-rose-100 border border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-500/30",
        icon: XCircle,
        text: "Cancelled",
      },
      refunded: {
        color:
          "text-slate-700 bg-slate-100 border border-slate-200 dark:text-slate-300 dark:bg-slate-500/15 dark:border-slate-500/30",
        icon: AlertCircle,
        text: "Refunded",
      },
      on_hold: {
        color:
          "text-amber-700 bg-amber-100 border border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30",
        icon: Clock,
        text: "On Hold",
      },
    };

    const cfg = config[status as keyof typeof config] || config.pending;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cfg.color}`}
      >
        <cfg.icon className="h-3 w-3" />
        {cfg.text}
      </span>
    );
  };

  const filteredOrders = orders.filter((order) => {
    if (filter !== "all" && order.status !== filter) return false;

    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return true;

    const orderNumberStr = String(order.orderNumber || "").toLowerCase();
    const matchesOrderNumber = orderNumberStr.includes(normalizedSearch);

    const matchesProductName = order.items.some((item: any) => {
      const productName = String(
        item.product?.name ||
          (typeof item.product === "string" ? item.product : "") ||
          item.name ||
          ""
      ).toLowerCase();

      return productName.includes(normalizedSearch);
    });

    return matchesOrderNumber || matchesProductName;
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f8fafc] dark:bg-[#1a1a1a]">
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 dark:text-purple-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-8 text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc] sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
            My Orders
          </h1>
          <p className="mt-1 text-[#475569] dark:text-[#94a3b8]">
            View and track your orders
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
              <input
                type="text"
                placeholder="Search by order number or product name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-[#cbd5e1] bg-[#ffffff] py-2 pl-10 pr-4 text-sm text-[#0f172a] placeholder-[#64748b] outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:border-[#334155] dark:bg-[#0f172a] dark:text-[#f8fafc] dark:placeholder-[#94a3b8]"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              "all",
              "pending",
              "confirmed",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                  filter === status
                    ? "bg-purple-600 text-white shadow-sm"
                    : "border border-[#e2e8f0] bg-[#ffffff] text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a] dark:border-[#1e293b] dark:bg-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#ffffff]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] py-12 px-4 text-center shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <Package className="mx-auto mb-4 h-16 w-16 text-[#94a3b8] dark:text-[#475569]" />
            <h3 className="mb-2 text-xl font-semibold text-[#0f172a] dark:text-[#ffffff]">
              No Orders Found
            </h3>
            <p className="mb-6 text-[#475569] dark:text-[#94a3b8]">
              {searchTerm
                ? "No orders match your search"
                : "You haven't placed any orders yet"}
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#ffffff] shadow-sm transition-all hover:border-purple-500/60 dark:border-[#1e293b] dark:bg-[#0f172a]"
              >
                {/* Order Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-[#e2e8f0] bg-[#f8fafc]/60 p-6 dark:border-[#1e293b] dark:bg-[#1e293b]/30 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#64748b] dark:text-[#94a3b8]">
                      Order Number
                    </p>
                    <p className="font-semibold text-[#0f172a] dark:text-[#ffffff]">
                      {order.orderNumber}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#64748b] dark:text-[#94a3b8]">
                      Placed On
                    </p>
                    <p className="text-[#1e293b] dark:text-[#e2e8f0]">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#64748b] dark:text-[#94a3b8]">
                      Total Amount
                    </p>
                    <p className="font-bold text-purple-600 dark:text-purple-400">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#64748b] dark:text-[#94a3b8]">
                      Status
                    </p>
                    {getStatusBadge(order.status)}
                  </div>
                </div>

                {/* Order Items Preview */}
                <div className="border-b border-[#e2e8f0] p-6 dark:border-[#1e293b]">
                  <div className="flex flex-wrap gap-4">
                    {order.items.slice(0, 3).map((item) => (
                      <div key={item._id} className="flex items-center gap-3">
                        <img
                          src={resolveImageSource(
                            item.product?.mainImage ||
                              item.product?.images?.[0] ||
                              item.product?.image
                          )}
                          alt={item.product?.name || "Product"}
                          className="h-12 w-12 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] object-cover dark:border-[#334155] dark:bg-[#1e293b]"
                        />
                        <div>
                          <p className="line-clamp-1 text-sm font-medium text-[#0f172a] dark:text-[#ffffff]">
                            {item.product?.name || "Product"}
                          </p>
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#1e293b]">
                        <p className="text-xs font-medium text-[#475569] dark:text-[#cbd5e1]">
                          +{order.items.length - 3}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 p-6">
                  <Link
                    href={`/dashboard/orders/${order._id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-purple-700"
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </Link>

                  {["pending", "confirmed"].includes(order.status) && (
                    <button
                      type="button"
                      onClick={() => setOrderToCancel(order)}
                      disabled={cancellingId === order._id}
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                    >
                      {cancellingId === order._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      Cancel Order
                    </button>
                  )}

                  {order.trackingNumber && (
                    <Link
                      href={
                        order.trackingUrl &&
                        /^https?:\/\//i.test(order.trackingUrl)
                          ? order.trackingUrl
                          : `/dashboard/orders/${order._id}`
                      }
                      target={
                        order.trackingUrl &&
                        /^https?:\/\//i.test(order.trackingUrl)
                          ? "_blank"
                          : undefined
                      }
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                    >
                      <Truck className="h-4 w-4" />
                      Track Order
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {orderToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/65 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !cancellingId) {
              setOrderToCancel(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-[#ffffff] p-6 shadow-2xl dark:border-[#1e293b] dark:bg-[#0f172a]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <XCircle className="h-6 w-6" />
            </div>
            <h2
              id="cancel-order-title"
              className="text-center text-lg font-bold text-[#0f172a] dark:text-[#ffffff]"
            >
              Cancel this order?
            </h2>
            <p className="mt-2 text-center text-sm text-[#475569] dark:text-[#cbd5e1]">
              This action can’t be undone. Order {orderToCancel.orderNumber}{" "}
              will be marked cancelled.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setOrderToCancel(null)}
                disabled={Boolean(cancellingId)}
                className="flex-1 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-2 text-sm font-medium text-[#1e293b] transition hover:bg-[#f1f5f9] disabled:opacity-60 dark:border-[#334155] dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:hover:bg-[#334155]"
              >
                Keep order
              </button>
              <button
                type="button"
                onClick={() => void handleCancelOrder(orderToCancel._id)}
                disabled={Boolean(cancellingId)}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-rose-700 disabled:opacity-60"
              >
                {cancellingId ? "Cancelling…" : "Yes, cancel"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}