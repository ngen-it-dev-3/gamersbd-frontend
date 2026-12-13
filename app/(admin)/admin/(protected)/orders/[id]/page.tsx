"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  ArrowLeft,
  Loader2,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  MapPin,
  Mail,
  Phone,
  Download,
  AlertCircle,
  Receipt,
} from "lucide-react";
import { toast } from "react-hot-toast";

/* ---------------------------------------------------------------- */
/* Status Configs                                                    */
/* ---------------------------------------------------------------- */

const STATUS_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
  pending: {
    color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
    icon: Clock,
    label: "Pending",
  },
  confirmed: {
    color: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300",
    icon: CheckCircle,
    label: "Confirmed",
  },
  processing: {
    color: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300",
    icon: Package,
    label: "Processing",
  },
  shipped: {
    color: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300",
    icon: Truck,
    label: "Shipped",
  },
  in_transit: {
    color: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300",
    icon: Truck,
    label: "In Transit",
  },
  out_for_delivery: {
    color: "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-300",
    icon: Truck,
    label: "Out for Delivery",
  },
  delivered: {
    color: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
    icon: CheckCircle,
    label: "Delivered",
  },
  cancelled: {
    color: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300",
    icon: XCircle,
    label: "Cancelled",
  },
  refunded: {
    color: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300",
    icon: Receipt,
    label: "Refunded",
  },
  on_hold: {
    color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
    icon: Clock,
    label: "On Hold",
  },
};

const PAYMENT_CONFIG: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
  failed: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300",
  refunded: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  on_hold: "On Hold",
};

const NEXT_STATUSES: Record<string, string[]> = {
  pending: ["confirmed", "cancelled", "on_hold"],
  confirmed: ["processing", "cancelled", "on_hold", "refunded"],
  processing: ["shipped", "cancelled", "on_hold"],
  shipped: ["in_transit", "cancelled", "on_hold"],
  in_transit: ["out_for_delivery", "cancelled", "on_hold"],
  out_for_delivery: ["delivered", "cancelled", "on_hold"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
  on_hold: [
    "confirmed",
    "processing",
    "shipped",
    "in_transit",
    "out_for_delivery",
    "cancelled",
  ],
};

const fmtCurrency = (n: number) => `৳${(n || 0).toLocaleString("en-BD")}`;
const fmtDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const toDateInputValue = (value?: string | Date) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const fieldClassName =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-[#ffffff] px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-[#020617] dark:text-slate-100";

/* ---------------------------------------------------------------- */
/* Main Component                                                    */
/* ---------------------------------------------------------------- */

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [nextStatus, setNextStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrier, setCarrier] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [savingTracking, setSavingTracking] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token =
          sessionStorage.getItem("token") || localStorage.getItem("token");
        const res = await fetch(`${API_ROOT_URL}/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.success) {
          setOrder(data.order);
          setTrackingNumber(data.order.trackingNumber || "");
          setCarrier(data.order.carrier || "");
          setTrackingUrl(data.order.trackingUrl || "");
          setEstimatedDelivery(
            toDateInputValue(data.order.estimatedDelivery),
          );
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) fetchOrder();
  }, [orderId]);

  const handleDownloadInvoice = () => {
    if (!order) return;
    setDownloadingInvoice(true);
    try {
      const itemsHtml = (order.items || [])
        .map(
          (item: any) => `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${item.product?.name || "Unknown Product"}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${item.platform || "Standard"}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${fmtCurrency(item.priceAtTime)}</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${fmtCurrency((item.priceAtTime || 0) * (item.quantity || 1))}</td>
          </tr>`,
        )
        .join("");

      const invoiceHtml = `
        <!doctype html>
        <html>
          <head>
            <meta charset="utf-8" />
            <title>Invoice - ${order.orderNumber || orderId}</title>
            <style>
              body { font-family: Arial, sans-serif; color: #0f172a; padding: 32px; max-width: 800px; margin: 0 auto; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
              .title { font-size: 24px; font-weight: 700; margin: 0; }
              .muted { color: #64748b; font-size: 13px; }
              .grid { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
              th { background: #f8fafc; text-align: left; padding: 10px; border-bottom: 2px solid #cbd5e1; }
              .summary { margin-left: auto; width: 280px; font-size: 14px; }
              .summary-row { display: flex; justify-content: space-between; padding: 6px 0; }
              .total { font-weight: 700; font-size: 16px; border-top: 2px solid #0f172a; padding-top: 10px; margin-top: 6px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <h1 class="title">INVOICE</h1>
                <p class="muted">Order #${order.orderNumber || orderId}</p>
                <p class="muted">Date: ${order.createdAt ? fmtDate(order.createdAt) : "N/A"}</p>
              </div>
              <div style="text-align: right;">
                <strong>Status:</strong> ${(order.status || "pending").toUpperCase()}<br/>
                <span class="muted">Payment: ${(order.payment?.status || "pending").toUpperCase()}</span>
              </div>
            </div>

            <div class="grid">
              <div>
                <strong>Customer:</strong><br/>
                ${order.user?.name || "Guest"}<br/>
                <span class="muted">${order.user?.email || ""}</span><br/>
                <span class="muted">${order.user?.phone || ""}</span>
              </div>
              <div>
                <strong>Shipping Address:</strong><br/>
                ${order.shippingAddress?.fullName || order.user?.name || "N/A"}<br/>
                ${order.shippingAddress?.addressLine1 || ""}<br/>
                ${order.shippingAddress?.city || ""} ${order.shippingAddress?.postalCode || ""}<br/>
                ${order.shippingAddress?.phone || ""}
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Variant</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Unit Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-row"><span>Subtotal</span><span>${fmtCurrency(order.subtotal)}</span></div>
              <div class="summary-row"><span>Shipping</span><span>${order.shippingCost === 0 ? "Free" : fmtCurrency(order.shippingCost)}</span></div>
              <div class="summary-row"><span>Tax</span><span>${fmtCurrency(order.tax)}</span></div>
              ${order.discount > 0 ? `<div class="summary-row"><span>Discount</span><span>- ${fmtCurrency(order.discount)}</span></div>` : ""}
              <div class="summary-row total"><span>Total</span><span>${fmtCurrency(order.total)}</span></div>
            </div>
          </body>
        </html>
      `;

      const printWindow = window.open("", "_blank", "width=850,height=700");
      if (!printWindow) {
        window.print();
        return;
      }
      printWindow.document.open();
      printWindow.document.write(invoiceHtml);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
      toast.success("Invoice ready to print or save as PDF.");
    } catch (invoiceError) {
      console.error(invoiceError);
      toast.error("Could not generate invoice.");
    } finally {
      setDownloadingInvoice(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!nextStatus) return;
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    if (!token) {
      toast.error("Your admin session has expired. Please sign in again.");
      router.push("/admin/signin");
      return;
    }

    setSavingStatus(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: nextStatus,
          note: statusNote.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update order status");
      }

      setOrder((previous: typeof order) => ({
        ...previous,
        ...result.order,
        user: previous?.user ?? result.order.user,
      }));
      setNextStatus("");
      setStatusNote("");
      toast.success("Order status and customer timeline updated.");
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Could not update order status",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const handleTrackingUpdate = async () => {
    if (!trackingNumber.trim() || !carrier.trim()) {
      toast.error("Enter both a tracking number and delivery carrier.");
      return;
    }
    const token =
      sessionStorage.getItem("token") || localStorage.getItem("token");
    if (!token) {
      toast.error("Your admin session has expired. Please sign in again.");
      router.push("/admin/signin");
      return;
    }

    setSavingTracking(true);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/orders/${orderId}/tracking`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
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
        throw new Error(result.message || "Could not save delivery details");
      }

      setOrder((previous: typeof order) => ({
        ...previous,
        ...result.order,
        user: previous?.user ?? result.order.user,
      }));
      toast.success("Delivery details saved and added to the order timeline.");
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Could not save delivery details",
      );
    } finally {
      setSavingTracking(false);
    }
  };

  /* ------------------ Loading ------------------ */
  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center bg-[#f8fafc] dark:bg-[#020617]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  /* ------------------ Error ------------------ */
  if (error || !order) {
    return (
      <div className="flex h-[80vh] items-center justify-center bg-[#f8fafc] dark:bg-[#020617]">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
            <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Order Not Found
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The order you are looking for does not exist or has been removed.
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/all-orders")}
            className="mt-6 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-[#ffffff] dark:text-slate-900"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  /* ------------------ Get Configs ------------------ */
  const statusCfg =
    STATUS_CONFIG[String(order.status || "pending").toLowerCase()] ||
    STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.icon;
  const payColor =
    PAYMENT_CONFIG[String(order.payment?.status || "pending").toLowerCase()] ||
    PAYMENT_CONFIG.pending;
  const availableNextStatuses =
    NEXT_STATUSES[String(order.status || "pending").toLowerCase()] || [];

  /* ------------------ Render ------------------ */
  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 dark:bg-[#020617]">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => router.back()}
              className="mb-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 print:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
            </button>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Receipt className="h-3.5 w-3.5" /> Order Details
            </div>
            <h1 className="mt-1 flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {order.orderNumber}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusCfg.color}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {statusCfg.label}
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Placed on {fmtDate(order.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadInvoice}
            disabled={downloadingInvoice}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#ffffff] px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:bg-slate-800 print:hidden"
          >
            {downloadingInvoice ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download Invoice
          </button>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left Column (Items & Summary) */}
          <div className="space-y-6 lg:col-span-2">
            {/* Items Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#ffffff] shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Order Items
                </h3>
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {order.items?.map((item: any, idx: number) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 flex-none items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                        <Package className="h-6 w-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {item.product?.name || "Unknown Product"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Qty: {item.quantity} · {item.platform || "Standard"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {fmtCurrency(item.priceAtTime * item.quantity)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {fmtCurrency(item.priceAtTime)} each
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Summary */}
              <div className="border-t border-slate-100 bg-slate-50/80 p-6 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="ml-auto max-w-xs space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Subtotal</span>
                    <span className="font-medium">
                      {fmtCurrency(order.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Shipping</span>
                    <span className="font-medium">
                      {order.shippingCost === 0
                        ? "Free"
                        : fmtCurrency(order.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Tax</span>
                    <span className="font-medium">
                      {fmtCurrency(order.tax)}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount</span>
                      <span className="font-medium">
                        - {fmtCurrency(order.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="font-bold text-slate-900 dark:text-white">
                      Total
                    </span>
                    <span className="text-lg font-bold text-orange-600 dark:text-orange-400">
                      {fmtCurrency(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer-facing order timeline */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <h3 className="mb-5 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-orange-500" /> Order Timeline
              </h3>
              {order.statusHistory?.length ? (
                <ol className="space-y-5">
                  {[...order.statusHistory]
                    .reverse()
                    .map((entry: any, index: number) => (
                      <li
                        key={`${entry._id || entry.updatedAt}-${index}`}
                        className="relative flex gap-3"
                      >
                        <span className="mt-1 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                          <CheckCircle className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {STATUS_LABELS[entry.status] || entry.status}
                            </p>
                            <time className="text-xs text-slate-500 dark:text-slate-400">
                              {fmtDate(entry.updatedAt)}
                            </time>
                          </div>
                          {entry.note && (
                            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
                              {entry.note}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                </ol>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No status updates have been recorded yet.
                </p>
              )}
            </div>
          </div>

          {/* Right Column (Customer & Shipping) */}
          <div className="space-y-6">
            {/* Customer Info */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <UsersIcon className="h-4 w-4 text-orange-500" /> Customer
                Details
              </h3>
              <div className="space-y-3 text-sm">
                <p className="font-medium text-slate-900 dark:text-white">
                  {order.user?.name || "Guest"}
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Mail className="h-4 w-4 shrink-0" />{" "}
                  {order.user?.email || "No email"}
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Phone className="h-4 w-4 shrink-0" />{" "}
                  {order.user?.phone || "No phone"}
                </p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <MapPin className="h-4 w-4 text-orange-500" /> Shipping Address
              </h3>
              {order.shippingAddress ? (
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {order.shippingAddress.fullName}
                  </p>
                  <p>{order.shippingAddress.addressLine1}</p>
                  {order.shippingAddress.addressLine2 && (
                    <p>{order.shippingAddress.addressLine2}</p>
                  )}
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <p className="mt-2 flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" />{" "}
                    {order.shippingAddress.phone}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No address provided.
                </p>
              )}
            </div>

            {/* Payment Info */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <CreditCard className="h-4 w-4 text-orange-500" /> Payment Info
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    Method
                  </span>
                  <span className="font-medium capitalize text-slate-900 dark:text-white">
                    {order.payment?.method?.replace(/_/g, " ") || "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">
                    Status
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${payColor}`}
                  >
                    {order.payment?.status || "Pending"}
                  </span>
                </div>
                {order.payment?.transactionId && (
                  <div className="mt-2 break-all rounded-lg bg-slate-50 p-2 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Txn: {order.payment.transactionId}
                  </div>
                )}
              </div>
            </div>

            {/* Status and customer update */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a] print:hidden">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Package className="h-4 w-4 text-orange-500" /> Update Order
                Status
              </h3>
              <label
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="next-order-status"
              >
                New status
              </label>
              <select
                id="next-order-status"
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value)}
                className={fieldClassName}
                disabled={availableNextStatuses.length === 0 || savingStatus}
              >
                <option value="">Select a status</option>
                {availableNextStatuses.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
              <label
                className="mt-4 block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="status-customer-note"
              >
                Customer-facing update
              </label>
              <textarea
                id="status-customer-note"
                value={statusNote}
                onChange={(event) => setStatusNote(event.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Example: Your order has been handed to the delivery carrier."
                className={fieldClassName}
              />
              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={!nextStatus || savingStatus}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingStatus && <Loader2 className="h-4 w-4 animate-spin" />}
                {savingStatus ? "Saving status..." : "Save status update"}
              </button>
            </div>

            {/* Shipment and delivery details */}
            <div className="rounded-2xl border border-slate-200 bg-[#ffffff] p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a] print:hidden">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Truck className="h-4 w-4 text-orange-500" /> Delivery
                Information
              </h3>
              <label
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="delivery-carrier"
              >
                Carrier
              </label>
              <input
                id="delivery-carrier"
                value={carrier}
                onChange={(event) => setCarrier(event.target.value)}
                maxLength={100}
                placeholder="e.g. Pathao, Sundarban"
                className={fieldClassName}
              />
              <label
                className="mt-3 block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="delivery-tracking-number"
              >
                Tracking number
              </label>
              <input
                id="delivery-tracking-number"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                maxLength={100}
                placeholder="Enter the delivery tracking number"
                className={fieldClassName}
              />
              <label
                className="mt-3 block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="delivery-tracking-url"
              >
                Tracking link
              </label>
              <input
                id="delivery-tracking-url"
                type="url"
                value={trackingUrl}
                onChange={(event) => setTrackingUrl(event.target.value)}
                maxLength={500}
                placeholder="https://carrier.example/track/..."
                className={fieldClassName}
              />
              <label
                className="mt-3 block text-xs font-medium text-slate-600 dark:text-slate-300"
                htmlFor="delivery-estimated-date"
              >
                Estimated delivery
              </label>
              <input
                id="delivery-estimated-date"
                type="date"
                value={estimatedDelivery}
                onChange={(event) => setEstimatedDelivery(event.target.value)}
                className={fieldClassName}
              />
              <button
                type="button"
                onClick={handleTrackingUpdate}
                disabled={savingTracking}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-orange-900/50 dark:bg-orange-500/10 dark:text-orange-300 dark:hover:bg-orange-500/20"
              >
                {savingTracking && <Loader2 className="h-4 w-4 animate-spin" />}
                {savingTracking
                  ? "Saving delivery details..."
                  : "Save delivery information"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Quick fix for missing Users icon in the imports above
function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}