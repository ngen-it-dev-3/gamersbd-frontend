import React, {
  useCallback,
  useState,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import {
  BANGLADESH_DISTRICTS,
  collectPaginatedOrders,
  deriveOrderStats,
  matchesDistrict,
  type RefundMetricRecord,
} from "./orderMetrics";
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
  Truck,
  Package,
  AlertCircle,
  RefreshCw,
  DollarSign,
  Users,
  ShoppingBag,
  MapPin,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
  X,
  Receipt,
  TrendingUp,
  ArrowUpRight,
  Loader2,
  Pencil,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface OrderItem {
  product: { name: string; price: number };
  quantity: number;
  platform: string;
  priceAtTime: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  user: { name: string; email: string; phone: string };
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  status: string;
  statusHistory?: Array<{
    _id?: string;
    status: string;
    note?: string;
    updatedAt: string;
  }>;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  payment: { method: string; status: string; transactionId?: string };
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

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STATUS_CONFIG: Record<
  string,
  { color: string; dot: string; icon: any; label: string }
> = {
  pending: {
    color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    dot: "bg-amber-500",
    icon: Clock,
    label: "Pending",
  },
  confirmed: {
    color: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
    dot: "bg-blue-500",
    icon: CheckCircle,
    label: "Confirmed",
  },
  processing: {
    color: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30",
    dot: "bg-violet-500",
    icon: Package,
    label: "Processing",
  },
  shipped: {
    color: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/30",
    dot: "bg-indigo-500",
    icon: Truck,
    label: "Shipped",
  },
  in_transit: {
    color: "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-400/30",
    dot: "bg-cyan-500",
    icon: Truck,
    label: "In Transit",
  },
  out_for_delivery: {
    color: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
    dot: "bg-orange-500",
    icon: Truck,
    label: "Out for Delivery",
  },
  delivered: {
    color: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    dot: "bg-emerald-500",
    icon: CheckCircle,
    label: "Delivered",
  },
  cancelled: {
    color: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    dot: "bg-rose-500",
    icon: XCircle,
    label: "Cancelled",
  },
  refunded: {
    color: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    dot: "bg-slate-500",
    icon: RefreshCw,
    label: "Refunded",
  },
  on_hold: {
    color: "bg-yellow-50 text-yellow-700 ring-yellow-600/20 dark:bg-yellow-500/10 dark:text-yellow-300 dark:ring-yellow-400/30",
    dot: "bg-yellow-500",
    icon: AlertCircle,
    label: "On Hold",
  },
};

const PAYMENT_CONFIG: Record<string, { color: string; label: string }> = {
  completed: {
    color:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Completed",
  },
  paid: {
    color:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Paid",
  },
  pending: {
    color:
      "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    label: "Pending",
  },
  failed: {
    color:
      "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    label: "Failed",
  },
  refunded: {
    color:
      "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    label: "Refunded",
  },
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "in_transit", label: "In Transit" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const NEXT_ORDER_STATUSES: Record<string, string[]> = {
  pending: ["confirmed", "cancelled", "on_hold"],
  confirmed: ["processing", "cancelled", "on_hold", "refunded"],
  processing: ["shipped", "cancelled", "on_hold"],
  shipped: ["in_transit", "cancelled", "on_hold"],
  in_transit: ["out_for_delivery", "cancelled", "on_hold"],
  out_for_delivery: ["delivered", "cancelled", "on_hold"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
  on_hold: ["confirmed", "processing", "shipped", "in_transit", "out_for_delivery", "cancelled"],
};

const ITEMS_PER_PAGE = 10;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const formatCurrency = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const toDateInputValue = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${cfg.color}`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {cfg.label}
    </span>
  );
};

const PaymentBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = PAYMENT_CONFIG[status] ?? {
    color:
      "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    label: status || "Unknown",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${cfg.color}`}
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
  loading?: boolean;
}> = ({ label, value, icon, accent, hint, loading }) => {
  const styles = ACCENT_MAP[resolveAccent(accent)];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-30 ${styles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          {loading ? (
            <div className="mt-2 h-7 w-20 animate-pulse rounded-md bg-slate-200 dark:bg-slate-700" />
          ) : (
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </p>
          )}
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


const TableSkeleton: React.FC = () => (
  <div className="divide-y divide-slate-100 dark:divide-slate-800">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-6 py-4">
        <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="flex-1">
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mt-1.5 h-3 w-56 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        </div>
        <div className="h-4 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-6 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const AllOrder: React.FC = () => {
  const { token: adminToken, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [refundRequests, setRefundRequests] = useState<RefundMetricRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nextStatus, setNextStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingDelivery, setSavingDelivery] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  /* ---------------- fetch ---------------- */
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
      const res = await fetch(`${API_ROOT_URL}/orders?page=1&limit=100`, {
        headers,
      });

      if (res.status === 401 || res.status === 403) {
        setError(getOrderRequestError(res.status));
        return;
      }
      if (!res.ok) throw new Error(getOrderRequestError(res.status));

      const data = await res.json();
      if (!data.success)
        throw new Error(data.message || "Failed to load order data");

      const collected = await collectPaginatedOrders<Order>(data, async (page) => {
        const pageResponse = await fetch(
          `${API_ROOT_URL}/orders?page=${page}&limit=100`,
          { headers },
        );
        if (pageResponse.status === 401 || pageResponse.status === 403) {
          throw new Error(getOrderRequestError(pageResponse.status));
        }
        if (!pageResponse.ok)
          throw new Error(getOrderRequestError(pageResponse.status));
        const pageData = await pageResponse.json();
        if (!pageData.success)
          throw new Error(pageData.message || `Failed to load page ${page}`);
        return pageData;
      });

      const refundResponse = await fetch(`${API_ROOT_URL}/after-sales/admin`, {
        headers,
        cache: "no-store",
      });
      if (refundResponse.status === 401 || refundResponse.status === 403) {
        throw new Error(getOrderRequestError(refundResponse.status));
      }
      const refundData = await refundResponse.json();
      if (!refundResponse.ok)
        throw new Error(refundData.message || "Failed to load refund data");
      if (!Array.isArray(refundData.requests))
        throw new Error("Refund data is unavailable. Please try again.");

      setOrders(collected);
      setRefundRequests(refundData.requests);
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

  /* ---------------- debounce search ---------------- */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  /* ---------------- derived ---------------- */
  const stats = useMemo(
    () => deriveOrderStats(orders, refundRequests),
    [orders, refundRequests],
  );

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (o) =>
          (o.orderNumber || "").toLowerCase().includes(q) ||
          o.user?.name?.toLowerCase().includes(q) ||
          o.user?.email?.toLowerCase().includes(q) ||
          o.shippingAddress?.city?.toLowerCase().includes(q) ||
          o.shippingAddress?.state?.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((o) => o.status === statusFilter);
    }
    if (districtFilter) {
      result = result.filter((order) =>
        matchesDistrict(order.shippingAddress, districtFilter),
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
  }, [orders, debouncedSearch, statusFilter, districtFilter, sortBy]);

  /* ---------------- pagination ---------------- */
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, districtFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * ITEMS_PER_PAGE;
  const currentOrders = filteredOrders.slice(start, start + ITEMS_PER_PAGE);

  /* ---------------- actions ---------------- */
  const downloadInvoice = async (orderId: string) => {
    if (!adminToken) return;
    setDownloadingId(orderId);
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
      showToast("success", "Invoice downloaded");
    } catch (err) {
      console.error(err);
      showToast("error", "Could not download invoice");
    } finally {
      setDownloadingId(null);
    }
  };

  const applyUpdatedOrder = (updatedOrder: Order) => {
    setSelectedOrder((current) =>
      current
        ? {
            ...current,
            ...updatedOrder,
            user: current.user,
            items: current.items,
          }
        : current,
    );
    setOrders((current) =>
      current.map((order) =>
        order._id === updatedOrder._id
          ? {
              ...order,
              ...updatedOrder,
              user: order.user,
              items: order.items,
            }
          : order,
      ),
    );
  };

  const handleStatusUpdate = async () => {
    if (!selectedOrder || !nextStatus) return;
    if (!adminToken) {
      showToast("error", "Your admin session has expired. Please sign in again.");
      return;
    }
    setSavingStatus(true);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/orders/${selectedOrder._id}/status`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus, note: statusNote.trim() }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update order status");
      }

      applyUpdatedOrder(result.order);
      setNextStatus("");
      setStatusNote("");
      showToast("success", "Order status and delivery progress updated");
    } catch (updateError) {
      showToast(
        "error",
        updateError instanceof Error
          ? updateError.message
          : "Could not update order status",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDeliveryUpdate = async () => {
    if (!selectedOrder) return;
    if (!adminToken) {
      showToast("error", "Your admin session has expired. Please sign in again.");
      return;
    }
    if (!trackingNumber.trim() || !carrier.trim()) {
      showToast("error", "Enter both a carrier and tracking number");
      return;
    }

    setSavingDelivery(true);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/orders/${selectedOrder._id}/tracking`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            trackingNumber: trackingNumber.trim(),
            carrier: carrier.trim(),
            trackingUrl: trackingUrl.trim(),
            estimatedDelivery: estimatedDelivery || undefined,
          }),
        },
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save delivery information");
      }

      applyUpdatedOrder(result.order);
      showToast("success", "Delivery information saved");
    } catch (updateError) {
      showToast(
        "error",
        updateError instanceof Error
          ? updateError.message
          : "Could not save delivery information",
      );
    } finally {
      setSavingDelivery(false);
    }
  };

  const openDetails = (order: Order) => {
    setSelectedOrder(order);
    setNextStatus("");
    setStatusNote("");
    setCarrier(order.carrier || "");
    setTrackingNumber(order.trackingNumber || "");
    setTrackingUrl(order.trackingUrl || "");
    setEstimatedDelivery(toDateInputValue(order.estimatedDelivery));
    setDrawerOpen(true);
  };

  /* ---------------- render: loading ---------------- */
  if (loading) {
    return (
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
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <TableSkeleton />
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- render: error ---------------- */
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

  /* ---------------- render: main ---------------- */
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto container p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Receipt className="h-3.5 w-3.5" />
              Orders
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Order Management
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track, manage, and fulfil every customer order from one place.
            </p>
          </div>
          <button
            onClick={() => void fetchOrders()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </header>

        {/* Stat cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Orders"
            value={stats.totalOrders.toLocaleString()}
            icon={<ShoppingBag className="h-5 w-5 text-orange-600" />}
            accent="bg-orange-500 text-orange-600"
          />
          <StatCard
            label="Total Revenue"
            value={formatCurrency(stats.totalRevenue)}
            icon={<DollarSign className="h-5 w-5 text-emerald-600" />}
            accent="bg-emerald-500 text-emerald-600"
            hint="Excludes cancelled & refunded"
          />
          <StatCard
            label="Pending"
            value={stats.byStatus.pending.toLocaleString()}
            icon={<Clock className="h-5 w-5 text-amber-600" />}
            accent="bg-amber-500 text-amber-600"
          />
          <StatCard
            label="Processing"
            value={stats.byStatus.processing.toLocaleString()}
            icon={<Package className="h-5 w-5 text-violet-600" />}
            accent="bg-violet-500 text-violet-600"
          />
          <StatCard
            label="Delivered"
            value={stats.byStatus.delivered.toLocaleString()}
            icon={<CheckCircle className="h-5 w-5 text-emerald-600" />}
            accent="bg-emerald-500 text-emerald-600"
          />
        </section>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by order #, name, or email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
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

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-700 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            {/* Bangladesh district filter */}
            <div className="relative">
              <select
                value={districtFilter}
                onChange={(event) => setDistrictFilter(event.target.value)}
                aria-label="Filter by Bangladesh district"
                className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-9 text-sm font-medium text-slate-700 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="">All districts</option>
                {BANGLADESH_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Status chips */}
          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.value;
              return (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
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
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Payment</th>
                  <th className="px-6 py-3.5">Date</th>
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
                        No orders found
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Try adjusting your search or filters.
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
                            {formatCurrency(order.total)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {units} {units === 1 ? "item" : "items"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="mb-1 text-xs capitalize text-slate-600 dark:text-slate-300">
                            {order.payment?.method?.replace(/_/g, " ") || "—"}
                          </div>
                          <PaymentBadge status={order.payment?.status || ""} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() =>
                                router.push(`/admin/orders/${order._id}`)
                              }
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-orange-500/10 dark:hover:text-orange-300"
                              title="Edit order status and delivery details"
                              aria-label={`Edit order ${order.orderNumber}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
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
                              disabled={downloadingId === order._id}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 disabled:opacity-50 dark:hover:bg-emerald-500/10"
                              title="Download invoice"
                              aria-label="Download invoice"
                            >
                              {downloadingId === order._id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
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
                orders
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

      {/* Slide-over drawer */}
      {drawerOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900"
            style={{ animation: "slideIn 0.25s ease-out" }}
          >
            {/* Drawer header */}
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Order details
                </p>
                <h2 className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  {selectedOrder.orderNumber}
                </h2>
                <div className="mt-2 flex items-center gap-2">
                  <StatusBadge status={selectedOrder.status} />
                  <PaymentBadge status={selectedOrder.payment?.status || ""} />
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
              <section className="rounded-2xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-900/50 dark:bg-orange-500/5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedOrder.status === "pending"
                      ? "Confirm Order"
                      : "Update Status & Delivery Progress"}
                  </h3>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                {selectedOrder.status === "pending" && (
                  <p className="mt-2 rounded-lg bg-amber-100/70 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                    This order is not confirmed yet. Confirm it first; delivery
                    progress starts after it moves through Processing and Shipped.
                  </p>
                )}
                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    New order status
                    <select
                      value={nextStatus}
                      onChange={(event) => setNextStatus(event.target.value)}
                      disabled={savingStatus}
                      className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    >
                      <option value="">Choose status</option>
                      {selectedOrder.status !== "pending" && (
                        <option value={selectedOrder.status}>
                          Keep {STATUS_CONFIG[selectedOrder.status]?.label || selectedOrder.status} and add a note
                        </option>
                      )}
                      {(NEXT_ORDER_STATUSES[selectedOrder.status] || []).map((status) => (
                        <option key={status} value={status}>
                          {STATUS_CONFIG[status]?.label || status}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleStatusUpdate()}
                    disabled={!nextStatus || savingStatus}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingStatus && <Loader2 className="h-4 w-4 animate-spin" />}
                    {savingStatus
                      ? "Saving..."
                      : selectedOrder.status === "pending" &&
                          nextStatus === "confirmed"
                        ? "Confirm order"
                        : "Save status"}
                  </button>
                </div>

                <label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {selectedOrder.status === "pending"
                    ? "Confirmation note (optional)"
                    : "Customer status / delivery update"}
                  <textarea
                    value={statusNote}
                    onChange={(event) => setStatusNote(event.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder={
                      selectedOrder.status === "pending"
                        ? "Example: Your order is confirmed and will now be prepared."
                        : "Write an update, e.g. parcel reached the hub or the rider is out for delivery."
                    }
                    className="mt-1 block w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                {["shipped", "in_transit", "out_for_delivery"].includes(
                  selectedOrder.status,
                ) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["shipped", "in_transit"].includes(selectedOrder.status) && (
                      <button
                        type="button"
                        onClick={() => {
                          const allowed =
                            NEXT_ORDER_STATUSES[selectedOrder.status] || [];
                          setNextStatus(
                            allowed.includes("in_transit")
                              ? "in_transit"
                              : selectedOrder.status,
                          );
                          setStatusNote("Your parcel has reached the delivery hub.");
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-orange-300"
                      >
                        Reached hub
                      </button>
                    )}
                    {["in_transit", "out_for_delivery"].includes(
                      selectedOrder.status,
                    ) && (
                      <button
                        type="button"
                        onClick={() => {
                          const allowed =
                            NEXT_ORDER_STATUSES[selectedOrder.status] || [];
                          setNextStatus(
                            allowed.includes("out_for_delivery")
                              ? "out_for_delivery"
                              : selectedOrder.status,
                          );
                          setStatusNote("The rider is out for delivery.");
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-orange-300"
                      >
                        Rider out for delivery
                      </button>
                    )}
                  </div>
                )}

                {["shipped", "in_transit", "out_for_delivery", "delivered"].includes(
                  selectedOrder.status,
                ) ? (
                  <details className="mt-4 rounded-xl border border-slate-200 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/70">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Carrier, tracking number and estimated delivery
                    </summary>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Delivery carrier
                        <input
                          value={carrier}
                          onChange={(event) => setCarrier(event.target.value)}
                          maxLength={100}
                          placeholder="Pathao, Sundarban, etc."
                          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </label>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Tracking number
                        <input
                          value={trackingNumber}
                          onChange={(event) => setTrackingNumber(event.target.value)}
                          maxLength={100}
                          placeholder="Enter tracking number"
                          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </label>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:col-span-2">
                        Tracking URL
                        <input
                          type="url"
                          value={trackingUrl}
                          onChange={(event) => setTrackingUrl(event.target.value)}
                          maxLength={500}
                          placeholder="https://..."
                          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </label>
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Estimated delivery date
                        <input
                          type="date"
                          value={estimatedDelivery}
                          onChange={(event) => setEstimatedDelivery(event.target.value)}
                          className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </label>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => void handleDeliveryUpdate()}
                          disabled={savingDelivery}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50 dark:border-orange-900/50 dark:bg-orange-500/10 dark:text-orange-300 dark:hover:bg-orange-500/20"
                        >
                          {savingDelivery && <Loader2 className="h-4 w-4 animate-spin" />}
                          {savingDelivery ? "Saving..." : "Save delivery details"}
                        </button>
                      </div>
                    </div>
                  </details>
                ) : (
                  selectedOrder.status !== "cancelled" &&
                  selectedOrder.status !== "refunded" && (
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      Carrier and tracking details become available once the order is shipped.
                    </p>
                  )
                )}

                {selectedOrder.statusHistory?.length ? (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Previous delivery updates ({selectedOrder.statusHistory.length})
                    </summary>
                    <ol className="mt-3 space-y-3">
                      {[...selectedOrder.statusHistory].reverse().map((entry, index) => (
                        <li
                          key={`${entry._id || entry.updatedAt}-${index}`}
                          className="border-l-2 border-orange-300 pl-3 dark:border-orange-700"
                        >
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {STATUS_CONFIG[entry.status]?.label || entry.status}
                          </p>
                          {entry.note && (
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                              {entry.note}
                            </p>
                          )}
                          <time className="mt-0.5 block text-[10px] text-slate-500 dark:text-slate-400">
                            {formatDate(entry.updatedAt)}
                          </time>
                        </li>
                      ))}
                    </ol>
                  </details>
                ) : null}
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoCard
                  icon={<Users className="h-4 w-4" />}
                  title="Customer"
                >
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

                <InfoCard
                  icon={<CreditCard className="h-4 w-4" />}
                  title="Payment"
                >
                  <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                    {selectedOrder.payment?.method?.replace(/_/g, " ") || "—"}
                  </p>
                  <div className="mt-1">
                    <PaymentBadge status={selectedOrder.payment?.status || ""} />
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
                            {formatCurrency(item.priceAtTime)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-900 dark:text-white">
                            {formatCurrency(item.quantity * item.priceAtTime)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <Line label="Subtotal" value={formatCurrency(selectedOrder.subtotal)} />
                <Line
                  label="Shipping"
                  value={
                    selectedOrder.shippingCost === 0
                      ? "Free"
                      : formatCurrency(selectedOrder.shippingCost)
                  }
                />
                <Line label="Tax" value={formatCurrency(selectedOrder.tax)} />
                {selectedOrder.discount > 0 && (
                  <Line
                    label="Discount"
                    value={`- ${formatCurrency(selectedOrder.discount)}`}
                    accent="text-emerald-600 dark:text-emerald-400"
                  />
                )}
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Total
                  </span>
                  <span className="flex items-center gap-1 text-lg font-bold text-orange-600 dark:text-orange-400">
                    <TrendingUp className="h-4 w-4" />
                    {formatCurrency(selectedOrder.total)}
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
                disabled={downloadingId === selectedOrder._id}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
              >
                {downloadingId === selectedOrder._id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download Invoice
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
            }`}
          style={{ animation: "toastIn 0.25s ease-out" }}
        >
          {toast.type === "success" ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {toast.message}
        </div>
      )}

      {/* keyframes (inline, no extra css file needed) */}
      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Small internal components                                          */
/* ------------------------------------------------------------------ */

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

export default AllOrder;