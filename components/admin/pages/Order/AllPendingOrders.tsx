import React, { useCallback, useState, useEffect, useMemo, useRef } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { toast } from "react-hot-toast";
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
  XCircle,
  Clock,
  Package,
  AlertCircle,
  DollarSign,
  Users,
  CreditCard,
  MapPin,
  ThumbsUp,
  Loader2,
  Pencil,
  Save,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Receipt,
  ArrowRight,
} from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Order {
  _id: string;
  orderNumber: string;
  user: { name: string; email: string; phone: string };
  items: Array<{
    _id: string;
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
  payment: {
    method: string;
    status: string;
    transactionId?: string;
    bkashPaymentId?: string;
  };
  createdAt: string;
  shippingAddress?: {
    fullName: string;
    addressLine1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
}

type ActionKind = "approve" | "reject" | "confirm-payment";

/* ---------------------------------------------------------------- */
/* Constants                                                         */
/* ---------------------------------------------------------------- */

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

const ITEMS_PER_PAGE = 10;

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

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

/* ---------------------------------------------------------------- */
/* Sub-components                                                    */
/* ---------------------------------------------------------------- */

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

import React from "react";

type StatAccent =
  | "emerald"
  | "violet"
  | "orange"
  | "blue"
  | "teal"
  | "amber"
  | "rose";

const ACCENT_MAP: Record<
  StatAccent,
  { glow: string; badge: string; ring: string }
> = {
  emerald: {
    glow: "bg-emerald-500",
    badge:
      "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300",
    ring: "ring-emerald-500/20 dark:ring-emerald-400/25",
  },
  violet: {
    glow: "bg-violet-500",
    badge:
      "bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
    ring: "ring-violet-500/20 dark:ring-violet-400/25",
  },
  orange: {
    glow: "bg-orange-500",
    badge:
      "bg-orange-500/15 text-orange-600 dark:bg-orange-400/15 dark:text-orange-300",
    ring: "ring-orange-500/20 dark:ring-orange-400/25",
  },
  blue: {
    glow: "bg-blue-500",
    badge:
      "bg-blue-500/15 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300",
    ring: "ring-blue-500/20 dark:ring-blue-400/25",
  },
  teal: {
    glow: "bg-teal-500",
    badge:
      "bg-teal-500/15 text-teal-600 dark:bg-teal-400/15 dark:text-teal-300",
    ring: "ring-teal-500/20 dark:ring-teal-400/25",
  },
  amber: {
    glow: "bg-amber-500",
    badge:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300",
    ring: "ring-amber-500/20 dark:ring-amber-400/25",
  },
  rose: {
    glow: "bg-rose-500",
    badge:
      "bg-rose-500/15 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
    ring: "ring-rose-500/20 dark:ring-rose-400/25",
  },
};

const resolveAccent = (accent: string): StatAccent => {
  const normalized = accent.toLowerCase();
  const matched = (Object.keys(ACCENT_MAP) as StatAccent[]).find((key) =>
    normalized.includes(key)
  );
  return matched ?? "emerald";
};

const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  accent: string;
  hint?: string;
}> = ({ label, value, icon, accent, hint }) => {
  const styles = ACCENT_MAP[resolveAccent(accent)];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-30 ${styles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hint}
            </p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.badge} ${styles.ring}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};


const Skeleton: React.FC = () => (
  <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
    <div className="mx-auto container">
      <div className="mb-8 h-9 w-72 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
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

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const AllPendingOrders: React.FC = () => {
  const { token: adminToken, user, isLoading: authLoading } = useAuth();
  const canManageOrders =
    user?.role === "admin" ||
    user?.permissions?.includes("orders:manage") === true;

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editedQuantities, setEditedQuantities] = useState<Record<string, number>>({});
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [processingAction, setProcessingAction] = useState<string | null>(null);
  const [actionConfirmation, setActionConfirmation] = useState<{
    orderId: string;
    action: ActionKind;
  } | null>(null);

  const [currentPage, setCurrentPage] = useState(1);

  /* -------------------------- fetch -------------------------- */
  const fetchOrders = useCallback(async () => {
    if (!adminToken) {
      setError(ORDER_SESSION_REQUIRED_ERROR);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const firstRes = await fetch(
        `${API_ROOT_URL}/orders?status=pending&page=1&limit=100`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/json",
          },
        }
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
          `${API_ROOT_URL}/orders?status=pending&page=${page}&limit=100`,
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
              "Content-Type": "application/json",
            },
          }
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

  /* ------------------ debounce search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  /* ------------------ filtering ------------------ */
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
    if (paymentFilter !== "all") {
      result = result.filter((o) => o.payment?.status === paymentFilter);
    }
    return result;
  }, [orders, debouncedSearch, paymentFilter]);

  useEffect(() => setCurrentPage(1), [debouncedSearch, paymentFilter]);

  /* ------------------ stats ------------------ */
  const stats = useMemo(
    () => ({
      total: orders.length,
      paymentPending: orders.filter((o) => o.payment?.status === "pending").length,
      paymentCompleted: orders.filter((o) => o.payment?.status === "completed")
        .length,
      totalRevenue: orders.reduce((s, o) => s + (o.total || 0), 0),
    }),
    [orders]
  );

  /* ------------------ pagination ------------------ */
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const currentOrders = filteredOrders.slice(start, start + ITEMS_PER_PAGE);

  /* ------------------ actions ------------------ */
  const approveOrder = async (orderId: string) => {
    if (!adminToken) return;
    setProcessingAction(orderId);
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "confirmed",
          note: "Order approved by admin",
        }),
      });
      if (!res.ok) throw new Error("Failed to approve order");
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to approve order");
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      setDrawerOpen(false);
      toast.success("Order approved successfully");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to approve order");
    } finally {
      setProcessingAction(null);
    }
  };

  const rejectOrder = async (orderId: string) => {
    if (!adminToken) return;
    setProcessingAction(orderId);
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "cancelled",
          note: "Order cancelled and archived by admin",
        }),
      });
      if (!res.ok) throw new Error("Failed to reject order");
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to reject order");
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      setDrawerOpen(false);
      toast.success("Order cancelled and archived");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to reject order");
    } finally {
      setProcessingAction(null);
    }
  };

  const confirmPayment = async (orderId: string) => {
    if (!adminToken) return;
    setProcessingAction(orderId);
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${orderId}/payment`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentStatus: "completed",
          note: "Payment confirmed by admin",
        }),
      });
      if (!res.ok) throw new Error("Failed to update payment");
      const data = await res.json();
      if (!data.success)
        throw new Error(data.message || "Failed to confirm payment");
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? { ...o, payment: { ...o.payment, status: "completed" } }
            : o
        )
      );
      toast.success("Payment confirmed");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to confirm payment");
    } finally {
      setProcessingAction(null);
    }
  };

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
      toast.error("Could not download invoice");
    }
  };

  const openDetails = (order: Order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  const openOrderEditor = (order: Order) => {
    setEditingOrder(order);
    setEditedQuantities(
      Object.fromEntries(order.items.map((i) => [i._id, i.quantity]))
    );
  };

  const saveOrderItems = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingOrder) return;
    setIsSavingEdit(true);
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${editingOrder._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: editingOrder.items.map((i) => ({
            itemId: i._id,
            quantity: editedQuantities[i._id],
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.message || "Failed to update order");
      const updated: Order = data.order;
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
      setEditingOrder(null);
      toast.success("Order items and totals updated");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setIsSavingEdit(false);
    }
  };

  /* ------------------ render: loading ------------------ */
  if (loading) return <Skeleton />;

  /* ------------------ render: error ------------------ */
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
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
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

  /* ------------------ render: main ------------------ */
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto container p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Clock className="h-3.5 w-3.5" />
              Review queue
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Pending Orders
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Approve, edit, or archive incoming orders before they are fulfilled.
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
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Pending Orders"
            value={stats.total.toLocaleString()}
            icon={<Clock className="h-5 w-5 text-amber-600" />}
            accent="bg-amber-500 text-amber-600"
          />
          <StatCard
            label="Payment Pending"
            value={stats.paymentPending.toLocaleString()}
            icon={<CreditCard className="h-5 w-5 text-yellow-600" />}
            accent="bg-yellow-500 text-yellow-600"
          />
          <StatCard
            label="Payment Completed"
            value={stats.paymentCompleted.toLocaleString()}
            icon={<CheckCircle className="h-5 w-5 text-emerald-600" />}
            accent="bg-emerald-500 text-emerald-600"
          />
          <StatCard
            label="Pending Revenue"
            value={fmt(stats.totalRevenue)}
            icon={<DollarSign className="h-5 w-5 text-violet-600" />}
            accent="bg-violet-500 text-violet-600"
            hint="Value of pending orders"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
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
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {[
              { value: "all", label: "All Payments" },
              { value: "pending", label: "Pending" },
              { value: "completed", label: "Completed" },
              { value: "failed", label: "Failed" },
            ].map((f) => {
              const active = paymentFilter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setPaymentFilter(f.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${active
                    ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                >
                  {f.label}
                </button>
              );
            })}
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
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {currentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                        <ShoppingBag className="h-7 w-7 text-slate-400" />
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        No pending orders
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        All caught up! New orders will appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  currentOrders.map((order) => {
                    const units =
                      order.items?.reduce((s, i) => s + i.quantity, 0) || 0;
                    const isBkashInProgress =
                      order.payment?.method === "bkash" &&
                      Boolean(order.payment?.bkashPaymentId);
                    const canReject =
                      order.payment?.status !== "completed" && !isBkashInProgress;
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
                          {fmtDate(order.createdAt)}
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

                            {canManageOrders &&
                              order.payment?.status !== "completed" &&
                              !isBkashInProgress && (
                                <button
                                  onClick={() => openOrderEditor(order)}
                                  disabled={processingAction === order._id}
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 dark:hover:bg-indigo-500/10"
                                  title="Edit quantities"
                                  aria-label="Edit quantities"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                              )}

                            {canManageOrders &&
                              order.payment?.status === "pending" && (
                                <button
                                  onClick={() =>
                                    setActionConfirmation({
                                      orderId: order._id,
                                      action: "confirm-payment",
                                    })
                                  }
                                  disabled={processingAction === order._id}
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50 dark:hover:bg-emerald-500/10"
                                  title="Confirm payment"
                                  aria-label="Confirm payment"
                                >
                                  {processingAction === order._id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <ThumbsUp className="h-4 w-4" />
                                  )}
                                </button>
                              )}

                            {canManageOrders && (
                              <button
                                onClick={() =>
                                  setActionConfirmation({
                                    orderId: order._id,
                                    action: "approve",
                                  })
                                }
                                disabled={processingAction === order._id}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50 dark:hover:bg-emerald-500/10"
                                title="Approve order"
                                aria-label="Approve order"
                              >
                                {processingAction === order._id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                              </button>
                            )}

                            {canManageOrders && (
                              <button
                                onClick={() =>
                                  setActionConfirmation({
                                    orderId: order._id,
                                    action: "reject",
                                  })
                                }
                                disabled={
                                  processingAction === order._id || !canReject
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-rose-500/10"
                                title={
                                  order.payment?.status === "completed"
                                    ? "Completed payments must be refunded first"
                                    : isBkashInProgress
                                      ? "bKash payment is in progress"
                                      : "Cancel / archive order"
                                }
                                aria-label="Cancel order"
                              >
                                <XCircle className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              onClick={() => downloadInvoice(order._id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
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
                pending orders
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

      {/* ---------------- Order drawer ---------------- */}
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
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Pending order
                </p>
                <h2 className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  {selectedOrder.orderNumber}
                </h2>
                <div className="mt-2">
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

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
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
                <InfoCard icon={<MapPin className="h-4 w-4" />} title="Shipping Address">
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
                  <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {fmt(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  downloadInvoice(selectedOrder._id);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" /> Invoice
              </button>
              {canManageOrders ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      setActionConfirmation({
                        orderId: selectedOrder._id,
                        action: "reject",
                      })
                    }
                    disabled={
                      processingAction === selectedOrder._id ||
                      selectedOrder.payment?.status === "completed" ||
                      (selectedOrder.payment?.method === "bkash" &&
                        Boolean(selectedOrder.payment?.bkashPaymentId))
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <XCircle className="h-4 w-4" /> Archive
                  </button>
                  <button
                    onClick={() =>
                      setActionConfirmation({
                        orderId: selectedOrder._id,
                        action: "approve",
                      })
                    }
                    disabled={processingAction === selectedOrder._id}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
                  >
                    <CheckCircle className="h-4 w-4" /> Approve
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Read-only access</span>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ---------------- Edit dialog ---------------- */}
      {editingOrder && (
        <div className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Edit order <span className="font-mono">{editingOrder.orderNumber}</span>
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Unit prices stay fixed. Stock, tax, shipping and total recalculate.
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                disabled={isSavingEdit}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveOrderItems}>
              <div className="max-h-[60vh] space-y-3 overflow-y-auto p-6">
                {editingOrder.items.map((item) => (
                  <label
                    key={item._id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-900 dark:text-white">
                        {item.product?.name || "Product"}
                      </span>
                      <span className="block text-sm text-slate-500 dark:text-slate-400">
                        {item.platform || "Standard"} · {fmt(item.priceAtTime)} each
                      </span>
                    </span>
                    <span className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      Qty
                      <input
                        type="number"
                        min={0}
                        step={1}
                        required
                        value={editedQuantities[item._id] ?? item.quantity}
                        onChange={(e) =>
                          setEditedQuantities((p) => ({
                            ...p,
                            [item._id]: Number(e.target.value),
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                      />
                    </span>
                  </label>
                ))}
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Set quantity to 0 to remove an item. At least one item required.
                </p>
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  disabled={isSavingEdit}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingEdit ||
                    !Object.values(editedQuantities).some((q) => q > 0)
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingEdit ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- Confirmation modal ---------------- */}
      {actionConfirmation && (
        <ConfirmDialog
          action={actionConfirmation.action}
          onCancel={() => setActionConfirmation(null)}
          onConfirm={() => {
            const { orderId, action } = actionConfirmation;
            setActionConfirmation(null);
            if (action === "approve") void approveOrder(orderId);
            else if (action === "reject") void rejectOrder(orderId);
            else void confirmPayment(orderId);
          }}
        />
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Small internal components                                         */
/* ---------------------------------------------------------------- */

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
    <span className={`font-medium ${accent ?? "text-slate-900 dark:text-white"}`}>
      {value}
    </span>
  </div>
);

const ConfirmDialog: React.FC<{
  action: ActionKind;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({ action, onCancel, onConfirm }) => {
  const map: Record<ActionKind, { title: string; body: string; cta: string; danger: boolean }> = {
    approve: {
      title: "Approve this order?",
      body: "The order will be confirmed and removed from pending orders. The customer will proceed to fulfilment.",
      cta: "Approve",
      danger: false,
    },
    reject: {
      title: "Archive this order?",
      body: "The order will be marked cancelled and kept in order history. Reserved stock and coupon usage will be released.",
      cta: "Archive",
      danger: true,
    },
    "confirm-payment": {
      title: "Confirm payment?",
      body: "The payment status for this order will be marked as completed. Do this only after verifying the transaction.",
      cta: "Confirm",
      danger: false,
    },
  };
  const cfg = map[action];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${cfg.danger
            ? "bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
            : "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            }`}
        >
          {cfg.danger ? <XCircle className="h-6 w-6" /> : <CheckCircle className="h-6 w-6" />}
        </div>
        <h3 className="text-center text-lg font-bold text-slate-900 dark:text-white">
          {cfg.title}
        </h3>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
          {cfg.body}
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-md transition ${cfg.danger
              ? "bg-rose-600 shadow-rose-500/20 hover:bg-rose-700"
              : "bg-emerald-600 shadow-emerald-500/20 hover:bg-emerald-700"
              }`}
          >
            {cfg.cta}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllPendingOrders;