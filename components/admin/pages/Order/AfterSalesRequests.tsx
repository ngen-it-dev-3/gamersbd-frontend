"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { getAfterSalesStats } from "./orderMetrics";
import { toast } from "react-hot-toast";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";
import {
  RotateCcw,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  X,
  ChevronRight,
  ChevronDown,
  Loader2,
  Package,
  AlertCircle,
  ArrowRight,
  Banknote,
  User,
  CreditCard,
  MessageSquare,
  Archive,
  ClipboardList,
} from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface AfterSalesRequest {
  _id: string;
  type: "return" | "warranty";
  reason: string;
  status: string;
  details: string;
  items: Array<{ nameAtRequest: string; quantity: number }>;
  refundApprovedAt?: string;
  refundInitiatedAt?: string;
  refundExpectedBy?: string;
  refundAmount?: number;
  order: {
    _id: string;
    orderNumber: string;
    total?: number;
    payment: { method: string };
    user: { name?: string; email?: string };
  };
}

type ActionTuple = readonly [value: string, label: string];

/* ---------------------------------------------------------------- */
/* Action state machine (unchanged logic)                            */
/* ---------------------------------------------------------------- */

const actionsFor = (request: AfterSalesRequest): ActionTuple[] => {
  if (request.status === "requested")
    return [["approve", "Approve"], ["reject", "Reject"]];
  if (request.status === "approved")
    return [["receive", "Received for inspection"]];
  if (request.status === "inspection") {
    return request.type === "return"
      ? [["approve_refund", "Approve refund"], ["reject", "Reject"]]
      : [["start_repair", "Start repair"], ["reject", "Reject"]];
  }
  if (request.status === "repairing") {
    return [
      ["repair_complete", "Repair complete"],
      ["approve_replacement", "Approve replacement"],
    ];
  }
  if (request.status === "replacement_approved") {
    return [
      ["replacement_sent", "Replacement sent"],
      ["replacement_unavailable", "Replacement unavailable"],
    ];
  }
  if (request.status === "replacement_unavailable")
    return [["approve_refund", "Approve refund"]];
  if (
    ["repair_completed", "replacement_completed", "refund_initiated"].includes(
      request.status
    )
  ) {
    return [["complete", "Complete request"]];
  }
  if (request.status === "refund_approved")
    return [["refund_initiated", "Record refund initiated"]];
  return [];
};

const defaultActionFor = (request: AfterSalesRequest) =>
  actionsFor(request)[0]?.[0] || "";

/* ---------------------------------------------------------------- */
/* Status styles                                                     */
/* ---------------------------------------------------------------- */

const STATUS_STYLE: Record<string, { bg: string; label: string }> = {
  requested: {
    bg: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30",
    label: "Requested",
  },
  approved: {
    bg: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
    label: "Approved",
  },
  inspection: {
    bg: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30",
    label: "Inspection",
  },
  repairing: {
    bg: "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/30",
    label: "Repairing",
  },
  repair_completed: {
    bg: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Repair completed",
  },
  replacement_approved: {
    bg: "bg-cyan-50 text-cyan-700 ring-cyan-600/20 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-400/30",
    label: "Replacement approved",
  },
  replacement_completed: {
    bg: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Replacement completed",
  },
  replacement_unavailable: {
    bg: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30",
    label: "Replacement unavailable",
  },
  refund_approved: {
    bg: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    label: "Refund approved",
  },
  refund_initiated: {
    bg: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-300 dark:ring-fuchsia-400/30",
    label: "Refund initiated",
  },
  completed: {
    bg: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30",
    label: "Completed",
  },
  rejected: {
    bg: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30",
    label: "Rejected",
  },
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg = STATUS_STYLE[status] ?? {
    bg: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
    label: status.replace(/_/g, " "),
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${cfg.bg}`}
    >
      {cfg.label}
    </span>
  );
};

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmtDate = (s?: string) =>
  s
    ? new Date(s).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    : "";

const fmtCurrency = (amount: number) =>
  `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const isFinalStatus = (status: string) =>
  ["completed", "rejected"].includes(status);

/* ---------------------------------------------------------------- */
/* Small UI primitives                                               */
/* ---------------------------------------------------------------- */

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
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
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


const Skeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900"
        />
      ))}
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
            <div className="flex-1">
              <div className="h-4 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="mt-1.5 h-3 w-40 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function AfterSalesRequests() {
  const { token } = useAuth();

  const [requests, setRequests] = useState<AfterSalesRequest[]>([]);
  const [actions, setActions] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [refundMethods, setRefundMethods] = useState<Record<string, string>>({});
  const [refundReferences, setRefundReferences] = useState<Record<string, string>>(
    {}
  );

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [openId, setOpenId] = useState<string | null>(null);

  /* -------------------------- load -------------------------- */
  const loadRequests = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_ROOT_URL}/after-sales/admin`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not load requests.");
      setRequests(data.requests);
      setActions(
        Object.fromEntries(
          data.requests.map((r: AfterSalesRequest) => [r._id, defaultActionFor(r)])
        )
      );
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Could not load requests."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  /* -------------------- debounce search -------------------- */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  /* ----------------------- stats --------------------------- */
  const stats = useMemo(() => {
    return getAfterSalesStats(requests);
  }, [requests]);

  /* --------------------- filtering ------------------------- */
  const filteredRequests = useMemo(() => {
    let result = [...requests];
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (r) =>
          r.order.orderNumber.toLowerCase().includes(q) ||
          (r.order.user?.name || "").toLowerCase().includes(q) ||
          (r.order.user?.email || "").toLowerCase().includes(q) ||
          r.reason.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") {
      if (statusFilter === "open") {
        result = result.filter((r) => !isFinalStatus(r.status));
      } else if (statusFilter === "refunds") {
        result = result.filter((r) =>
          ["refund_approved", "refund_initiated"].includes(r.status)
        );
      } else if (statusFilter === "completed") {
        result = result.filter((r) => r.status === "completed");
      } else if (statusFilter === "rejected") {
        result = result.filter((r) => r.status === "rejected");
      }
    }
    return result;
  }, [requests, debouncedSearch, statusFilter]);

  /* -------------------------- update ----------------------- */
  const updateRequest = async (request: AfterSalesRequest) => {
    if (!token) return;
    const action = actions[request._id] || defaultActionFor(request);
    setSavingId(request._id);
    setError("");
    try {
      const res = await fetch(
        `${API_ROOT_URL}/after-sales/admin/${request.order._id}/${request._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            note: notes[request._id] || "",
            refundMethod:
              refundMethods[request._id] ||
              (request.order.payment.method === "cash_on_delivery"
                ? ""
                : "original_payment"),
            refundReference: refundReferences[request._id] || "",
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not update the request.");
      toast.success("Request updated");
      await loadRequests();
    } catch (updateError) {
      const msg =
        updateError instanceof Error
          ? updateError.message
          : "Could not update the request.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSavingId(null);
    }
  };

  /* ------------------------ drawer data -------------------- */
  const selectedRequest = requests.find((r) => r._id === openId) || null;

  /* --------------------------- render ---------------------- */
  return (
    <>
      <PageMeta
        title="Returns & Warranty | GamersBD Admin"
        description="Review customer return and warranty requests."
      />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                <ClipboardList className="h-3.5 w-3.5" />
                After-sales
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Returns & Warranty
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Review, approve, and track customer after-sales requests end-to-end.
              </p>
            </div>
            <button
              onClick={() => void loadRequests()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </header>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <Skeleton />
          ) : (
            <>
              {/* Stats */}
              <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Total Requests"
                  value={stats.total.toLocaleString()}
                  icon={<ClipboardList className="h-5 w-5 text-blue-600" />}
                  accent="bg-blue-500 text-blue-600"
                />
                <StatCard
                  label="In Review"
                  value={stats.inReview.toLocaleString()}
                  icon={<Clock className="h-5 w-5 text-amber-600" />}
                  accent="bg-amber-500 text-amber-600"
                />
                <StatCard
                  label="Refunded Revenue"
                  value={fmtCurrency(stats.refunds.amount)}
                  icon={<RotateCcw className="h-5 w-5 text-rose-600" />}
                  accent="bg-rose-500 text-rose-600"
                  hint={`${stats.refunds.count.toLocaleString()} approved or initiated refunds`}
                />
                <StatCard
                  label="Completed"
                  value={stats.completed.toLocaleString()}
                  icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  accent="bg-emerald-500 text-emerald-600"
                />
              </section>

              {/* Filters */}
              <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by order #, customer, reason…"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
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
                    { value: "all", label: "All" },
                    { value: "open", label: "Open" },
                    { value: "refunds", label: "Refunds" },
                    { value: "completed", label: "Completed" },
                    { value: "rejected", label: "Rejected" },
                  ].map((f) => {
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

              {/* List */}
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {filteredRequests.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                      <Archive className="h-7 w-7 text-slate-400" />
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      No requests
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      After-sales requests will show up here.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredRequests.map((request) => {
                      const isReturn = request.type === "return";
                      return (
                        <li key={request._id}>
                          <button
                            onClick={() => setOpenId(request._id)}
                            className="flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-slate-50/70 dark:hover:bg-slate-800/50 sm:px-6"
                          >
                            <div
                              className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${isReturn
                                  ? "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
                                  : "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                                }`}
                            >
                              {isReturn ? (
                                <RotateCcw className="h-5 w-5" />
                              ) : (
                                <ShieldCheck className="h-5 w-5" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {isReturn ? "Return" : "Warranty"}
                                </span>
                                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                  #{request.order.orderNumber}
                                </span>
                                <StatusBadge status={request.status} />
                              </div>
                              <p className="mt-1 truncate text-sm text-slate-600 dark:text-slate-300">
                                {request.order.user?.name || "Customer"}
                                {request.order.user?.email
                                  ? ` · ${request.order.user.email}`
                                  : ""}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                Reason: {request.reason.replace(/_/g, " ")}
                              </p>
                            </div>
                            <ChevronRight className="mt-2 h-4 w-4 flex-none text-slate-400" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      {/* ---------------- Drawer ---------------- */}
      {selectedRequest && (
        <RequestDrawer
          request={selectedRequest}
          onClose={() => setOpenId(null)}
          savingId={savingId}
          actions={actions}
          notes={notes}
          refundMethods={refundMethods}
          refundReferences={refundReferences}
          setActions={setActions}
          setNotes={setNotes}
          setRefundMethods={setRefundMethods}
          setRefundReferences={setRefundReferences}
          onUpdate={updateRequest}
        />
      )}
    </>
  );
}

/* ---------------------------------------------------------------- */
/* Drawer                                                            */
/* ---------------------------------------------------------------- */

const RequestDrawer: React.FC<{
  request: AfterSalesRequest;
  onClose: () => void;
  savingId: string | null;
  actions: Record<string, string>;
  notes: Record<string, string>;
  refundMethods: Record<string, string>;
  refundReferences: Record<string, string>;
  setActions: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setRefundMethods: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setRefundReferences: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  onUpdate: (r: AfterSalesRequest) => Promise<void>;
}> = ({
  request,
  onClose,
  savingId,
  actions,
  notes,
  refundMethods,
  refundReferences,
  setActions,
  setNotes,
  setRefundMethods,
  setRefundReferences,
  onUpdate,
}) => {
    const options = actionsFor(request);
    const isCod = request.order.payment.method === "cash_on_delivery";
    const selectedAction = actions[request._id] || defaultActionFor(request);
    const noteRequired = ["reject", "approve_refund"].includes(selectedAction);
    const isReturn = request.type === "return";

    return (
      <div className="fixed inset-0 z-50 flex">
        <div
          className="flex-1 bg-slate-900/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <aside
          className="flex h-full w-full max-w-xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-900"
          style={{ animation: "slideIn .25s ease-out" }}
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isReturn ? <RotateCcw className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                {isReturn ? "Return / refund" : "Warranty"}
              </div>
              <h2 className="mt-1 truncate font-mono text-lg font-bold text-slate-900 dark:text-white">
                #{request.order.orderNumber}
              </h2>
              <div className="mt-2">
                <StatusBadge status={request.status} />
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard icon={<User className="h-4 w-4" />} title="Customer">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {request.order.user?.name || "—"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {request.order.user?.email || "No email"}
                </p>
              </InfoCard>
              <InfoCard icon={<CreditCard className="h-4 w-4" />} title="Payment">
                <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                  {request.order.payment.method.replace(/_/g, " ")}
                </p>
                {isCod && (
                  <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                    COD · refund requires manual method
                  </p>
                )}
              </InfoCard>
            </div>

            <InfoCard icon={<MessageSquare className="h-4 w-4" />} title="Reason & details">
              <p className="text-sm font-medium capitalize text-slate-900 dark:text-white">
                {request.reason.replace(/_/g, " ")}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-xs text-slate-500 dark:text-slate-400">
                {request.details || "No details provided."}
              </p>
            </InfoCard>

            <InfoCard icon={<Package className="h-4 w-4" />} title="Items">
              <ul className="space-y-1">
                {request.items.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-slate-700 dark:text-slate-200">
                      {item.nameAtRequest}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      × {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </InfoCard>

            {/* Refund timeline hints */}
            {request.refundInitiatedAt && (
              <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-3 text-xs text-fuchsia-800 dark:border-fuchsia-500/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                Refund initiation recorded{" "}
                <strong>{fmtDate(request.refundInitiatedAt)}</strong>
                {request.refundExpectedBy
                  ? ` · expected by ${fmtDate(request.refundExpectedBy)}`
                  : ""}
                . Gateway settlement is not verified by this record.
              </div>
            )}
            {!request.refundInitiatedAt &&
              request.refundApprovedAt &&
              request.refundExpectedBy && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  Refund approved {fmtDate(request.refundApprovedAt)}; initiate it
                  3–7 business days after approval, by{" "}
                  <strong>{fmtDate(request.refundExpectedBy)}</strong>.
                </div>
              )}
            {request.refundAmount !== undefined && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                Approved refund amount:{" "}
                <strong>{fmtCurrency(request.refundAmount)}</strong>
              </div>
            )}

            {/* Action form */}
            {options.length > 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <ArrowRight className="h-4 w-4" /> Next action
                </h3>
                <div className="grid gap-3">
                  <label className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Action
                    </span>
                    <div className="relative">
                      <select
                        value={actions[request._id] || defaultActionFor(request)}
                        onChange={(e) =>
                          setActions((c) => ({ ...c, [request._id]: e.target.value }))
                        }
                        className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      >
                        {options.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </label>

                  {selectedAction === "refund_initiated" && (
                    <>
                      <label className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Refund method
                        </span>
                        <div className="relative">
                          <select
                            value={
                              refundMethods[request._id] ||
                              (isCod ? "" : "original_payment")
                            }
                            onChange={(e) =>
                              setRefundMethods((c) => ({
                                ...c,
                                [request._id]: e.target.value,
                              }))
                            }
                            className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          >
                            <option value="">Select method</option>
                            {(isCod
                              ? [
                                "bkash",
                                "nagad",
                                "rocket",
                                "bank_transfer",
                                "store_credit",
                                "wallet",
                              ]
                              : ["original_payment"]
                            ).map((m) => (
                              <option key={m} value={m}>
                                {m.replace(/_/g, " ")}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        </div>
                      </label>

                      <label className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Settlement reference (optional)
                        </span>
                        <input
                          value={refundReferences[request._id] || ""}
                          onChange={(e) =>
                            setRefundReferences((c) => ({
                              ...c,
                              [request._id]: e.target.value,
                            }))
                          }
                          maxLength={120}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </label>
                    </>
                  )}

                  <label className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Staff note
                      {noteRequired && (
                        <span className="ml-1 text-rose-600 dark:text-rose-400">
                          (required)
                        </span>
                      )}
                    </span>
                    <textarea
                      value={notes[request._id] || ""}
                      onChange={(e) =>
                        setNotes((c) => ({ ...c, [request._id]: e.target.value }))
                      }
                      maxLength={1000}
                      rows={3}
                      placeholder={
                        noteRequired
                          ? "Document the decision. Partial item refunds exclude shipping; a full-order refund includes the remaining order total."
                          : "Add an internal note (optional)…"
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> No further actions — this
                request is complete.
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Close
            </button>
            {options.length > 0 && (
              <button
                onClick={() => void onUpdate(request)}
                disabled={
                  savingId === request._id ||
                  (noteRequired && !notes[request._id]?.trim())
                }
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingId === request._id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Update request
                  </>
                )}
              </button>
            )}
          </div>
        </aside>

        <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}</style>
      </div>
    );
  };

/* ---------------------------------------------------------------- */
/* InfoCard                                                          */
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
    <div className="space-y-1">{children}</div>
  </div>
);