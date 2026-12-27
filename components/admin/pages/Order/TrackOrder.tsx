"use client";
import React, { useMemo, useRef, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  Search,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Loader2,
  CreditCard,
  User,
  Phone,
  MapPin,
  ShoppingBag,
  ChevronRight,
  Mail,
  CalendarDays,
  Copy,
  Check,
  ArrowRight,
  ShieldCheck,
  Headphones,
  PackageCheck,
  PackageX,
  Boxes,
} from "lucide-react";
import Link from "next/link";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface OrderItem {
  product: { _id: string; name: string; price: number; images?: string[] };
  quantity: number;
  platform: string;
  priceAtTime: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  user: { _id: string; name: string; email: string; phone: string };
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  status: string;
  payment: { method: string; status: string; transactionId?: string };
  shippingAddress: {
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  trackingNumber?: string;
  carrier?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  statusHistory?: Array<{ status: string; note: string; updatedAt: string }>;
  createdAt: string;
  deliveredAt?: string;
}

/* ---------------------------------------------------------------- */
/* Constants                                                         */
/* ---------------------------------------------------------------- */

const STEPS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
] as const;

const STEP_LABELS = [
  "Order Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

const STATUS_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    tone: string;
    bg: string;
    label: string;
  }
> = {
  pending: {
    icon: Clock,
    tone: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-500/10 ring-amber-600/20 dark:ring-amber-400/30",
    label: "Order Pending",
  },
  confirmed: {
    icon: CheckCircle,
    tone: "text-orange-700 dark:text-orange-300",
    bg: "bg-orange-50 dark:bg-orange-500/10 ring-orange-600/20 dark:ring-orange-400/30",
    label: "Order Confirmed",
  },
  processing: {
    icon: Boxes,
    tone: "text-violet-700 dark:text-violet-300",
    bg: "bg-violet-50 dark:bg-violet-500/10 ring-violet-600/20 dark:ring-violet-400/30",
    label: "Processing",
  },
  shipped: {
    icon: Truck,
    tone: "text-indigo-700 dark:text-indigo-300",
    bg: "bg-indigo-50 dark:bg-indigo-500/10 ring-indigo-600/20 dark:ring-indigo-400/30",
    label: "Shipped",
  },
  in_transit: {
    icon: Truck,
    tone: "text-cyan-700 dark:text-cyan-300",
    bg: "bg-cyan-50 dark:bg-cyan-500/10 ring-cyan-600/20 dark:ring-cyan-400/30",
    label: "In Transit",
  },
  out_for_delivery: {
    icon: PackageCheck,
    tone: "text-orange-700 dark:text-orange-300",
    bg: "bg-orange-50 dark:bg-orange-500/10 ring-orange-600/20 dark:ring-orange-400/30",
    label: "Out for Delivery",
  },
  delivered: {
    icon: CheckCircle,
    tone: "text-emerald-700 dark:text-emerald-300",
    bg: "bg-emerald-50 dark:bg-emerald-500/10 ring-emerald-600/20 dark:ring-emerald-400/30",
    label: "Delivered",
  },
  cancelled: {
    icon: XCircle,
    tone: "text-rose-700 dark:text-rose-300",
    bg: "bg-rose-50 dark:bg-rose-500/10 ring-rose-600/20 dark:ring-rose-400/30",
    label: "Cancelled",
  },
  refunded: {
    icon: AlertCircle,
    tone: "text-slate-700 dark:text-slate-300",
    bg: "bg-slate-100 dark:bg-slate-500/10 ring-slate-600/20 dark:ring-slate-400/30",
    label: "Refunded",
  },
  on_hold: {
    icon: Clock,
    tone: "text-yellow-700 dark:text-yellow-300",
    bg: "bg-yellow-50 dark:bg-yellow-500/10 ring-yellow-600/20 dark:ring-yellow-400/30",
    label: "On Hold",
  },
};

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmt = (n: number) =>
  `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const fmtDateShort = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

/* ---------------------------------------------------------------- */
/* Sub-components                                                    */
/* ---------------------------------------------------------------- */

const CopyButton: React.FC<{ value: string }> = ({ value }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      aria-label="Copy"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3" /> Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" /> Copy
        </>
      )}
    </button>
  );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = STATUS_META[status] ?? STATUS_META.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${cfg.bg} ${cfg.tone}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {cfg.label}
    </span>
  );
};

const ProgressTracker: React.FC<{ status: string }> = ({ status }) => {
  const currentIdx = STEPS.indexOf(status as any);
  const isTerminal = ["cancelled", "refunded"].includes(status);
  const pct = currentIdx >= 0 ? ((currentIdx + 1) / STEPS.length) * 100 : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <Truck className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          Delivery Progress
        </h3>
        {isTerminal && <StatusBadge status={status} />}
      </div>

      {/* Desktop progress */}
      <div className="relative hidden sm:block">
        <div className="absolute left-4 right-4 top-[18px] h-0.5 bg-slate-200 dark:bg-slate-700" />
        <div
          className={`absolute left-4 top-[18px] h-0.5 transition-all duration-700 ${isTerminal ? "bg-rose-500" : "bg-emerald-500"
            }`}
          style={{
            width: `calc(${pct}% - ${pct === 0 ? 0 : pct === 100 ? 0 : 1}px)`,
          }}
        />
        <div className="relative grid grid-cols-7 gap-2">
          {STEPS.map((step, idx) => {
            const done = idx <= currentIdx && !isTerminal;
            const active = idx === currentIdx && !isTerminal;
            return (
              <div key={step} className="flex flex-col items-center text-center">
                <div
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${done
                      ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                      : active
                        ? "border-orange-500 bg-white text-orange-600 ring-4 ring-orange-500/15 dark:bg-slate-900"
                        : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900"
                    }`}
                >
                  {done ? (
                    <Check className="h-4 w-4" strokeWidth={3} />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-current" />
                  )}
                </div>
                <p
                  className={`mt-2 text-[11px] font-medium leading-tight ${done
                      ? "text-emerald-700 dark:text-emerald-400"
                      : active
                        ? "text-orange-700 dark:text-orange-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                >
                  {STEP_LABELS[idx]}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile progress */}
      <ol className="space-y-3 sm:hidden">
        {STEPS.map((step, idx) => {
          const done = idx <= currentIdx && !isTerminal;
          const active = idx === currentIdx && !isTerminal;
          return (
            <li key={step} className="flex items-center gap-3">
              <div
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border-2 ${done
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : active
                      ? "border-orange-500 bg-white text-orange-600 dark:bg-slate-900"
                      : "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900"
                  }`}
              >
                {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              </div>
              <span
                className={`text-sm ${done
                    ? "font-medium text-emerald-700 dark:text-emerald-400"
                    : active
                      ? "font-medium text-orange-700 dark:text-orange-400"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
              >
                {STEP_LABELS[idx]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const TrackOrder: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const trackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!orderNumber.trim()) return setError("Please enter an order number.");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!/^\S+@\S+\.\S+$/.test(email))
      return setError("Please enter a valid email address.");

    setLoading(true);
    setOrder(null);
    setSearched(true);

    try {
      const params = new URLSearchParams({
        orderNumber: orderNumber.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
      });
      const res = await fetch(`${API_ROOT_URL}/orders/track?${params}`);
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setOrder(data.order);
        setTimeout(
          () =>
            resultsRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            }),
          100
        );
      } else {
        setError(
          data.message ||
          "Order not found. Please check your order number and email."
        );
      }
    } catch (err) {
      console.error(err);
      setError("Failed to track order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const estimatedDelivery = useMemo(() => {
    if (!order) return "";
    if (order.estimatedDelivery) return fmtDateShort(order.estimatedDelivery);
    if (order.status === "delivered" && order.deliveredAt)
      return `Delivered on ${fmtDateShort(order.deliveredAt)}`;
    const d = new Date(order.createdAt || Date.now());
    d.setDate(d.getDate() + 5);
    return fmtDateShort(d.toISOString());
  }, [order]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* -------------- Hero -------------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-orange-300/30 blur-3xl dark:bg-orange-500/10" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-500/10" />

        <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-20 lg:px-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Secure order lookup — no account needed
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Track your order
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
            Enter your order number and the email used at checkout to get
            real-time delivery status.
          </p>
        </div>
      </section>

      {/* -------------- Form -------------- */}
      <section className="relative z-10 mx-auto -mt-10 max-w-2xl px-4 sm:px-6 lg:px-8">
        <form
          onSubmit={trackOrder}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="orderNumber"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Order Number
              </label>
              <div className="relative">
                <Package className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="orderNumber"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="ORD-241211-0001"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm font-medium text-slate-900 transition placeholder:font-normal placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Searching…
              </>
            ) : (
              <>
                <Search className="h-4 w-4" /> Track Order
              </>
            )}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <AlertCircle className="h-3.5 w-3.5" />
            You'll find your order number in the confirmation email.
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
              {error}
            </div>
          )}
        </form>
      </section>

      {/* -------------- Results -------------- */}
      <section
        ref={resultsRef}
        className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8"
      >
        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-4">
              <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
          </div>
        )}

        {order && !loading && (
          <div className="space-y-6">
            {/* Order header */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6 text-white">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-orange-100">
                      Order Number
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <h2 className="font-mono text-2xl font-bold">
                        {order.orderNumber}
                      </h2>
                      <button
                        onClick={() =>
                          navigator.clipboard?.writeText(order.orderNumber)
                        }
                        className="rounded-md bg-white/15 p-1.5 transition hover:bg-white/25"
                        aria-label="Copy order number"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-orange-100">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Placed {fmtDate(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              </div>

              {/* Estimated delivery */}
              <div className="flex flex-col gap-4 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <CalendarDays className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {order.status === "delivered"
                        ? "Delivered"
                        : "Estimated Delivery"}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {estimatedDelivery}
                    </p>
                  </div>
                </div>
                {order.trackingNumber && (
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                    <Truck className="h-3.5 w-3.5 text-slate-500 dark:text-slate-300" />
                    <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                      {order.trackingNumber}
                    </span>
                    <CopyButton value={order.trackingNumber} />
                  </div>
                )}
              </div>
            </div>

            {/* Progress */}
            <ProgressTracker status={order.status} />

            {/* Info grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <InfoCard icon={<MapPin className="h-4 w-4" />} title="Shipping Address">
                <p className="font-medium text-slate-900 dark:text-white">
                  {order.shippingAddress?.fullName}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {order.shippingAddress?.addressLine1}
                </p>
                {order.shippingAddress?.addressLine2 && (
                  <p className="text-slate-600 dark:text-slate-300">
                    {order.shippingAddress.addressLine2}
                  </p>
                )}
                <p className="text-slate-600 dark:text-slate-300">
                  {order.shippingAddress?.city},{" "}
                  {order.shippingAddress?.state}{" "}
                  {order.shippingAddress?.postalCode}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {order.shippingAddress?.country}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Phone className="h-3.5 w-3.5" />
                  {order.shippingAddress?.phone}
                </p>
              </InfoCard>

              <InfoCard icon={<Truck className="h-4 w-4" />} title="Tracking">
                {order.trackingNumber ? (
                  <div className="space-y-2">
                    <Row label="Number" value={order.trackingNumber} mono />
                    <Row label="Carrier" value={order.carrier || "—"} />
                    {order.trackingUrl && (
                      <Link
                        href={order.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                      >
                        Track package <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="py-2 text-center">
                    <PackageX className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Tracking details will appear once shipped.
                    </p>
                  </div>
                )}
              </InfoCard>

              <InfoCard icon={<User className="h-4 w-4" />} title="Customer">
                <p className="font-medium text-slate-900 dark:text-white">
                  {order.user?.name}
                </p>
                <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Mail className="h-3.5 w-3.5" />
                  {order.user?.email}
                </p>
                <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Phone className="h-3.5 w-3.5" />
                  {order.user?.phone || "N/A"}
                </p>
              </InfoCard>

              <InfoCard icon={<CreditCard className="h-4 w-4" />} title="Payment">
                <Row
                  label="Method"
                  value={(order.payment?.method || "—").replace(/_/g, " ")}
                />
                <div className="flex items-center justify-between py-0.5 text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Status</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${order.payment?.status === "completed"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : order.payment?.status === "pending"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                      }`}
                  >
                    {order.payment?.status || "—"}
                  </span>
                </div>
                {order.payment?.transactionId && (
                  <Row
                    label="Transaction"
                    value={order.payment.transactionId}
                    mono
                    small
                  />
                )}
              </InfoCard>
            </div>

            {/* Items */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <ShoppingBag className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  Order Items
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {order.items.length}
                  </span>
                </h3>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {order.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center"
                  >
                    <div className="h-20 w-20 flex-none overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                      {item.product?.images?.[0] ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-7 w-7 text-slate-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white">
                        {item.product?.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {item.platform} · Qty {item.quantity}
                      </p>
                    </div>
                    <div className="text-right sm:min-w-[100px]">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {fmt(item.priceAtTime * item.quantity)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {fmt(item.priceAtTime)} each
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals */}
              <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="ml-auto max-w-xs space-y-1.5">
                  <Line label="Subtotal" value={fmt(order.subtotal)} />
                  <Line
                    label="Shipping"
                    value={
                      order.shippingCost === 0
                        ? "Free"
                        : fmt(order.shippingCost)
                    }
                  />
                  <Line label="Tax" value={fmt(order.tax)} />
                  {order.discount > 0 && (
                    <Line
                      label="Discount"
                      value={`- ${fmt(order.discount)}`}
                      accent="text-emerald-600 dark:text-emerald-400"
                    />
                  )}
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Total
                    </span>
                    <span className="text-xl font-bold text-orange-600 dark:text-orange-400">
                      {fmt(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                  <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  Order Timeline
                </h3>
                <ol className="relative space-y-4 border-l border-slate-200 pl-5 dark:border-slate-700">
                  {order.statusHistory.map((h, idx) => {
                    const meta = STATUS_META[h.status] ?? STATUS_META.pending;
                    const Icon = meta.icon;
                    return (
                      <li key={idx} className="relative">
                        <span
                          className={`absolute -left-[27px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white dark:ring-slate-900 ${meta.bg} ${meta.tone}`}
                        >
                          <Icon className="h-3 w-3" />
                        </span>
                        <p className="text-sm font-semibold capitalize text-slate-900 dark:text-white">
                          {h.status.replace(/_/g, " ")}
                        </p>
                        {h.note && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {h.note}
                          </p>
                        )}
                        <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                          {fmtDate(h.updatedAt)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {/* Help */}
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-orange-50 to-rose-50 p-6 text-center dark:border-slate-800 dark:from-slate-900 dark:to-slate-900">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm dark:bg-slate-800">
                <Headphones className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                Need help with your order?
              </h4>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Our support team is happy to help with anything related to your
                purchase.
              </p>
              <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50 dark:border-slate-700 dark:bg-slate-900 dark:text-orange-300 dark:hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4" /> Contact support
                </Link>
                <Link
                  href="/faq"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <AlertCircle className="h-4 w-4" /> View FAQ
                </Link>
              </div>
            </div>
          </div>
        )}

        {searched && !order && !loading && !error && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <PackageX className="h-8 w-8 text-slate-400 dark:text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Order not found
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">
              We couldn't find an order matching{" "}
              <span className="font-medium">{orderNumber}</span> and{" "}
              <span className="font-medium">{email}</span>. Please double-check
              and try again.
            </p>
          </div>
        )}
      </section>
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
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
        {icon}
      </span>
      {title}
    </h3>
    <div className="space-y-1 text-sm">{children}</div>
  </div>
);

const Row: React.FC<{
  label: string;
  value: string;
  mono?: boolean;
  small?: boolean;
}> = ({ label, value, mono, small }) => (
  <div className="flex items-start justify-between gap-3 py-0.5 text-sm">
    <span className="text-slate-500 dark:text-slate-400">{label}</span>
    <span
      className={`${mono ? "font-mono" : ""} ${small ? "text-xs" : ""
        } break-all text-right font-medium text-slate-900 dark:text-white`}
    >
      {value}
    </span>
  </div>
);

const Line: React.FC<{ label: string; value: string; accent?: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-slate-600 dark:text-slate-400">{label}</span>
    <span className={`font-medium ${accent ?? "text-slate-900 dark:text-white"}`}>
      {value}
    </span>
  </div>
);

export default TrackOrder;