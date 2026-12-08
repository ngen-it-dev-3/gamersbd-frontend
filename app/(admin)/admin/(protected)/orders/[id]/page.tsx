"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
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

/* ---------------------------------------------------------------- */
/* Status Configs                                                    */
/* ---------------------------------------------------------------- */

const STATUS_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
    pending: { color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300", icon: Clock, label: "Pending" },
    confirmed: { color: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300", icon: CheckCircle, label: "Confirmed" },
    processing: { color: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300", icon: Package, label: "Processing" },
    shipped: { color: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300", icon: Truck, label: "Shipped" },
    delivered: { color: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300", icon: CheckCircle, label: "Delivered" },
    cancelled: { color: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300", icon: XCircle, label: "Cancelled" },
};

const PAYMENT_CONFIG: Record<string, string> = {
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300",
    pending: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300",
    failed: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300",
    refunded: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300",
};

const fmtCurrency = (n: number) => `৳${(n || 0).toLocaleString("en-BD")}`;
const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });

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

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const token = sessionStorage.getItem("token") || localStorage.getItem("token");
                const res = await fetch(`${API_ROOT_URL}/orders/${orderId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (data.success) setOrder(data.order);
                else setError(true);
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (orderId) fetchOrder();
    }, [orderId]);

    /* ------------------ Loading ------------------ */
    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
                    <p className="text-sm font-medium text-slate-500">Loading order details...</p>
                </div>
            </div>
        );
    }

    /* ------------------ Error ------------------ */
    if (error || !order) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
                        <AlertCircle className="h-8 w-8 text-rose-600 dark:text-rose-400" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Order Not Found</h2>
                    <p className="mt-2 text-sm text-slate-500">The order you are looking for does not exist or has been removed.</p>
                    <button onClick={() => router.push("/admin/orders")} className="mt-6 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900">
                        Back to Orders
                    </button>
                </div>
            </div>
        );
    }

    /* ------------------ Get Configs ------------------ */
    const statusCfg = STATUS_CONFIG[order.status.toLowerCase()] || STATUS_CONFIG.pending;
    const StatusIcon = statusCfg.icon;
    const payColor = PAYMENT_CONFIG[order.payment?.status?.toLowerCase()] || PAYMENT_CONFIG.pending;

    /* ------------------ Render ------------------ */
    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 dark:bg-slate-950">
            <div className="mx-auto max-w-5xl">

                {/* Header */}
                <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <button
                            onClick={() => router.back()}
                            className="mb-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
                        </button>
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                            <Receipt className="h-3.5 w-3.5" /> Order Details
                        </div>
                        <h1 className="mt-1 flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                            {order.orderNumber}
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusCfg.color}`}>
                                <StatusIcon className="h-3.5 w-3.5" />
                                {statusCfg.label}
                            </span>
                        </h1>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Placed on {fmtDate(order.createdAt)}
                        </p>
                    </div>

                    <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                        <Download className="h-4 w-4" /> Download Invoice
                    </button>
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                    {/* Left Column (Items & Summary) */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Items Card */}
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/30">
                                <h3 className="font-semibold text-slate-900 dark:text-white">Order Items</h3>
                            </div>
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {order.items?.map((item: any, idx: number) => (
                                    <li key={idx} className="flex items-center justify-between p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-16 w-16 flex-none items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                                <Package className="h-6 w-6 text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">{item.product?.name || "Unknown Product"}</p>
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    Qty: {item.quantity} · {item.platform || "Standard"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-slate-900 dark:text-white">{fmtCurrency(item.priceAtTime * item.quantity)}</p>
                                            <p className="text-xs text-slate-500">{fmtCurrency(item.priceAtTime)} each</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            {/* Summary */}
                            <div className="border-t border-slate-100 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-800/30">
                                <div className="ml-auto max-w-xs space-y-2 text-sm">
                                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                        <span>Subtotal</span>
                                        <span className="font-medium">{fmtCurrency(order.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                        <span>Shipping</span>
                                        <span className="font-medium">{order.shippingCost === 0 ? "Free" : fmtCurrency(order.shippingCost)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                        <span>Tax</span>
                                        <span className="font-medium">{fmtCurrency(order.tax)}</span>
                                    </div>
                                    {order.discount > 0 && (
                                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                                            <span>Discount</span>
                                            <span className="font-medium">- {fmtCurrency(order.discount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                                        <span className="font-bold text-slate-900 dark:text-white">Total</span>
                                        <span className="text-lg font-bold text-orange-600 dark:text-orange-400">{fmtCurrency(order.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Customer & Shipping) */}
                    <div className="space-y-6">
                        {/* Customer Info */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                                <UsersIcon className="h-4 w-4 text-orange-500" /> Customer Details
                            </h3>
                            <div className="space-y-3 text-sm">
                                <p className="font-medium text-slate-900 dark:text-white">{order.user?.name || "Guest"}</p>
                                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                    <Mail className="h-4 w-4" /> {order.user?.email || "No email"}
                                </p>
                                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                                    <Phone className="h-4 w-4" /> {order.user?.phone || "No phone"}
                                </p>
                            </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                                <MapPin className="h-4 w-4 text-orange-500" /> Shipping Address
                            </h3>
                            {order.shippingAddress ? (
                                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                                    <p className="font-medium text-slate-900 dark:text-white">{order.shippingAddress.fullName}</p>
                                    <p>{order.shippingAddress.addressLine1}</p>
                                    {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                                    <p>{order.shippingAddress.country}</p>
                                    <p className="mt-2 flex items-center gap-2"><Phone className="h-4 w-4" /> {order.shippingAddress.phone}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">No address provided.</p>
                            )}
                        </div>

                        {/* Payment Info */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                                <CreditCard className="h-4 w-4 text-orange-500" /> Payment Info
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Method</span>
                                    <span className="font-medium capitalize text-slate-900 dark:text-white">{order.payment?.method?.replace(/_/g, " ") || "N/A"}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Status</span>
                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${payColor}`}>
                                        {order.payment?.status || "Pending"}
                                    </span>
                                </div>
                                {order.payment?.transactionId && (
                                    <div className="mt-2 break-all rounded-lg bg-slate-50 p-2 font-mono text-[11px] text-slate-500 dark:bg-slate-800">
                                        Txn: {order.payment.transactionId}
                                    </div>
                                )}
                            </div>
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
        <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}