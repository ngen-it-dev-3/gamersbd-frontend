"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  Package,
  Search,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Calendar,
  CreditCard,
  Gift,
  AlertCircle,
  ChevronRight,
  PackageCheck,
  PackageOpen,
  PackageX,
  ArrowRight,
  Copy,
  Check,
  Headphones,
  FileText,
  Download,
  Printer,
  Share2,
  Star,
  Heart,
  RefreshCw,
  Shield,
  Award,
  TruckIcon,
  Eye,
} from "lucide-react";
import Link from "next/link";

const FALLBACK_ITEM_IMAGE = "/images/fallback/fallback-product.jpeg";

const sampleOrder = {
  orderNumber: "GC-2026-12345",
  orderDate: "March 15, 2026",
  estimatedDelivery: "March 20, 2026",
  status: "shipped",
  paymentMethod: "Credit Card (VISA ending in 4242)",
  totalAmount: 299.97,
  shippingAddress: {
    name: "John Doe",
    street: "123 Gaming Avenue",
    city: "San Francisco",
    state: "CA",
    zipCode: "94103",
    country: "United States",
  },
  items: [
    {
      id: 1,
      name: "Cyberpunk 2077",
      image:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=200&auto=format&fit=crop",
      quantity: 1,
      price: 59.99,
      category: "Game",
    },
    {
      id: 2,
      name: "PlayStation 5 Controller",
      image:
        "https://images.unsplash.com/photo-1600083469459-8e4c5e1b1f5a?w=200&auto=format&fit=crop",
      quantity: 2,
      price: 69.99,
      category: "Accessory",
    },
    {
      id: 3,
      name: "Gaming Headset",
      image:
        "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=200&auto=format&fit=crop",
      quantity: 1,
      price: 99.99,
      category: "Accessory",
    },
  ],
  timeline: [
    {
      status: "Order Placed",
      date: "Mar 15, 2026",
      time: "10:30 AM",
      description: "Your order has been placed successfully",
      completed: true,
      icon: Package,
    },
    {
      status: "Order Confirmed",
      date: "Mar 15, 2026",
      time: "11:45 AM",
      description: "Your order has been confirmed and is being processed",
      completed: true,
      icon: CheckCircle,
    },
    {
      status: "Processing",
      date: "Mar 16, 2026",
      time: "09:20 AM",
      description: "Your items are being packed",
      completed: true,
      icon: PackageOpen,
    },
    {
      status: "Shipped",
      date: "Mar 17, 2026",
      time: "02:15 PM",
      description: "Your order has been shipped via FastExpress",
      completed: true,
      icon: Truck,
    },
    {
      status: "Out for Delivery",
      date: "Mar 19, 2026",
      time: "08:30 AM",
      description: "Your package is out for delivery",
      completed: false,
      icon: PackageCheck,
    },
    {
      status: "Delivered",
      date: "Mar 20, 2026",
      time: "Expected",
      description: "Your package will be delivered today",
      completed: false,
      icon: CheckCircle,
    },
  ],
  trackingNumber: "1Z999AA10123456784",
  carrier: "FastExpress",
  carrierUrl: "#",
};

interface OrderTimelineHistoryEntry {
  status?: unknown;
  note?: unknown;
  updatedAt?: unknown;
}

interface OrderTimelineSource {
  statusHistory?: unknown;
  orderStatus?: unknown;
  status?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const isTimelineHistoryEntry = (
  value: unknown,
): value is OrderTimelineHistoryEntry =>
  typeof value === "object" && value !== null;

const toTimelineDate = (value: unknown): Date | null => {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value : null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const timestamp = new Date(value);
  return Number.isFinite(timestamp.getTime()) ? timestamp : null;
};

const createOrderTimeline = (
  order: OrderTimelineSource,
): typeof sampleOrder.timeline => {
  const history: OrderTimelineHistoryEntry[] = Array.isArray(order.statusHistory)
    ? order.statusHistory.filter(isTimelineHistoryEntry)
    : [];
  history.sort(
    (left, right) =>
      (toTimelineDate(left.updatedAt)?.getTime() ?? 0) -
      (toTimelineDate(right.updatedAt)?.getTime() ?? 0),
  );
  const formatTimestamp = (value: unknown) => {
    const timestamp = toTimelineDate(value);
    if (!timestamp || !Number.isFinite(timestamp.getTime())) {
      return { date: "Date unavailable", time: "—" };
    }
    return {
      date: timestamp.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: timestamp.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
  };
  const statusLabel = (status: string) =>
    status.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const statusIcon = (status: string) => {
    if (status.includes("cancel")) return PackageX;
    if (status.includes("deliver")) return CheckCircle;
    if (status.includes("ship") || status.includes("transit")) return Truck;
    if (status.includes("process") || status.includes("pack")) return PackageOpen;
    if (status.includes("confirm")) return CheckCircle;
    return status.includes("pending") ? Clock : Package;
  };

  if (history.length > 0) {
    return history.map((entry) => {
      const status = String(entry.status || "updated").toLowerCase();
      const timestamp = formatTimestamp(entry.updatedAt);
      return {
        status: statusLabel(status),
        date: timestamp.date,
        time: timestamp.time,
        description:
          typeof entry.note === "string" && entry.note.trim()
            ? entry.note
            : `Order status updated to ${statusLabel(status)}.`,
        completed: true,
        icon: statusIcon(status),
      };
    }) as typeof sampleOrder.timeline;
  }

  const created = formatTimestamp(order.createdAt);
  const currentStatus = String(order.orderStatus || order.status || "pending")
    .toLowerCase()
    .replace(/[-_]/g, " ");
  const placed = {
    status: "Order Placed",
    date: created.date,
    time: created.time,
    description: "The order was placed.",
    completed: true,
    icon: Package,
  };
  if (currentStatus === "pending" || currentStatus === "order placed") {
    return [placed];
  }

  const latest = formatTimestamp(order.updatedAt || order.createdAt);
  return [
    placed,
    {
      status: statusLabel(currentStatus),
      date: latest.date,
      time: latest.time,
      description: `Current order status: ${statusLabel(currentStatus)}.`,
      completed: true,
      icon: statusIcon(currentStatus),
    },
  ];
};

function useResolvedDarkMode(): boolean {
  const { resolvedTheme, theme } = useTheme();
  const [domDark, setDomDark] = useState(false);

  useEffect(() => {
    const readDomTheme = () => {
      if (typeof document === "undefined") return false;
      const root = document.documentElement;
      return (
        root.getAttribute("data-theme") === "dark" ||
        root.classList.contains("dark")
      );
    };

    setDomDark(readDomTheme());

    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setDomDark(readDomTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme, theme]);

  return (
    resolvedTheme === "dark" ||
    theme === "dark" ||
    (resolvedTheme !== "light" && domDark)
  );
}

const OrderStatus = ({
  status,
  isDark,
}: {
  status: string;
  isDark: boolean;
}) => {
  const statusConfig = {
    pending: {
      text: "Pending",
      colorClass: "text-amber-500 dark:text-amber-400",
      icon: Clock,
    },
    confirmed: {
      text: "Confirmed",
      colorClass: "text-blue-600 dark:text-blue-400",
      icon: CheckCircle,
    },
    processing: {
      text: "Processing",
      colorClass: "text-purple-600 dark:text-purple-400",
      icon: PackageOpen,
    },
    shipped: {
      text: "Shipped",
      colorClass: "text-indigo-600 dark:text-indigo-400",
      icon: Truck,
    },
    delivered: {
      text: "Delivered",
      colorClass: "text-emerald-600 dark:text-emerald-400",
      icon: CheckCircle,
    },
    cancelled: {
      text: "Cancelled",
      colorClass: "text-rose-600 dark:text-rose-400",
      icon: PackageX,
    },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20">
        <TruckIcon className="h-6 w-6 text-indigo-600 dark:text-white" />
      </div>
      <div>
        <p
          className="text-sm"
          style={{ color: isDark ? "#94a3b8" : "#475569" }}
        >
          Current Status
        </p>
        <p className={`text-2xl font-bold ${config.colorClass}`}>
          {config.text}
        </p>
      </div>
    </div>
  );
};

const Timeline = ({
  timeline,
  isDark,
}: {
  timeline: any[];
  isDark: boolean;
}) => {
  return (
    <div className="relative">
      {timeline.map((item, index) => {
        const Icon = item.icon;
        return (
          <div key={index} className="relative flex gap-4 pb-8 last:pb-0">
            {index < timeline.length - 1 && (
              <div
                className={`absolute left-5 top-8 h-full w-0.5 ${item.completed
                    ? "bg-emerald-500/40"
                    : "bg-slate-200 dark:bg-gray-700"
                  }`}
              />
            )}

            <div
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${item.completed
                  ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
                  : "bg-slate-100 text-slate-500 dark:bg-gray-800 dark:text-gray-400"
                }`}
            >
              <Icon className="h-5 w-5" />
            </div>

            <div className="flex-1 pb-4">
              <div className="mb-1 flex flex-wrap items-center gap-3">
                <h4
                  className="font-semibold"
                  style={{
                    color: item.completed
                      ? isDark
                        ? "#ffffff"
                        : "#0f172a"
                      : isDark
                        ? "#94a3b8"
                        : "#64748b",
                  }}
                >
                  {item.status}
                </h4>
                <span
                  className="text-sm"
                  style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                >
                  {item.date} at {item.time}
                </span>
                {item.completed && (
                  <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                    Completed
                  </span>
                )}
              </div>
              <p
                className="text-sm"
                style={{ color: isDark ? "#94a3b8" : "#475569" }}
              >
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OrderItem = ({ item, isDark }: { item: any; isDark: boolean }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(
    item.image || FALLBACK_ITEM_IMAGE,
  );
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setImgSrc(item.image || FALLBACK_ITEM_IMAGE);
    setFallbackFailed(false);
  }, [item.id, item.image]);

  const handleImgError = () => {
    if (imgSrc !== FALLBACK_ITEM_IMAGE && !fallbackFailed) {
      setImgSrc(FALLBACK_ITEM_IMAGE);
    } else {
      setFallbackFailed(true);
    }
  };

  return (
    <div
      className="group flex items-center gap-4 rounded-xl border-b border-slate-200 px-4 py-4 transition-colors last:border-0 hover:bg-slate-50 dark:border-gray-800 dark:hover:bg-white/5"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-[#1a1a1a]">
        {!fallbackFailed ? (
          <img
            src={imgSrc}
            alt={item.name}
            onError={handleImgError}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-800 p-2 text-center text-xs font-bold text-white">
            {item.name}
          </div>
        )}
        {isHovered && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Eye className="h-5 w-5 text-white" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4
              className="font-medium transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              {item.name}
            </h4>
            <p
              className="text-sm"
              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
            >
              {item.category}
            </p>
          </div>
          <div className="text-right">
            <p
              className="font-bold"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              ${item.price}
            </p>
            <p
              className="text-sm"
              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
            >
              Qty: {item.quantity}
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          className="rounded-lg p-2 transition-colors hover:bg-purple-600/15"
          title="Write Review"
        >
          <Star className="h-4 w-4 text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400" />
        </button>
        <button
          type="button"
          className="rounded-lg p-2 transition-colors hover:bg-rose-500/15"
          title="Add to Wishlist"
        >
          <Heart className="h-4 w-4 text-slate-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400" />
        </button>
        <button
          type="button"
          className="rounded-lg p-2 transition-colors hover:bg-blue-500/15"
          title="Buy Again"
        >
          <RefreshCw className="h-4 w-4 text-slate-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400" />
        </button>
      </div>
    </div>
  );
};

const TrackOrderForm = ({
  onTrack,
  isDark,
}: {
  onTrack: (orderNumber: string) => void | Promise<void>;
  isDark: boolean;
}) => {
  const [orderNumber, setOrderNumber] = useState("");
  const [errors, setErrors] = useState({ orderNumber: "" });

  const validate = () => {
    const newErrors = { orderNumber: "" };
    let isValid = true;

    if (!orderNumber.trim()) {
      newErrors.orderNumber = "Order number is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const trackingResult = onTrack(orderNumber);
      if (trackingResult instanceof Promise) {
        void trackingResult.catch((error: unknown) => {
          setErrors({
            orderNumber:
              error instanceof Error ? error.message : "Order not found",
          });
        });
      }
    }
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262e" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#16181e" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={cardStyle}
      className="rounded-2xl border p-8 shadow-sm transition-colors duration-300"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 p-3">
          <Package className="h-6 w-6 text-white" />
        </div>
        <h2
          className="text-2xl font-bold"
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
        >
          Track Your Order
        </h2>
      </div>

      <div className="space-y-4">
        <div>
          <label
            className="mb-2 block text-sm font-medium"
            style={{ color: isDark ? "#cbd5e1" : "#334155" }}
          >
            Order Number <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="e.g., GC-2026-12345"
            style={inputStyle}
            className={`w-full rounded-xl border px-4 py-3 outline-none transition-colors focus:border-purple-500 focus:ring-1 focus:ring-purple-500 ${errors.orderNumber
                ? "border-rose-500"
                : "border-slate-300 dark:border-gray-700"
              }`}
          />
          {errors.orderNumber && (
            <p className="mt-1 flex items-center gap-1 text-sm text-rose-500">
              <AlertCircle className="h-4 w-4" />
              {errors.orderNumber}
            </p>
          )}
        </div>


        <button
          type="submit"
          className="group flex w-full transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-4 font-medium text-white transition-all duration-300 hover:scale-[1.01] hover:from-purple-700 hover:to-indigo-700"
        >
          <Search className="h-5 w-5 transition-transform group-hover:rotate-12" />
          Track Order
        </button>

        <p
          className="text-center text-sm"
          style={{ color: isDark ? "#94a3b8" : "#64748b" }}
        >
          You can also track your order without an account using the order
          number.
        </p>
      </div>
    </form>
  );
};

const OrderDetails = ({
  order,
  onBack,
  isDark,
}: {
  order: typeof sampleOrder;
  onBack: () => void;
  isDark: boolean;
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("timeline");

  const copyToClipboard = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262e" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const subtleBoxStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#16181e" : "#f8fafc",
    borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
        >
          <ChevronRight className="h-5 w-5 rotate-180" />
          Track Another Order
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg p-2 transition-colors hover:bg-purple-600/15"
            title="Print"
          >
            <Printer className="h-5 w-5 text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400" />
          </button>
          <button
            type="button"
            className="rounded-lg p-2 transition-colors hover:bg-purple-600/15"
            title="Download"
          >
            <Download className="h-5 w-5 text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400" />
          </button>
          <button
            type="button"
            className="rounded-lg p-2 transition-colors hover:bg-purple-600/15"
            title="Share"
          >
            <Share2 className="h-5 w-5 text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/10 via-indigo-600/10 to-purple-600/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <OrderStatus status={order.status} isDark={isDark} />
          <div className="text-right">
            <p
              className="text-sm"
              style={{ color: isDark ? "#94a3b8" : "#475569" }}
            >
              Order Total
            </p>
            <p
              className="text-3xl font-bold"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              ${order.totalAmount}
            </p>
          </div>
        </div>
      </div>

      <div
        className="flex gap-2 border-b pb-4"
        style={{
          borderColor: isDark
            ? "rgba(255,255,255,0.10)"
            : "rgba(15,23,42,0.10)",
        }}
      >
        {["timeline", "items", "details"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 font-medium capitalize transition-all ${activeTab === tab
                ? "bg-purple-600 text-white"
                : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {activeTab === "timeline" && (
          <div
            style={cardStyle}
            className="rounded-2xl border p-6 shadow-sm transition-colors duration-300"
          >
            <h3
              className="mb-6 text-lg font-semibold"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              Order Timeline
            </h3>
            <Timeline timeline={order.timeline} isDark={isDark} />
          </div>
        )}

        {activeTab === "items" && (
          <div
            style={cardStyle}
            className="rounded-2xl border p-6 shadow-sm transition-colors duration-300"
          >
            <div className="mb-6 flex items-center justify-between">
              <h3
                className="text-lg font-semibold"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Order Items
              </h3>
              <p
                className="text-sm"
                style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              >
                {order.items.length} items
              </p>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-gray-800">
              {order.items.map((item) => (
                <OrderItem key={item.id} item={item} isDark={isDark} />
              ))}
            </div>
          </div>
        )}

        {activeTab === "details" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div
              style={cardStyle}
              className="rounded-2xl border p-6 shadow-sm transition-colors duration-300"
            >
              <h3
                className="mb-4 text-lg font-semibold"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Order Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                    >
                      Order Number
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.orderNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                    >
                      Order Date
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.orderDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                    >
                      Payment Method
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.paymentMethod}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Gift className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                    >
                      Estimated Delivery
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.estimatedDelivery}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={cardStyle}
              className="rounded-2xl border p-6 shadow-sm transition-colors duration-300"
            >
              <h3
                className="mb-4 text-lg font-semibold"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Shipping Address
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.shippingAddress.name}
                    </p>
                    <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
                      {order.shippingAddress.street}
                    </p>
                    <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state}{" "}
                      {order.shippingAddress.zipCode}
                    </p>
                    <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
                      {order.shippingAddress.country}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={cardStyle}
              className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 md:col-span-2"
            >
              <h3
                className="mb-4 text-lg font-semibold"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Tracking Information
              </h3>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Truck className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p
                      className="text-sm"
                      style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                    >
                      Carrier
                    </p>
                    <p
                      className="font-medium"
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    >
                      {order.carrier}
                    </p>
                  </div>
                </div>
                <div className="flex-1">
                  <p
                    className="mb-1 text-sm"
                    style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                  >
                    Tracking Number
                  </p>
                  <div className="flex items-center gap-2">
                    <code
                      style={subtleBoxStyle}
                      className="rounded-lg border px-3 py-2 font-mono text-purple-600 dark:text-purple-400"
                    >
                      {order.trackingNumber}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(order.trackingNumber)}
                      className="relative rounded-lg p-2 transition-colors hover:bg-purple-600/15"
                      title="Copy tracking number"
                    >
                      {copied ? (
                        <Check className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <Copy className="h-5 w-5 text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400" />
                      )}
                    </button>
                  </div>
                </div>
                <Link
                  href={order.carrierUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-white transition-colors hover:bg-purple-700"
                >
                  Track on Carrier Site
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        style={cardStyle}
        className="rounded-2xl border p-6 shadow-sm transition-colors duration-300"
      >
        <h3
          className="mb-4 text-lg font-semibold"
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
        >
          Need Help With Your Order?
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/contact"
            style={subtleBoxStyle}
            className="group flex items-center gap-3 rounded-xl border p-4 transition-all hover:border-purple-500/50"
          >
            <Headphones className="h-6 w-6 text-purple-600 transition-transform group-hover:scale-110 dark:text-purple-400" />
            <div>
              <p
                className="font-medium"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Contact Support
              </p>
              <p
                className="text-sm"
                style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              >
                24/7 customer service
              </p>
            </div>
          </Link>
          <Link
            href="/info/returns"
            style={subtleBoxStyle}
            className="group flex items-center gap-3 rounded-xl border p-4 transition-all hover:border-purple-500/50"
          >
            <FileText className="h-6 w-6 text-purple-600 transition-transform group-hover:scale-110 dark:text-purple-400" />
            <div>
              <p
                className="font-medium"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Return Policy
              </p>
              <p
                className="text-sm"
                style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              >
                7-day return policy
              </p>
            </div>
          </Link>
          <Link
            href="/about"
            style={subtleBoxStyle}
            className="group flex items-center gap-3 rounded-xl border p-4 transition-all hover:border-purple-500/50"
          >
            <Shield className="h-6 w-6 text-purple-600 transition-transform group-hover:scale-110 dark:text-purple-400" />
            <div>
              <p
                className="font-medium"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Warranty Info
              </p>
              <p
                className="text-sm"
                style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              >
                1-year warranty
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

const TrackOrder = () => {
  const isDark = useResolvedDarkMode();
  const [orderData, setOrderData] = useState<typeof sampleOrder | null>(null);
  const [recentOrders] = useState([
    { number: "GC-2026-12345", date: "Mar 15, 2026", total: "$299.97" },
    { number: "GC-2026-12340", date: "Mar 10, 2026", total: "$159.98" },
    { number: "GC-2026-12338", date: "Mar 5, 2026", total: "$89.99" },
  ]);

  const handleTrack = useCallback(async (orderNumber: string) => {
    const response = await fetch(
      `${API_ROOT_URL}/orders/track?orderNumber=${encodeURIComponent(orderNumber)}`,
      { cache: "no-store" },
    );
    const data = await response.json();
    if (!response.ok || !data.order) {
      throw new Error(data.message || "Order not found");
    }
    const order = data.order;
    const shipping = order.shippingAddress || {};
    setOrderData({
      orderNumber: order.orderNumber,
      orderDate: order.createdAt
        ? new Date(order.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        : "",
      estimatedDelivery: order.estimatedDelivery || "",
      status: order.orderStatus || order.status || "pending",
      paymentMethod: order.payment?.method || order.paymentMethod || "",
      totalAmount: Number(order.totalAmount || order.total || 0),
      shippingAddress: {
        name: shipping.fullName || shipping.name || "",
        street: shipping.addressLine1 || shipping.street || "",
        city: shipping.city || "",
        state: shipping.state || "",
        zipCode: shipping.postalCode || shipping.zipCode || "",
        country: shipping.country || "",
      },
      items: (order.items || []).map((item: any, index: number) => ({
        id: item._id || item.product?._id || index,
        name: item.product?.name || item.name || "Product",
        image:
          item.product?.mainImage ||
          item.product?.images?.[0] ||
          item.image ||
          FALLBACK_ITEM_IMAGE,
        quantity: Number(item.quantity || 1),
        price: Number(item.priceAtTime || item.price || 0),
        category: item.product?.category?.name || item.category || "",
      })),
      timeline: createOrderTimeline(order),
      carrier: order.trackingCarrier || order.carrier || "",
      trackingNumber: order.trackingNumber || "",
      carrierUrl: order.trackingUrl || order.carrierUrl || "",
    } as typeof sampleOrder);
  }, []);

  const pageStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#121318" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262e" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const recentRowStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#16181e" : "#f8fafc",
    borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)",
  };

  return (
    <div
      style={pageStyle}
      className="min-h-screen transition-colors duration-300"
    >
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {!orderData ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-3 mx-auto">
              <TrackOrderForm onTrack={handleTrack} isDark={isDark} />
            </div>
          </div>
        ) : (
          <OrderDetails
            order={orderData}
            onBack={() => setOrderData(null)}
            isDark={isDark}
          />
        )}
      </div>
    </div>
  );
};

export default TrackOrder;