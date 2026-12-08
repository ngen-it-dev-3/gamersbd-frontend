"use client";

import React, { useCallback, useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";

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
  order: {
    _id: string;
    orderNumber: string;
    payment: { method: string };
    user: { name?: string; email?: string };
  };
}

const actionsFor = (request: AfterSalesRequest) => {
  if (request.status === "requested") return [["approve", "Approve"], ["reject", "Reject"]];
  if (request.status === "approved") return [["receive", "Received for inspection"]];
  if (request.status === "inspection") {
    return request.type === "return"
      ? [["approve_refund", "Approve refund"], ["reject", "Reject"]]
      : [["start_repair", "Start repair"], ["reject", "Reject"]];
  }
  if (request.status === "repairing") {
    return [["repair_complete", "Repair complete"], ["approve_replacement", "Approve replacement"]];
  }
  if (request.status === "replacement_approved") {
    return [["replacement_sent", "Replacement sent"], ["replacement_unavailable", "Replacement unavailable"]];
  }
  if (request.status === "replacement_unavailable") return [["approve_refund", "Approve refund"]];
  if (["repair_completed", "replacement_completed", "refund_initiated"].includes(request.status)) {
    return [["complete", "Complete request"]];
  }
  if (request.status === "refund_approved") return [["refund_initiated", "Record refund initiated"]];
  return [];
};

const defaultActionFor = (request: AfterSalesRequest) => actionsFor(request)[0]?.[0] || "";

export default function AfterSalesRequests() {
  const { token } = useAuth();
  const [requests, setRequests] = useState<AfterSalesRequest[]>([]);
  const [actions, setActions] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [refundMethods, setRefundMethods] = useState<Record<string, string>>({});
  const [refundReferences, setRefundReferences] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/after-sales/admin`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load requests.");
      setRequests(data.requests);
      setActions(
        Object.fromEntries(
          data.requests.map((request: AfterSalesRequest) => [
            request._id,
            defaultActionFor(request),
          ]),
        ),
      );
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const updateRequest = async (request: AfterSalesRequest) => {
    if (!token) return;
    const action = actions[request._id] || defaultActionFor(request);
    setSavingId(request._id);
    setError("");
    try {
      const response = await fetch(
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
            refundMethod: refundMethods[request._id] || (
              request.order.payment.method === "cash_on_delivery" ? "" : "original_payment"
            ),
            refundReference: refundReferences[request._id] || "",
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update the request.");
      await loadRequests();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update the request.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <>
      <PageMeta title="Returns & Warranty | GamersBD Admin" description="Review customer return and warranty requests." />
      <PageBreadcrumb pageTitle="Returns & Warranty" />
      <div className="space-y-5">
        {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">Loading requests…</div>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">No return or warranty requests.</div>
        ) : requests.map((request) => {
          const options = actionsFor(request);
          const isCod = request.order.payment.method === "cash_on_delivery";
          const selectedAction = actions[request._id] || defaultActionFor(request);
          const noteRequired = ["reject", "approve_refund"].includes(selectedAction);
          return (
            <article key={`${request.order._id}-${request._id}`} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    {request.type === "return" ? "Return / refund" : "Warranty"} · Order {request.order.orderNumber}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {request.order.user?.name || "Customer"} {request.order.user?.email ? `(${request.order.user.email})` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                  {request.status.replace(/_/g, " ")}
                </span>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-gray-600 dark:text-gray-300 sm:grid-cols-2">
                <p><span className="font-medium">Reason:</span> {request.reason.replace(/_/g, " ")}</p>
                <p><span className="font-medium">Payment:</span> {request.order.payment.method.replace(/_/g, " ")}</p>
                <p className="sm:col-span-2"><span className="font-medium">Items:</span> {request.items.map((item) => `${item.nameAtRequest} × ${item.quantity}`).join(", ")}</p>
                <p className="sm:col-span-2 whitespace-pre-wrap"><span className="font-medium">Customer details:</span> {request.details}</p>
                {request.refundInitiatedAt && (
                  <p className="sm:col-span-2">
                    Refund initiation recorded {new Date(request.refundInitiatedAt).toLocaleDateString()}
                    {request.refundExpectedBy ? ` · expected processing by ${new Date(request.refundExpectedBy).toLocaleDateString()}` : ""}.
                    Gateway settlement is not verified by this record.
                  </p>
                )}
                {!request.refundInitiatedAt && request.refundApprovedAt && request.refundExpectedBy && (
                  <p className="sm:col-span-2">
                    Refund approved {new Date(request.refundApprovedAt).toLocaleDateString()}; initiate it 3–7 business days after approval, by {new Date(request.refundExpectedBy).toLocaleDateString()}.
                  </p>
                )}
              </div>
              {options.length > 0 && (
                <div className="mt-5 grid gap-3 border-t border-gray-200 pt-4 dark:border-gray-800 sm:grid-cols-2">
                  <label className="text-sm text-gray-700 dark:text-gray-300">
                    Next action
                    <select
                      value={actions[request._id] || defaultActionFor(request)}
                      onChange={(event) => setActions((current) => ({ ...current, [request._id]: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    >
                      {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  {selectedAction === "refund_initiated" && (
                    <label className="text-sm text-gray-700 dark:text-gray-300">
                      Refund method
                      <select
                        value={refundMethods[request._id] || (isCod ? "" : "original_payment")}
                        onChange={(event) => setRefundMethods((current) => ({ ...current, [request._id]: event.target.value }))}
                        className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      >
                        <option value="">Select method</option>
                        {(isCod
                          ? ["bkash", "nagad", "rocket", "bank_transfer", "store_credit", "wallet"]
                          : ["original_payment"]
                        ).map((method) => <option key={method} value={method}>{method.replace(/_/g, " ")}</option>)}
                      </select>
                    </label>
                  )}
                  {selectedAction === "refund_initiated" && (
                    <label className="text-sm text-gray-700 dark:text-gray-300">
                      Settlement reference (optional)
                      <input
                        value={refundReferences[request._id] || ""}
                        onChange={(event) => setRefundReferences((current) => ({ ...current, [request._id]: event.target.value }))}
                        maxLength={120}
                        className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                      />
                    </label>
                  )}
                  <label className="text-sm text-gray-700 dark:text-gray-300 sm:col-span-2">
                    Staff note {noteRequired && "(required; include shipping-fee decision for refund approval)"}
                    <textarea
                      value={notes[request._id] || ""}
                      onChange={(event) => setNotes((current) => ({ ...current, [request._id]: event.target.value }))}
                      maxLength={1000}
                      rows={2}
                      className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    />
                  </label>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => void updateRequest(request)}
                      disabled={savingId === request._id || (noteRequired && !notes[request._id]?.trim())}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {savingId === request._id ? "Saving…" : "Update request"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
