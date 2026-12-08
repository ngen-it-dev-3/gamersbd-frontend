import React, { useCallback, useState, useEffect, useMemo } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import {
  getOrderErrorAction,
  getOrderRequestError,
  ORDER_SESSION_REQUIRED_ERROR,
} from "./orderAccessErrors";
import {
  Search,
  Eye,
  Download,
  CheckCircle,
  Truck,
  Package,
  AlertCircle,
  DollarSign,
  Users,
  CreditCard,
  MapPin,
  TrendingUp,
  Clock,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowDownUp,
  ShoppingBag,
  Receipt,
  Sparkles,
} from "lucide-react";

/* ---------------------------------------------------------- */
/* Types                                                      */
/* ---------------------------------------------------------- */

interface Order {
  _id: string;
  orderNumber: string;
  user: { name: string; email: string; phone: string };
  items: Array<{
    product: { name: string; price: number };
    quantity: number;
    platform: string;
    priceAtTime: number;
  }>;
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  status: string;
  payment: { method: string; status: string; transactionId?: string };
  createdAt: string;
  deliveredAt?: string;
  statusHistory?: Array<{ status: string; note: string; updatedAt: string }>;
  shippingAddress?: {
    fullName: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  trackingNumber?: string;
  carrier?: string;
}

/* ---------------------------------------------------------- */
/* Constants                                                  */
/* ---------------------------------------------------------- */

const PAYMENT_STYLES: Record<string, { bg: string; label: string }> = {
  completed: {
    bg: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Completed",
  },
  pending: {
    bg: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    label: "Pending",
  },
  failed: {
    bg: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    label: "Failed",
  },
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "highest", label: "Highest Amount" },
  { value: "lowest", label: "Lowest Amount" },
];

const ITEMS_PER_PAGE = 10;

/* ---------------------------------------------------------- */
/* Helpers                                                    */
/* ---------------------------------------------------------- */

const fmt = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/* ---------------------------------------------------------- */
/* Small components                                           */
/* ---------------------------------------------------------- */

const PaymentBadge: React.FC<{ status?: string }> = ({ status }) => {
  const cfg = PAYMENT_STYLES[status || "pending"] ?? PAYMENT_STYLES.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${cfg.bg}`}
    >
      {cfg.label}
    </span>
  );
};

const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  accent: string;
  hint?: string;
}> = ({ label, value, icon, accent, hint }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
    <div
      className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20 ${accent}`}
    />
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
        {hint && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
        )}
      </div>
      <div
        className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${accent} bg-opacity-10`}
      >
        {icon}
      </div>
    </div>
  </div>
);

const Skeleton: React.FC = () => (
  <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
    <div className="mx-auto container">
      <div className="mb-8 h-9 w-72 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900"
          />
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="flex-1">
                <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                <div className="mt-1.5 h-3 w-56 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ---------------------------------------------------------- */
/* Main                                                       */
/* ---------------------------------------------------------- */

const AllDeliveredOrders: React.FC = () => {
  const { token: adminToken, isLoading: authLoading } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  /* ---------------------- fetch ---------------------- */
  const fetchOrders = useCallback(async () => {
    if (!adminToken) {
      setError(ORDER_SESSION_REQUIRED_ERROR);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const headers = {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      };
      const firstRes = await fetch(
        `${API_ROOT_URL}/orders?status=delivered&page=1&limit=100`,
        { headers }
      );
      if (firstRes.status === 401 || firstRes.status === 403) {
        setError(getOrderRequestError(firstRes.status));
        return;
      }
      if (!firstRes.ok) throw new Error(getOrderRequestError(firstRes.status));

      const firstData = await firstRes.json();
      if (!firstData.success)
        throw new Error(firstData.message || "Failed to fetch orders");

      const collected: Order[] = firstData.orders || [];
      const totalPages: number = firstData.pages || 1;
      for (let page = 2; page <= totalPages; page += 1) {
        const res = await fetch(
          `${API_ROOT_URL}/orders?status=delivered&page=${page}&limit=100`,
          { headers }
        );
        if (!res.ok) throw new Error(getOrderRequestError(res.status));
        const data = await res.json();
        if (!data.success)
          throw new Error(data.message || `Failed to load page ${page}`);
        collected.push(...(data.orders || []));
      }
      setOrders(collected);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (!authLoading) void fetchOrders();
  }, [authLoading, fetchOrders]);

  /* ------------------ debounce ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  /* ------------------ filtering + sorting ------------------ */
  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (o) =>
          (o.orderNumber || "").toLowerCase().includes(q) ||
          o.user?.name?.toLowerCase().includes(q) ||
          o.user?.email?.toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "oldest":
        result.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "highest":
        result.sort((a, b) => b.total - a.total);
        break;
      case "lowest":
        result.sort((a, b) => a.total - b.total);
        break;
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
    return result;
  }, [orders, debouncedSearch, sortBy]);

  useEffect(() => setCurrentPage(1), [debouncedSearch, sortBy]);

  /* ------------------ stats ------------------ */
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce(
      (s, o) => s + (o.payment?.status === "completed" ? o.total || 0 : 0),
      0
    );
    const totalItems = orders.reduce(
      (s, o) =>
        s + (o.items?.reduce((acc, i) => acc + i.quantity, 0) || 0),
      0
    );
    const paidCount = orders.filter(
      (o) => o.payment?.status === "completed"
    ).length;
    const avgOrderValue = paidCount > 0 ? totalRevenue / paidCount : 0;
    return {
      total: orders.length,
      totalRevenue,
      totalItems,
      paymentCompleted: paidCount,
      avgOrderValue,
    };
  }, [orders]);

  /* ------------------ pagination ------------------ */
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const currentOrders = filteredOrders.slice(start, start + ITEMS_PER_PAGE);

  /* ------------------ actions ------------------ */
  const downloadInvoice = async (orderId: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${orderId}/invoice`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) throw new Error("Invoice not available");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    }
  };

  const openDetails = (order: Order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  /* ------------------ render ------------------ */
  if (loading) return <Skeleton />;

  if (error) {
    const action = getOrderErrorAction(error);
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
            <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {action === "sign-in" ? "Authentication Required" : "Unable to Load Orders"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            onClick={() => {
              if (action === "sign-in") window.location.href = "/admin/signin";
              else if (action === "dashboard") window.location.href = "/admin";
              else void fetchOrders();
            }}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            {action === "sign-in"
              ? "Go to Login"
              : action === "dashboard"
                ? "Back to Dashboard"
                : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto container p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" />
              Completed
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Delivered Orders
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Every successfully delivered order, ready for reporting and support.
            </p>
          </div>
          <button
            onClick={() => void fetchOrders()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </header>

        {/* Stat cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Delivered"
            value={stats.total.toLocaleString()}
            icon={<CheckCircle className="h-5 w-5 text-emerald-600" />}
            accent="bg-emerald-500 text-emerald-600"
          />
          <StatCard
            label="Total Revenue"
            value={fmt(stats.totalRevenue)}
            icon={<DollarSign className="h-5 w-5 text-violet-600" />}
            accent="bg-violet-500 text-violet-600"
            hint="Paid orders only"
          />
          <StatCard
            label="Avg. Order Value"
            value={fmt(stats.avgOrderValue)}
            icon={<TrendingUp className="h-5 w-5 text-orange-600" />}
            accent="bg-orange-500 text-orange-600"
            hint="Per paid order"
          />
          <StatCard
            label="Items Sold"
            value={stats.totalItems.toLocaleString()}
            icon={<Package className="h-5 w-5 text-blue-600" />}
            accent="bg-blue-500 text-blue-600"
          />
          <StatCard
            label="Payments Completed"
            value={stats.paymentCompleted.toLocaleString()}
            icon={<CreditCard className="h-5 w-5 text-teal-600" />}
            accent="bg-teal-500 text-teal-600"
          />
        </section>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by order #, name, or email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-700 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>
              Showing{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {filteredOrders.length}
              </span>{" "}
              delivered {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>
        </section>

        {/* Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Total</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Delivered</th>
                  <th className="px-6 py-3.5">Tracking</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {currentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                        <Package className="h-7 w-7 text-slate-400" />
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        No delivered orders
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Delivered orders will appear here once they complete their journey.
                      </p>
                    </td>
                  </tr>
                ) : (
                  currentOrders.map((order) => {
                    const units =
                      order.items?.reduce((s, i) => s + i.quantity, 0) || 0;
                    return (
                      <tr
                        key={order._id}
                        className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                      >
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                            {order.orderNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-slate-900 dark:text-white">
                            {order.user?.name || "—"}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {order.user?.email || "No email"}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {order.user?.phone || "No phone"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {fmt(order.total)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {units} {units === 1 ? "item" : "items"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="mb-1 text-xs capitalize text-slate-600 dark:text-slate-300">
                            {order.payment?.method?.replace(/_/g, " ") || "—"}
                          </div>
                          <PaymentBadge status={order.payment?.status} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {order.deliveredAt
                            ? fmtDate(order.deliveredAt)
                            : fmtDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          {order.trackingNumber ? (
                            <div>
                              <div className="font-mono text-xs text-slate-900 dark:text-white">
                                {order.trackingNumber}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {order.carrier || "—"}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No tracking
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openDetails(order)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                              title="View details"
                              aria-label="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => downloadInvoice(order._id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"
                              title="Download invoice"
                              aria-label="Download invoice"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredOrders.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {start + 1}–{Math.min(start + ITEMS_PER_PAGE, filteredOrders.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {filteredOrders.length}
                </span>{" "}
                delivered orders
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {safePage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* -------------------- Drawer -------------------- */}
      {drawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900"
            style={{ animation: "slideIn .25s ease-out" }}
          >
            {/* Drawer header */}
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Delivered order
                </p>
                <h2 className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  {selectedOrder.orderNumber}
                </h2>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30">
                    <CheckCircle className="h-3 w-3" /> Delivered
                  </span>
                  <PaymentBadge status={selectedOrder.payment?.status} />
                </div>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Success banner */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                      Order delivered successfully
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      {selectedOrder.deliveredAt
                        ? fmtDate(selectedOrder.deliveredAt)
                        : fmtDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoCard icon={<Users className="h-4 w-4" />} title="Customer">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {selectedOrder.user?.name || "—"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.user?.email || "No email"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.user?.phone || "No phone"}
                  </p>
                </InfoCard>

                <InfoCard icon={<CreditCard className="h-4 w-4" />} title="Payment">
                  <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                    {selectedOrder.payment?.method?.replace(/_/g, " ") || "—"}
                  </p>
                  <div className="mt-1">
                    <PaymentBadge status={selectedOrder.payment?.status} />
                  </div>
                  {selectedOrder.payment?.transactionId && (
                    <p className="mt-2 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Txn: {selectedOrder.payment.transactionId}
                    </p>
                  )}
                </InfoCard>
              </div>

              {selectedOrder.shippingAddress && (
                <InfoCard
                  icon={<MapPin className="h-4 w-4" />}
                  title="Shipping Address"
                >
                  <p className="text-sm text-slate-900 dark:text-white">
                    {selectedOrder.shippingAddress.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.shippingAddress.addressLine1}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.state}{" "}
                    {selectedOrder.shippingAddress.postalCode}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedOrder.shippingAddress.country}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    📞 {selectedOrder.shippingAddress.phone}
                  </p>
                </InfoCard>
              )}

              {selectedOrder.trackingNumber && (
                <InfoCard
                  icon={<Truck className="h-4 w-4" />}
                  title="Tracking"
                >
                  <p className="font-mono text-sm text-slate-900 dark:text-white">
                    {selectedOrder.trackingNumber}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Carrier: {selectedOrder.carrier || "—"}
                  </p>
                </InfoCard>
              )}

              {/* Timeline */}
              {selectedOrder.statusHistory &&
                selectedOrder.statusHistory.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <Clock className="h-4 w-4" />
                      Order Timeline
                    </h3>
                    <ol className="relative space-y-4 border-l border-slate-200 pl-4 dark:border-slate-700">
                      {selectedOrder.statusHistory.map((h, idx) => (
                        <li key={idx} className="relative">
                          <span className="absolute -left-[22px] top-1 flex h-3 w-3 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {fmtDate(h.updatedAt)}
                          </p>
                          <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                            {h.status.replace(/_/g, " ")}
                          </p>
                          {h.note && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {h.note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

              {/* Items */}
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <ShoppingBag className="h-4 w-4" />
                  Items
                </h3>
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full">
                    <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                      <tr>
                        <th className="px-3 py-2">Product</th>
                        <th className="px-3 py-2">Qty</th>
                        <th className="px-3 py-2 text-right">Price</th>
                        <th className="px-3 py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx} className="text-sm">
                          <td className="px-3 py-2.5">
                            <div className="font-medium text-slate-900 dark:text-white">
                              {item.product?.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.platform}
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                            {item.quantity}
                          </td>
                          <td className="px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                            {fmt(item.priceAtTime)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-900 dark:text-white">
                            {fmt(item.quantity * item.priceAtTime)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <Line label="Subtotal" value={fmt(selectedOrder.subtotal)} />
                <Line
                  label="Shipping"
                  value={
                    selectedOrder.shippingCost === 0
                      ? "Free"
                      : fmt(selectedOrder.shippingCost)
                  }
                />
                <Line label="Tax" value={fmt(selectedOrder.tax)} />
                {selectedOrder.discount > 0 && (
                  <Line
                    label="Discount"
                    value={`- ${fmt(selectedOrder.discount)}`}
                    accent="text-emerald-600 dark:text-emerald-400"
                  />
                )}
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Total
                  </span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {fmt(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Drawer footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                onClick={() => downloadInvoice(selectedOrder._id)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition hover:from-emerald-700 hover:to-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Invoice
              </button>
            </div>
          </aside>
        </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

/* ---------------------------------------------------------- */
/* Internal helpers                                           */
/* ---------------------------------------------------------- */

const InfoCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}> = ({ icon, title, children }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-400">
        {icon}
      </span>
      {title}
    </div>
    <div className="space-y-0.5">{children}</div>
  </div>
);

const Line: React.FC<{ label: string; value: string; accent?: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className="flex items-center justify-between py-0.5 text-sm">
    <span className="text-slate-500 dark:text-slate-400">{label}</span>
    <span
      className={`font-medium ${accent ?? "text-slate-900 dark:text-white"}`}
    >
      {value}
    </span>
  </div>
);

export default AllDeliveredOrders;