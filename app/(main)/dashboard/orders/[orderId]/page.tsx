// app/dashboard/orders/[orderId]/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    Package,
    Truck,
    MapPin,
    CreditCard,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    ArrowLeft,
    Loader2,
    Printer,
    Download,
    Eye,
    FileText,
    Users,
    ShoppingBag,
    ShieldCheck,
    Send,
    X,
    Calendar,
    Receipt,
    ChevronRight,
    RefreshCw,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { StatusHistory, useOrder } from "../../../../contexts/OrderContext";
import { uploadImage } from "@/services/imageUpload.service";

type WarrantyIssue =
    | "manufacturing_defect"
    | "physical_damage"
    | "misuse"
    | "unauthorized_repair";

/* ---------------------------------------------------------------- */
/* Constants                                                         */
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
    partially_refunded: {
        color:
            "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
        icon: RefreshCw,
        label: "Partially Refunded",
    },
    refunded: {
        color:
            "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
        icon: RefreshCw,
        label: "Refunded",
    },
    cancelled: {
        color:
            "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
        icon: XCircle,
        label: "Cancelled",
    },
};

const PAYMENT_STYLES: Record<string, { color: string; label: string }> = {
    completed: {
        color:
            "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
        label: "Completed",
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
            "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
        label: "Refunded",
    },
    partially_refunded: {
        color:
            "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
        label: "Partially Refunded",
    },
};

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmt = (n: number) =>
    `৳${(n || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const fmtDate = (s?: string | null) =>
    s
        ? new Date(s).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
        : "—";

/* ---------------------------------------------------------------- */
/* Small components                                                  */
/* ---------------------------------------------------------------- */

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
    const Icon = cfg.icon;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${cfg.color}`}
        >
            <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
            {cfg.label}
        </span>
    );
};

const PaymentBadge: React.FC<{ status?: string }> = ({ status }) => {
    const cfg = PAYMENT_STYLES[status || "pending"] ?? PAYMENT_STYLES.pending;
    return (
        <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${cfg.color}`}
        >
            {cfg.label}
        </span>
    );
};

const InfoCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}> = ({ icon, title, children }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {icon}
            </span>
            {title}
        </div>
        <div className="space-y-0.5 text-sm">{children}</div>
    </div>
);

const Line: React.FC<{ label: string; value: string; accent?: string; bold?: boolean }> = ({
    label,
    value,
    accent,
    bold,
}) => (
    <div className="flex items-center justify-between py-0.5">
        <span className={bold ? "font-semibold text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"}>
            {label}
        </span>
        <span
            className={`${bold ? "text-base font-bold" : "font-medium"} ${accent ?? "text-slate-900 dark:text-white"
                }`}
        >
            {value}
        </span>
    </div>
);

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function OrderDetailsPage() {
    const { orderId } = useParams();
    const router = useRouter();
    const {
        getOrderById,
        currentOrder,
        isLoading,
        cancelOrder,
        submitAfterSalesRequest,
        downloadInvoice,
        previewInvoice,
    } = useOrder();

    const [isCancelling, setIsCancelling] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [invoiceData, setInvoiceData] = useState<any>(null);

    const [requestType, setRequestType] = useState<"return" | "warranty">("return");
    const [requestReason, setRequestReason] = useState("changed_mind");
    const [warrantyIssue, setWarrantyIssue] = useState<WarrantyIssue | "">("");
    const [selectedProductId, setSelectedProductId] = useState("");
    const [requestQuantity, setRequestQuantity] = useState(1);
    const [requestDetails, setRequestDetails] = useState("");
    const [originalPackaging, setOriginalPackaging] = useState(false);
    const [productOpened, setProductOpened] = useState(false);
    const [evidenceImages, setEvidenceImages] = useState<
        Array<{ url: string; name: string }>
    >([]);
    const [isUploadingEvidence, setIsUploadingEvidence] = useState(false);
    const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

    useEffect(() => {
        if (orderId) void loadOrder();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderId]);

    const loadOrder = async () => {
        const order = await getOrderById(orderId as string);
        if (!order) {
            toast.error("Order not found");
            router.push("/dashboard/orders");
        }
    };

    const handleCancelOrder = async () => {
        setShowCancelConfirm(false);
        setIsCancelling(true);
        try {
            await cancelOrder(orderId as string);
            toast.success("Order cancelled");
            await loadOrder();
        } catch (err) {
            toast.error("Could not cancel order");
        } finally {
            setIsCancelling(false);
        }
    };

    const handleDownloadInvoice = async () => {
        setIsDownloading(true);
        try {
            await downloadInvoice(orderId as string);
            toast.success("Invoice downloaded");
        } catch (err) {
            toast.error("Could not download invoice");
        } finally {
            setIsDownloading(false);
        }
    };

    const handlePreviewInvoice = async () => {
        try {
            const data = await previewInvoice(orderId as string);
            if (data) {
                setInvoiceData(data);
                setShowInvoiceModal(true);
            }
        } catch (err) {
            toast.error("Could not preview invoice");
        }
    };

    const handlePrint = () => window.print();

    const handleAfterSalesSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const order = currentOrder;
        if (!order) return;

        const selectedItem = order.items.find(
            (item) => item.product._id === (selectedProductId || order.items[0]?.product._id)
        );
        if (!selectedItem) {
            toast.error("Choose an item from this order.");
            return;
        }
        setIsSubmittingRequest(true);
        try {
            const succeeded = await submitAfterSalesRequest(order._id, {
                type: requestType,
                reason: requestType === "warranty" ? "warranty_defect" : requestReason,
                warrantyIssue:
                    requestType === "warranty" && warrantyIssue ? warrantyIssue : undefined,
                items: [{ product: selectedItem.product._id, quantity: requestQuantity }],
                details: requestDetails,
                unusedOriginalPackaging: originalPackaging,
                productOpened,
                evidenceUrls: evidenceImages.map((image) => image.url),
            });
            if (succeeded) {
                setRequestDetails("");
                setEvidenceImages([]);
                setOriginalPackaging(false);
                setProductOpened(false);
                toast.success("Request submitted");
            }
        } catch (err) {
            toast.error("Could not submit request");
        } finally {
            setIsSubmittingRequest(false);
        }
    };

    const handleEvidenceUpload = async (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const files = Array.from(event.currentTarget.files || []);
        event.currentTarget.value = "";
        if (files.length === 0) return;

        setIsUploadingEvidence(true);
        const uploadedImages: Array<{ url: string; name: string }> = [];
        const uploadErrors: string[] = [];
        try {
            for (const file of files) {
                try {
                    uploadedImages.push({ url: await uploadImage(file), name: file.name });
                } catch (uploadError) {
                    uploadErrors.push(
                        uploadError instanceof Error
                            ? `${file.name}: ${uploadError.message}`
                            : `${file.name}: upload failed`,
                    );
                }
            }
            if (uploadedImages.length > 0) {
                setEvidenceImages((current) => [...current, ...uploadedImages]);
                toast.success(
                    uploadedImages.length === 1
                        ? "Evidence image uploaded"
                        : `${uploadedImages.length} evidence images uploaded`,
                );
            }
            if (uploadErrors.length > 0) {
                toast.error(uploadErrors.join("; "));
            }
        } finally {
            setIsUploadingEvidence(false);
        }
    };

    /* ------------------ render: loading ------------------ */
    if (isLoading || !currentOrder) {
        return (
            <div id="order-details-root" className="min-h-[60vh] bg-slate-50 p-6 dark:bg-slate-950">
                <div className="mx-auto max-w-4xl space-y-4">
                    <div className="h-6 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-10 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-32 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="h-24 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
                        <div className="h-24 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
                    </div>
                </div>
            </div>
        );
    }

    const canCancel = ["pending", "confirmed"].includes(currentOrder.status);
    const customer =
        typeof currentOrder.user === "object" && currentOrder.user
            ? currentOrder.user
            : null;
    const currentItem =
        currentOrder.items.find(
            (i) => i.product._id === (selectedProductId || currentOrder.items[0]?.product._id)
        ) || currentOrder.items[0];

    /* ------------------ render: main ------------------ */
    return (
        <div id="order-details-root" className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <div className="mx-auto max-w-4xl p-4 py-8 sm:p-6 lg:p-8">
                {/* Header */}
                <header className="mb-8">
                    <Link
                        href="/dashboard/orders"
                        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to orders
                    </Link>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-purple-600 dark:text-purple-400">
                                <Receipt className="h-3.5 w-3.5" />
                                Order
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                                #{currentOrder.orderNumber}
                            </h1>
                            <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                <Calendar className="h-3.5 w-3.5" />
                                Placed on {fmtDate(currentOrder.createdAt)}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={handlePreviewInvoice}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Eye className="h-4 w-4" />
                                Preview
                            </button>
                            <button
                                onClick={handleDownloadInvoice}
                                disabled={isDownloading}
                                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-3 py-2 text-sm font-semibold text-white shadow-md shadow-purple-500/20 transition hover:bg-purple-700 disabled:opacity-60"
                            >
                                {isDownloading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Download className="h-4 w-4" />
                                )}
                                Invoice
                            </button>
                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Printer className="h-4 w-4" />
                                Print
                            </button>
                            {canCancel && (
                                <button
                                    onClick={() => setShowCancelConfirm(true)}
                                    disabled={isCancelling}
                                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/30 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                >
                                    {isCancelling ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <XCircle className="h-4 w-4" />
                                    )}
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </header>

                {/* Status hero */}
                <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-center gap-3">
                            <StatusBadge status={currentOrder.status} />
                            <PaymentBadge status={currentOrder.payment?.status} />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Total{" "}
                            <span className="text-base font-bold text-slate-900 dark:text-white">
                                {fmt(currentOrder.total)}
                            </span>
                        </p>
                    </div>

                    {/* Timeline */}
                    {currentOrder.statusHistory?.length > 0 && (
                        <ol className="mt-6 space-y-4 border-l border-slate-200 pl-5 dark:border-slate-700">
                            {currentOrder.statusHistory.map((h: StatusHistory, i: number) => (
                                <li key={i} className="relative">
                                    <span
                                        className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-white dark:ring-slate-900 ${i === currentOrder.statusHistory.length - 1
                                            ? "bg-purple-600"
                                            : "bg-slate-300 dark:bg-slate-600"
                                            }`}
                                    />
                                    <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                                        {h.status.replace(/_/g, " ")}
                                    </p>
                                    {h.note && (
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {h.note}
                                        </p>
                                    )}
                                    <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                                        {fmtDate(h.updatedAt)}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                {/* Customer / shipping / payment */}
                <section className="mb-6 grid gap-4 sm:grid-cols-2">
                    <InfoCard icon={<Users className="h-4 w-4" />} title="Customer">
                        <p className="font-medium text-slate-900 dark:text-white">
                            {customer?.name || "—"}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                            {customer?.email || "No email"}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                            {customer?.phone || "No phone"}
                        </p>
                    </InfoCard>

                    <InfoCard icon={<CreditCard className="h-4 w-4" />} title="Payment">
                        <p className="font-medium capitalize text-slate-900 dark:text-white">
                            {currentOrder.payment?.method?.replace(/_/g, " ") || "—"}
                        </p>
                        <div className="mt-1">
                            <PaymentBadge status={currentOrder.payment?.status} />
                        </div>
                        {currentOrder.payment?.transactionId && (
                            <p className="mt-2 break-all font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                Txn: {currentOrder.payment.transactionId}
                            </p>
                        )}
                    </InfoCard>

                    {currentOrder.shippingAddress && (
                        <InfoCard icon={<MapPin className="h-4 w-4" />} title="Shipping Address">
                            <p className="font-medium text-slate-900 dark:text-white">
                                {currentOrder.shippingAddress.fullName}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                                {currentOrder.shippingAddress.addressLine1}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                                {currentOrder.shippingAddress.city}, {currentOrder.shippingAddress.state}{" "}
                                {currentOrder.shippingAddress.postalCode}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                                {currentOrder.shippingAddress.country}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                                📞 {currentOrder.shippingAddress.phone}
                            </p>
                        </InfoCard>
                    )}

                    <InfoCard icon={<ShoppingBag className="h-4 w-4" />} title="Order Summary">
                        <Line label="Subtotal" value={fmt(currentOrder.subtotal)} />
                        <Line
                            label="Shipping"
                            value={
                                currentOrder.shippingCost === 0
                                    ? "Free"
                                    : fmt(currentOrder.shippingCost)
                            }
                        />
                        <Line label="Tax" value={fmt(currentOrder.tax)} />
                        {currentOrder.discount > 0 && (
                            <Line
                                label="Discount"
                                value={`- ${fmt(currentOrder.discount)}`}
                                accent="text-emerald-600 dark:text-emerald-400"
                            />
                        )}
                        <div className="mt-2 border-t border-slate-200 pt-2 dark:border-slate-700">
                            <Line label="Total" value={fmt(currentOrder.total)} bold />
                        </div>
                    </InfoCard>
                </section>

                {/* Items */}
                <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                            <ShoppingBag className="h-4 w-4" />
                            Items ({currentOrder.items.length})
                        </h2>
                    </div>
                    <table className="w-full">
                        <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                            <tr>
                                <th className="px-5 py-2.5">Product</th>
                                <th className="px-5 py-2.5">Platform</th>
                                <th className="px-5 py-2.5 text-right">Qty</th>
                                <th className="px-5 py-2.5 text-right">Price</th>
                                <th className="px-5 py-2.5 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {currentOrder.items.map((item: any, idx: number) => (
                                <tr key={idx} className="text-sm">
                                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                                        {item.product?.name}
                                    </td>
                                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                                        {item.platform || "Standard"}
                                    </td>
                                    <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                                        {item.quantity}
                                    </td>
                                    <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300">
                                        {fmt(item.priceAtTime)}
                                    </td>
                                    <td className="px-5 py-3 text-right font-semibold text-slate-900 dark:text-white">
                                        {fmt(item.quantity * item.priceAtTime)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* After-sales */}
                {["delivered", "partially_refunded"].includes(currentOrder.status) && (
                    <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-5 flex items-start gap-3">
                            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Returns & Warranty
                                </h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Returns within 7 days; damaged/incorrect items must be reported within 24 hours.
                                    Warranty length varies by product. All requests are reviewed by our team.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleAfterSalesSubmit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="block text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                        Request type
                                    </span>
                                    <select
                                        value={requestType}
                                        onChange={(e) => {
                                            const type = e.target.value as "return" | "warranty";
                                            setRequestType(type);
                                            if (type === "return" && requestReason === "warranty_defect") {
                                                setRequestReason("changed_mind");
                                            }
                                        }}
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        <option value="return">Return / refund</option>
                                        <option value="warranty">Warranty claim</option>
                                    </select>
                                </label>

                                {requestType === "return" && (
                                    <label className="block text-sm">
                                        <span className="font-medium text-slate-700 dark:text-slate-300">
                                            Reason
                                        </span>
                                        <select
                                            value={requestReason}
                                            onChange={(e) => setRequestReason(e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        >
                                            <option value="changed_mind">Changed my mind</option>
                                            <option value="damaged_on_delivery">Damaged on delivery</option>
                                            <option value="wrong_item">Wrong item received</option>
                                        </select>
                                    </label>
                                )}

                                {requestType === "warranty" && (
                                    <label className="block text-sm">
                                        <span className="font-medium text-slate-700 dark:text-slate-300">
                                            Issue type
                                        </span>
                                        <select
                                            value={warrantyIssue}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                if (
                                                    v === "" ||
                                                    v === "manufacturing_defect" ||
                                                    v === "physical_damage" ||
                                                    v === "misuse" ||
                                                    v === "unauthorized_repair"
                                                ) {
                                                    setWarrantyIssue(v);
                                                }
                                            }}
                                            required
                                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        >
                                            <option value="">Select issue type</option>
                                            <option value="manufacturing_defect">Manufacturing defect</option>
                                            <option value="physical_damage">Physical damage</option>
                                            <option value="misuse">Misuse / negligence</option>
                                            <option value="unauthorized_repair">Unauthorized repair</option>
                                        </select>
                                    </label>
                                )}

                                <label className="block text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                        Order item
                                    </span>
                                    <select
                                        value={selectedProductId || currentOrder.items[0]?.product._id || ""}
                                        onChange={(e) => {
                                            setSelectedProductId(e.target.value);
                                            setRequestQuantity(1);
                                        }}
                                        required
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    >
                                        {currentOrder.items.map((item: any) => (
                                            <option key={item._id} value={item.product._id}>
                                                {item.product.name} (ordered: {item.quantity})
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label className="block text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                        Quantity
                                    </span>
                                    <input
                                        type="number"
                                        min={1}
                                        max={currentItem?.quantity || 1}
                                        value={requestQuantity}
                                        onChange={(e) => setRequestQuantity(Number(e.target.value))}
                                        required
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                    />
                                </label>
                            </div>

                            {requestType === "return" && requestReason === "changed_mind" && (
                                <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                                    <input
                                        type="checkbox"
                                        checked={originalPackaging}
                                        onChange={(e) => setOriginalPackaging(e.target.checked)}
                                        required
                                        className="mt-0.5 accent-purple-600"
                                    />
                                    I confirm the product is unused and includes original packaging, tags, and invoice.
                                </label>
                            )}

                            {requestType === "return" && (
                                <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <input
                                        type="checkbox"
                                        checked={productOpened}
                                        onChange={(e) => setProductOpened(e.target.checked)}
                                        className="mt-0.5 accent-purple-600"
                                    />
                                    The product has been opened or used.
                                </label>
                            )}

                            <label className="block text-sm">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                    Describe the issue <span className="text-slate-400">(min 10 chars)</span>
                                </span>
                                <textarea
                                    value={requestDetails}
                                    onChange={(e) => setRequestDetails(e.target.value)}
                                    minLength={10}
                                    maxLength={2000}
                                    rows={3}
                                    required
                                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                            </label>

                            {/* <label className="block text-sm">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                    Evidence images{" "}
                                    <span className="text-slate-400">(optional)</span>
                                </span>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/gif,image/webp"
                                    multiple
                                    onChange={handleEvidenceUpload}
                                    disabled={isUploadingEvidence || isSubmittingRequest}
                                    aria-label="Upload evidence images"
                                    className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-purple-700 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:file:bg-purple-500/20 dark:file:text-purple-300"
                                />
                                {isUploadingEvidence && (
                                    <p className="mt-2 text-xs text-slate-500" role="status">
                                        Uploading evidence images…
                                    </p>
                                )}
                                {evidenceImages.length > 0 && (
                                    <ul className="mt-2 space-y-1">
                                        {evidenceImages.map((image) => (
                                            <li
                                                key={image.url}
                                                className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300"
                                            >
                                                <span className="truncate">{image.name}</span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setEvidenceImages((current) =>
                                                            current.filter((entry) => entry.url !== image.url),
                                                        )
                                                    }
                                                    className="shrink-0 text-rose-600 hover:underline dark:text-rose-400"
                                                >
                                                    Remove
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </label> */}

                            <button
                                type="submit"
                                disabled={isSubmittingRequest || isUploadingEvidence}
                                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-500/20 transition hover:bg-purple-700 disabled:opacity-60"
                            >
                                {isSubmittingRequest ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                                Submit request
                            </button>
                        </form>

                        {(currentOrder.afterSalesRequests || []).length > 0 && (
                            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                                <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                    Your requests
                                </h3>
                                <div className="space-y-3">
                                    {currentOrder.afterSalesRequests?.map((request: any) => (
                                        <div
                                            key={request._id}
                                            className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                                                    {request.type} · {request.reason.replace(/_/g, " ")}
                                                </span>
                                                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-medium capitalize text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                                                    {request.status.replace(/_/g, " ")}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                                                {request.details}
                                            </p>
                                            {request.refundApprovedAt && !request.refundInitiatedAt && (
                                                <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                    Refund approved. Team will initiate within 3–7 business days.
                                                </p>
                                            )}
                                            {request.refundInitiatedAt && (
                                                <p className="mt-2 rounded-lg bg-blue-50 p-2 text-xs text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                                    Refund initiated on {fmtDate(request.refundInitiatedAt)}.
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                )}
            </div>

            {/* ---------------- Cancel confirmation ---------------- */}
            {showCancelConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
                            <XCircle className="h-6 w-6" />
                        </div>
                        <h3 className="text-center text-lg font-bold text-white dark:text-white">
                            Cancel this order?
                        </h3>
                        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
                            This action can't be undone. Your order #{currentOrder.orderNumber} will be marked cancelled and any reserved stock will be released.
                        </p>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowCancelConfirm(false)}
                                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Keep order
                            </button>
                            <button
                                onClick={handleCancelOrder}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-700"
                            >
                                Yes, cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ---------------- Invoice modal ---------------- */}
            {showInvoiceModal && invoiceData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"
                        onClick={() => setShowInvoiceModal(false)}
                    />
                    <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                                    <FileText className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Invoice
                                    </p>
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                        INV-{invoiceData.order.orderNumber}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowInvoiceModal(false)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                                aria-label="Close"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="invoice-print flex-1 overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950/40 sm:p-6">
                            <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 text-slate-900 shadow-sm">
                                {/* Invoice Header */}
                                <div className="mb-6 border-b border-slate-200 pb-5 text-center">
                                    <h1 className="text-3xl font-bold text-purple-600">GamersBD</h1>
                                    <p className="mt-2 text-sm text-slate-600">
                                        {invoiceData.company.address}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        {invoiceData.company.email} · {invoiceData.company.phone}
                                    </p>
                                </div>

                                <h2 className="mb-6 text-center text-xl font-bold tracking-wider">
                                    INVOICE
                                </h2>

                                <div className="mb-6 grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p>
                                            <strong>Invoice #:</strong> INV-{invoiceData.order.orderNumber}
                                        </p>
                                        <p>
                                            <strong>Order #:</strong> {invoiceData.order.orderNumber}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p>
                                            <strong>Date:</strong>{" "}
                                            {new Date(invoiceData.order.createdAt).toLocaleDateString()}
                                        </p>
                                        <p>
                                            <strong>Order Date:</strong>{" "}
                                            {new Date(invoiceData.order.placedAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-6 grid grid-cols-2 gap-6 text-sm">
                                    <div>
                                        <h3 className="mb-2 font-bold">Bill To</h3>
                                        <p>{invoiceData.order.billingAddress.fullName}</p>
                                        <p>{invoiceData.order.billingAddress.addressLine1}</p>
                                        {invoiceData.order.billingAddress.addressLine2 && (
                                            <p>{invoiceData.order.billingAddress.addressLine2}</p>
                                        )}
                                        <p>
                                            {invoiceData.order.billingAddress.city},{" "}
                                            {invoiceData.order.billingAddress.state}
                                        </p>
                                        <p>
                                            {invoiceData.order.billingAddress.postalCode},{" "}
                                            {invoiceData.order.billingAddress.country}
                                        </p>
                                        <p>Phone: {invoiceData.order.billingAddress.phone}</p>
                                    </div>
                                    <div>
                                        <h3 className="mb-2 font-bold">Ship To</h3>
                                        <p>{invoiceData.order.shippingAddress.fullName}</p>
                                        <p>{invoiceData.order.shippingAddress.addressLine1}</p>
                                        {invoiceData.order.shippingAddress.addressLine2 && (
                                            <p>{invoiceData.order.shippingAddress.addressLine2}</p>
                                        )}
                                        <p>
                                            {invoiceData.order.shippingAddress.city},{" "}
                                            {invoiceData.order.shippingAddress.state}
                                        </p>
                                        <p>
                                            {invoiceData.order.shippingAddress.postalCode},{" "}
                                            {invoiceData.order.shippingAddress.country}
                                        </p>
                                        <p>Phone: {invoiceData.order.shippingAddress.phone}</p>
                                    </div>
                                </div>

                                <table className="mb-6 w-full border-collapse text-sm">
                                    <thead>
                                        <tr className="border-b-2 border-slate-300 text-left">
                                            <th className="py-2">#</th>
                                            <th className="py-2">Item</th>
                                            <th className="py-2 text-right">Qty</th>
                                            <th className="py-2 text-right">Price</th>
                                            <th className="py-2 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoiceData.order.items.map((item: any, i: number) => (
                                            <tr key={i} className="border-b border-slate-200">
                                                <td className="py-2">{i + 1}</td>
                                                <td className="py-2">{item.product.name}</td>
                                                <td className="py-2 text-right">{item.quantity}</td>
                                                <td className="py-2 text-right">
                                                    ৳{item.priceAtTime.toLocaleString()}
                                                </td>
                                                <td className="py-2 text-right">
                                                    ৳{(item.priceAtTime * item.quantity).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="ml-auto max-w-xs space-y-1 border-t border-slate-300 pt-4 text-right text-sm">
                                    <p>
                                        <strong>Subtotal:</strong> ৳{invoiceData.order.subtotal.toLocaleString()}
                                    </p>
                                    <p>
                                        <strong>Shipping:</strong>{" "}
                                        {invoiceData.order.shippingCost === 0
                                            ? "Free"
                                            : `৳${invoiceData.order.shippingCost.toLocaleString()}`}
                                    </p>
                                    <p>
                                        <strong>Tax:</strong> ৳{invoiceData.order.tax.toLocaleString()}
                                    </p>
                                    {invoiceData.order.discount > 0 && (
                                        <p>
                                            <strong>Discount:</strong> -৳
                                            {invoiceData.order.discount.toLocaleString()}
                                        </p>
                                    )}
                                    <p className="pt-2 text-lg font-bold">
                                        <strong>Total:</strong> ৳{invoiceData.order.total.toLocaleString()}
                                    </p>
                                </div>

                                <div className="mt-6 border-t border-slate-200 pt-4 text-sm">
                                    <h3 className="mb-1 font-bold">Payment</h3>
                                    <p className="capitalize">
                                        Method: {invoiceData.order.payment.method.replace(/_/g, " ")}
                                    </p>
                                    <p className="uppercase">Status: {invoiceData.order.payment.status}</p>
                                    {invoiceData.order.payment.amount != null && (
                                        <p>
                                            Amount: {invoiceData.order.payment.currency || "BDT"}{" "}
                                            {invoiceData.order.payment.amount.toLocaleString()}
                                        </p>
                                    )}
                                    {invoiceData.order.payment.completedAt && (
                                        <p>
                                            Paid on:{" "}
                                            {new Date(
                                                invoiceData.order.payment.completedAt,
                                            ).toLocaleDateString()}
                                        </p>
                                    )}
                                    {invoiceData.order.payment.transactionId && (
                                        <p className="break-all">
                                            Txn: {invoiceData.order.payment.transactionId}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-8 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
                                    <p>Thank you for shopping with GamersBD!</p>
                                    <p className="mt-1">
                                        For any queries, contact our support team.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
                            <button
                                onClick={() => setShowInvoiceModal(false)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Close
                            </button>
                            <button
                                onClick={handlePrint}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <Printer className="h-4 w-4" /> Print
                            </button>
                            <button
                                onClick={handleDownloadInvoice}
                                disabled={isDownloading}
                                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-purple-500/20 transition hover:bg-purple-700 disabled:opacity-60"
                            >
                                {isDownloading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Download className="h-4 w-4" />
                                )}
                                Download PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Print-only styles */}
            <style>{`
        @media print {
          @page { margin: 12mm; }
          body * { visibility: hidden !important; }
          .invoice-print, .invoice-print * { visibility: visible !important; }
          .invoice-print {
            position: fixed !important;
            inset: 0 !important;
            z-index: 99999 !important;
            width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            padding: 0 !important;
            background: #fff !important;
          }
          .invoice-print > div {
            max-width: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>
        </div>
    );
}