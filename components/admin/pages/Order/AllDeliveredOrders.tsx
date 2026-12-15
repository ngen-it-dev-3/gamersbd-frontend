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
  Sparkles,
  Printer,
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

const BRAND_INFO = {
  name: "GamersBD",
  tagline: "LEVEL UP YOUR SETUP",
  email: "support@gamersbd.com",
  phone: "+880 1700-000000",
  address: "Dhaka, Bangladesh",
  website: "gamersbd.com",
};

/* ---------------------------------------------------------- */
/* Helpers                                                    */
/* ---------------------------------------------------------- */

const fmt = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const fmtShort = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const fmtInvoiceDate = (s?: string) => {
  const d = s ? new Date(s) : new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${mm} / ${dd} / ${yyyy}`;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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
    <div className="container mx-auto">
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
/* Modern Invoice Sheet (Second Image Layout)                 */
/* ---------------------------------------------------------- */

const ModernInvoiceSheet: React.FC<{ order: Order }> = ({ order }) => {
  const customerName =
    order.shippingAddress?.fullName || order.user?.name || "Customer";
  const addressLines = [
    order.shippingAddress?.addressLine1,
    [order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.postalCode]
      .filter(Boolean)
      .join(", "),
    order.shippingAddress?.country || BRAND_INFO.address,
    order.shippingAddress?.phone || order.user?.phone,
  ].filter(Boolean);

  const invoiceCode = `INV-${order.orderNumber || order._id.slice(-8).toUpperCase()}`;

  return (
    <div className="mx-auto w-full max-w-[780px] rounded-lg bg-white text-[#23272f] shadow-xl ring-1 ring-slate-200">
      {/* Top Brand + INVOICE Banner */}
      <div className="px-7 pt-8 sm:px-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#23272f] font-black text-[#23272f]">
              {BRAND_INFO.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-xl font-extrabold tracking-tight text-[#23272f]">
                {BRAND_INFO.name}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                {BRAND_INFO.tagline}
              </div>
            </div>
          </div>

          <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700">
            {order.status || "Delivered"}
          </span>
        </div>
      </div>

      {/* Amber Accent Bar with INVOICE Title */}
      <div className="relative flex items-center justify-end bg-[#facc15] px-7 py-2.5 sm:px-10">
        <div className="bg-white px-5 py-1">
          <span className="text-2xl font-black tracking-[0.14em] text-[#23272f] sm:text-3xl">
            INVOICE
          </span>
        </div>
      </div>

      {/* Invoice To + Invoice# / Date */}
      <div className="grid grid-cols-1 gap-6 px-7 py-7 sm:grid-cols-2 sm:px-10">
        <div>
          <p className="text-sm font-bold text-[#23272f]">Invoice to:</p>
          <p className="mt-1 text-base font-bold text-[#23272f]">
            {customerName}
          </p>
          <div className="mt-1 space-y-0.5 text-xs leading-relaxed text-slate-600">
            {addressLines.length > 0 ? (
              addressLines.map((line, i) => <p key={i}>{line}</p>)
            ) : (
              <p>{order.user?.email || BRAND_INFO.address}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center sm:items-end">
          <div className="w-full max-w-[240px] space-y-1.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="font-bold text-[#23272f]">Invoice#</span>
              <span className="font-mono font-medium text-slate-700">
                {invoiceCode}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-bold text-[#23272f]">Date</span>
              <span className="font-medium text-slate-700">
                {fmtInvoiceDate(order.deliveredAt || order.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="px-7 sm:px-10">
        <div className="overflow-x-auto border border-slate-200">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#2c313a] text-xs font-semibold tracking-wide text-white">
                <th className="w-14 px-4 py-3">SL.</th>
                <th className="px-4 py-3">Item Description</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="w-20 px-4 py-3 text-center">Qty.</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {order.items.map((item, idx) => {
                const unitPrice = item.priceAtTime ?? item.product?.price ?? 0;
                const lineTotal = unitPrice * item.quantity;
                return (
                  <tr
                    key={idx}
                    className={
                      idx % 2 === 1 ? "bg-[#f3f4f6]" : "bg-white"
                    }
                  >
                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-[#23272f]">
                        {item.product?.name || "Item"}
                      </div>
                      {item.platform && (
                        <div className="text-[11px] text-slate-500">
                          {item.platform}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                      {fmt(unitPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-center font-medium text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#23272f]">
                      {fmt(lineTotal)}
                    </td>
                  </tr>
                );
              })}
              {order.items.length < 3 && (
                <tr className="bg-white">
                  <td colSpan={5} className="h-12" />
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Notes + Totals Summary */}
      <div className="grid grid-cols-1 gap-8 px-7 py-7 sm:grid-cols-12 sm:px-10">
        <div className="space-y-4 sm:col-span-7">
          <p className="text-sm font-bold text-[#23272f]">
            Thank you for your business
          </p>

          <div>
            <h4 className="text-xs font-bold text-[#23272f]">
              Terms &amp; Conditions
            </h4>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Goods once delivered are subject to our store return &amp;
              warranty policy. Keep this invoice for support and order inquiries.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#23272f]">Payment Info:</h4>
            <div className="mt-1 space-y-0.5 text-[11px] text-slate-600">
              <div>
                <span className="font-medium text-slate-700">Method: </span>
                <span className="capitalize">
                  {order.payment?.method?.replace(/_/g, " ") || "—"}
                </span>
              </div>
              <div>
                <span className="font-medium text-slate-700">Status: </span>
                <span className="capitalize">
                  {order.payment?.status || "pending"}
                </span>
              </div>
              {order.payment?.transactionId && (
                <div className="break-all font-mono text-[10px] text-slate-500">
                  Txn ID: {order.payment.transactionId}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between sm:col-span-5">
          <div className="space-y-2 text-xs sm:text-sm">
            <div className="flex items-center justify-between px-2">
              <span className="font-semibold text-slate-700">Sub Total:</span>
              <span className="font-medium text-[#23272f]">
                {fmt(order.subtotal)}
              </span>
            </div>

            {order.shippingCost > 0 && (
              <div className="flex items-center justify-between px-2">
                <span className="font-semibold text-slate-700">Shipping:</span>
                <span className="font-medium text-[#23272f]">
                  {fmt(order.shippingCost)}
                </span>
              </div>
            )}

            {order.discount > 0 && (
              <div className="flex items-center justify-between px-2">
                <span className="font-semibold text-emerald-700">
                  Discount:
                </span>
                <span className="font-medium text-emerald-700">
                  - {fmt(order.discount)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between px-2">
              <span className="font-semibold text-slate-700">Tax:</span>
              <span className="font-medium text-[#23272f]">
                {fmt(order.tax || 0)}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between bg-[#facc15] px-4 py-2.5 text-sm font-extrabold text-[#23272f] sm:text-base">
            <span>Total:</span>
            <span>{fmt(order.total)}</span>
          </div>

          <div className="mt-10 pt-2 text-center">
            <div className="mx-auto w-44 border-t border-slate-400 pt-1 text-[11px] font-semibold text-slate-700">
              Authorised Sign
            </div>
          </div>
        </div>
      </div>

      {/* Footer Contact Strip */}
      <div className="border-t-2 border-[#facc15] px-7 py-4 text-center text-[11px] font-medium text-slate-600 sm:px-10">
        {BRAND_INFO.phone} &nbsp;|&nbsp; {BRAND_INFO.address} &nbsp;|&nbsp;{" "}
        {BRAND_INFO.website}
      </div>
    </div>
  );
};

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
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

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
  const printInvoiceDocument = useCallback((order: Order) => {
    const printWin = window.open("", "_blank", "width=860,height=1000");
    if (!printWin) {
      window.print();
      return;
    }

    const customerName = escapeHtml(
      order.shippingAddress?.fullName || order.user?.name || "Customer"
    );
    const addressHtml = [
      order.shippingAddress?.addressLine1,
      [
        order.shippingAddress?.city,
        order.shippingAddress?.state,
        order.shippingAddress?.postalCode,
      ]
        .filter(Boolean)
        .join(", "),
      order.shippingAddress?.country || BRAND_INFO.address,
      order.shippingAddress?.phone || order.user?.phone,
    ]
      .filter(Boolean)
      .map((line) => `<div>${escapeHtml(String(line))}</div>`)
      .join("");

    const rowsHtml = order.items
      .map((item, idx) => {
        const unitPrice = item.priceAtTime ?? item.product?.price ?? 0;
        const lineTotal = unitPrice * item.quantity;
        return `
          <tr class="${idx % 2 === 1 ? "alt" : ""}">
            <td>${idx + 1}</td>
            <td>
              <div class="item-name">${escapeHtml(item.product?.name || "Item")}</div>
              ${item.platform ? `<div class="item-sub">${escapeHtml(item.platform)}</div>` : ""}
            </td>
            <td class="num">${escapeHtml(fmt(unitPrice))}</td>
            <td class="center">${item.quantity}</td>
            <td class="num bold">${escapeHtml(fmt(lineTotal))}</td>
          </tr>
        `;
      })
      .join("");

    const invoiceCode = escapeHtml(
      `INV-${order.orderNumber || order._id.slice(-8).toUpperCase()}`
    );

    printWin.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${invoiceCode}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #23272f;
              background: #fff;
              padding: 24px;
            }
            .sheet { max-width: 780px; margin: 0 auto; }
            .top { display: flex; justify-content: space-between; align-items: center; padding: 0 28px 20px; }
            .brand { display: flex; align-items: center; gap: 12px; }
            .logo {
              width: 44px; height: 44px; border: 2px solid #23272f; border-radius: 12px;
              display: flex; align-items: center; justify-content: center; font-weight: 900;
            }
            .brand-name { font-size: 20px; font-weight: 800; }
            .tagline { font-size: 10px; letter-spacing: 0.2em; color: #64748b; text-transform: uppercase; }
            .status { background: #f1f5f9; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
            .banner { background: #facc15; padding: 8px 28px; display: flex; justify-content: flex-end; }
            .banner-box { background: #fff; padding: 2px 18px; }
            .banner-title { font-size: 26px; font-weight: 900; letter-spacing: 0.14em; }
            .meta { display: flex; justify-content: space-between; gap: 24px; padding: 24px 28px; }
            .meta-right { min-width: 220px; font-size: 13px; }
            .meta-row { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 6px; }
            .label { font-weight: 700; }
            .bill-title { font-weight: 700; font-size: 13px; }
            .bill-name { font-weight: 800; font-size: 15px; margin-top: 4px; }
            .bill-lines { font-size: 12px; color: #475569; margin-top: 4px; line-height: 1.5; }
            .table-wrap { padding: 0 28px; }
            table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; }
            th { background: #2c313a; color: #fff; font-size: 12px; text-align: left; padding: 10px 14px; }
            th.num, td.num { text-align: right; }
            th.center, td.center { text-align: center; }
            td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
            tr.alt { background: #f3f4f6; }
            .item-name { font-weight: 600; }
            .item-sub { font-size: 11px; color: #64748b; }
            .bold { font-weight: 700; }
            .bottom { display: flex; justify-content: space-between; gap: 32px; padding: 24px 28px; }
            .left { flex: 1; font-size: 12px; }
            .thanks { font-weight: 700; font-size: 13px; margin-bottom: 12px; }
            .sec-title { font-weight: 700; font-size: 12px; margin-top: 10px; }
            .muted { color: #64748b; font-size: 11px; line-height: 1.5; margin-top: 4px; }
            .right { width: 260px; font-size: 13px; }
            .sum-row { display: flex; justify-content: space-between; padding: 4px 6px; }
            .total-bar {
              background: #facc15; padding: 10px 14px; margin-top: 12px;
              display: flex; justify-content: space-between; font-weight: 900; font-size: 15px;
            }
            .sign { margin-top: 44px; text-align: center; }
            .sign-line { border-top: 1px solid #94a3b8; width: 170px; margin: 0 auto; padding-top: 4px; font-size: 11px; font-weight: 600; }
            .footer {
              margin-top: 16px; border-top: 2px solid #facc15; padding: 14px 28px;
              text-align: center; font-size: 11px; color: #475569;
            }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="top">
              <div class="brand">
                <div class="logo">${escapeHtml(BRAND_INFO.name.slice(0, 2).toUpperCase())}</div>
                <div>
                  <div class="brand-name">${escapeHtml(BRAND_INFO.name)}</div>
                  <div class="tagline">${escapeHtml(BRAND_INFO.tagline)}</div>
                </div>
              </div>
              <div class="status">${escapeHtml(order.status || "Delivered")}</div>
            </div>
            <div class="banner">
              <div class="banner-box"><span class="banner-title">INVOICE</span></div>
            </div>
            <div class="meta">
              <div>
                <div class="bill-title">Invoice to:</div>
                <div class="bill-name">${customerName}</div>
                <div class="bill-lines">${addressHtml || escapeHtml(order.user?.email || "")}</div>
              </div>
              <div class="meta-right">
                <div class="meta-row"><span class="label">Invoice#</span><span>${invoiceCode}</span></div>
                <div class="meta-row"><span class="label">Date</span><span>${escapeHtml(fmtInvoiceDate(order.deliveredAt || order.createdAt))}</span></div>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style="width:52px">SL.</th>
                    <th>Item Description</th>
                    <th class="num">Price</th>
                    <th class="center" style="width:70px">Qty.</th>
                    <th class="num">Total</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
            <div class="bottom">
              <div class="left">
                <div class="thanks">Thank you for your business</div>
                <div class="sec-title">Terms &amp; Conditions</div>
                <p class="muted">Goods once delivered are subject to our store return &amp; warranty policy.</p>
                <div class="sec-title">Payment Info:</div>
                <p class="muted">
                  Method: ${escapeHtml(order.payment?.method?.replace(/_/g, " ") || "—")}<br/>
                  Status: ${escapeHtml(order.payment?.status || "pending")}
                  ${order.payment?.transactionId ? `<br/>Txn ID: ${escapeHtml(order.payment.transactionId)}` : ""}
                </p>
              </div>
              <div class="right">
                <div class="sum-row"><span class="label">Sub Total:</span><span>${escapeHtml(fmt(order.subtotal))}</span></div>
                ${order.shippingCost > 0 ? `<div class="sum-row"><span class="label">Shipping:</span><span>${escapeHtml(fmt(order.shippingCost))}</span></div>` : ""}
                ${order.discount > 0 ? `<div class="sum-row"><span class="label">Discount:</span><span>- ${escapeHtml(fmt(order.discount))}</span></div>` : ""}
                <div class="sum-row"><span class="label">Tax:</span><span>${escapeHtml(fmt(order.tax || 0))}</span></div>
                <div class="total-bar"><span>Total:</span><span>${escapeHtml(fmt(order.total))}</span></div>
                <div class="sign"><div class="sign-line">Authorised Sign</div></div>
              </div>
            </div>
            <div class="footer">${escapeHtml(BRAND_INFO.phone)} &nbsp;|&nbsp; ${escapeHtml(BRAND_INFO.address)} &nbsp;|&nbsp; ${escapeHtml(BRAND_INFO.website)}</div>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  }, []);

  const downloadInvoice = async (order: Order) => {
    if (!adminToken) {
      setInvoiceOrder(order);
      return;
    }
    try {
      const res = await fetch(`${API_ROOT_URL}/orders/${order._id}/invoice`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        setInvoiceOrder(order);
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${order.orderNumber || order._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      setInvoiceOrder(order);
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
            {action === "sign-in"
              ? "Authentication Required"
              : "Unable to Load Orders"}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {error}
          </p>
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
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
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
            value={fmtShort(stats.totalRevenue)}
            icon={<DollarSign className="h-5 w-5 text-violet-600" />}
            accent="bg-violet-500 text-violet-600"
            hint="Paid orders only"
          />
          <StatCard
            label="Avg. Order Value"
            value={fmtShort(stats.avgOrderValue)}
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
                            {fmtShort(order.total)}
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
                              onClick={() => setInvoiceOrder(order)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                              title="Preview invoice"
                              aria-label="Preview invoice"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => void downloadInvoice(order)}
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
                  {start + 1}–
                  {Math.min(start + ITEMS_PER_PAGE, filteredOrders.length)}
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
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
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

      {/* -------------------- Order Drawer -------------------- */}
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

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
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

                <InfoCard
                  icon={<CreditCard className="h-4 w-4" />}
                  title="Payment"
                >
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
                            {fmtShort(item.priceAtTime)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-medium text-slate-900 dark:text-white">
                            {fmtShort(item.quantity * item.priceAtTime)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <Line
                  label="Subtotal"
                  value={fmtShort(selectedOrder.subtotal)}
                />
                <Line
                  label="Shipping"
                  value={
                    selectedOrder.shippingCost === 0
                      ? "Free"
                      : fmtShort(selectedOrder.shippingCost)
                  }
                />
                <Line label="Tax" value={fmtShort(selectedOrder.tax)} />
                {selectedOrder.discount > 0 && (
                  <Line
                    label="Discount"
                    value={`- ${fmtShort(selectedOrder.discount)}`}
                    accent="text-emerald-600 dark:text-emerald-400"
                  />
                )}
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Total
                  </span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {fmtShort(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                onClick={() => setInvoiceOrder(selectedOrder)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-md transition hover:from-amber-400 hover:to-yellow-400"
              >
                <Printer className="h-4 w-4" />
                View Invoice
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* -------------------- Modern Invoice Modal -------------------- */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-950">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Invoice Preview — {invoiceOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ready to print or save as PDF
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => printInvoiceDocument(invoiceOrder)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#facc15] px-4 py-2 text-xs font-extrabold text-[#23272f] shadow-sm transition hover:bg-amber-300"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setInvoiceOrder(null)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  aria-label="Close invoice modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              <ModernInvoiceSheet order={invoiceOrder} />
            </div>
          </div>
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