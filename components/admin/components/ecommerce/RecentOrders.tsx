"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // 1. Import useRouter
import { API_ROOT_URL } from "@/services/apiBase";
import { getNetOrderRevenue } from "../../pages/Order/orderMetrics";
import {
  RefreshCw,
  ArrowRight,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Package,
} from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface OrderItem {
  product: {
    _id: string;
    name: string;
    price: number;
    images?: string[];
  };
  quantity: number;
  platform: string;
  priceAtTime: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  user: { name: string; email: string; phone: string };
  items: OrderItem[];
  total: number;
  refundedAmount?: number;
  status: string;
  payment: { method: string; status: string };
  createdAt: string;
}

/* ---------------------------------------------------------------- */
/* Status Badge Config                                               */
/* ---------------------------------------------------------------- */

const STATUS_CONFIG: Record<
  string,
  { color: string; icon: any; label: string }
> = {
  pending: {
    color:
      "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    icon: Clock,
    label: "Pending",
  },
  confirmed: {
    color:
      "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
    icon: CheckCircle,
    label: "Confirmed",
  },
  processing: {
    color:
      "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30",
    icon: Package,
    label: "Processing",
  },
  shipped: {
    color:
      "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/30",
    icon: Truck,
    label: "Shipped",
  },
  in_transit: {
    color:
      "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-400/30",
    icon: Truck,
    label: "In Transit",
  },
  out_for_delivery: {
    color:
      "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
    icon: Truck,
    label: "Out for Delivery",
  },
  delivered: {
    color:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    icon: CheckCircle,
    label: "Delivered",
  },
  cancelled: {
    color:
      "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    icon: XCircle,
    label: "Cancelled",
  },
  refunded: {
    color:
      "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    icon: RefreshCw,
    label: "Refunded",
  },
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status.toLowerCase()] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${cfg.color}`}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
};

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmtCurrency = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

/* ---------------------------------------------------------------- */
/* Main Component                                                    */
/* ---------------------------------------------------------------- */

export default function RecentOrders() {
  const router = useRouter(); // 2. Initialize router
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ------------------ auth ------------------ */
  const getAuthToken = () => {
    const sessionToken = sessionStorage.getItem("token");
    if (sessionToken) return sessionToken;
    try {
      const authUserStr = localStorage.getItem("authUser");
      if (authUserStr) {
        const authUser = JSON.parse(authUserStr);
        if (authUser.token) return authUser.token;
      }
    } catch (err) {
      console.error("Error parsing authUser:", err);
    }
    return localStorage.getItem("token");
  };

  /* ------------------ fetch ------------------ */
  const fetchRecentOrders = async () => {
    const token = getAuthToken();
    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(
        `${API_ROOT_URL}/orders?page=1&limit=10&sort=-createdAt`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.status === 401) {
        setError("Session expired. Please login again.");
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch orders");

      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setError(data.message || "Failed to fetch orders");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load recent orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRecentOrders();
  }, []);

  /* ------------------ derived ------------------ */
  const summary = useMemo(() => {
    const totalRevenue = orders.reduce(
      (sum, order) => sum + getNetOrderRevenue(order),
      0,
    );
    return {
      totalRevenue,
      averageOrder: orders.length > 0 ? totalRevenue / orders.length : 0,
    };
  }, [orders]);

  /* ------------------ render: loading ------------------ */
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-4 py-2">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ------------------ render: error ------------------ */
  if (error) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Recent Orders
        </h3>
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-rose-200 bg-rose-50 px-4 py-10 dark:border-rose-500/30 dark:bg-rose-500/10">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
            <XCircle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
          </div>
          <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>
          <button
            onClick={() => void fetchRecentOrders()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-700"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* ------------------ render: main ------------------ */
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Orders
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Showing the last {orders.length} transactions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => void fetchRecentOrders()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            href="/admin/all-orders"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="whitespace-nowrap px-6 py-3.5">Order #</th>
              <th className="whitespace-nowrap px-6 py-3.5">Customer</th>
              <th className="whitespace-nowrap px-6 py-3.5 hidden md:table-cell">
                Items
              </th>
              <th className="whitespace-nowrap px-6 py-3.5">Total</th>
              <th className="whitespace-nowrap px-6 py-3.5">Status</th>
              <th className="whitespace-nowrap px-6 py-3.5 text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                    <ShoppingBag className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    No orders yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    New orders will appear here.
                  </p>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order._id}
                  // 3. Row onClick added, and cursor-pointer for UX
                  onClick={() => router.push(`/admin/orders/${order._id}`)}
                  className="group cursor-pointer transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                      {order.orderNumber}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {order.user?.name || "Guest"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {order.user?.email || "No email"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {order.items?.length || 0} item(s)
                      </span>
                      {order.items && order.items.length > 0 && (
                        <div className="flex -space-x-1.5">
                          {order.items.slice(0, 3).map((item, idx) => (
                            <div
                              key={idx}
                              className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-bold text-slate-600 shadow-sm dark:border-slate-900 dark:bg-slate-800 dark:text-slate-300"
                              title={`${item.quantity}x ${item.product?.name || "Item"}`}
                            >
                              {item.quantity}
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-[10px] font-bold text-slate-700 shadow-sm dark:border-slate-900 dark:bg-slate-700 dark:text-slate-200">
                              +{order.items.length - 3}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {fmtCurrency(order.total)}
                    </p>
                    <p className="text-[11px] capitalize text-slate-500 dark:text-slate-400">
                      {order.payment?.method?.replace(/_/g, " ") || "—"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Summary */}
      {orders.length > 0 && (
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/30">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Total Revenue:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {fmtCurrency(summary.totalRevenue)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium">Avg. Order:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {fmtCurrency(summary.averageOrder)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}