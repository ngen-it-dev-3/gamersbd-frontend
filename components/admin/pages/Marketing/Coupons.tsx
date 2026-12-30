"use client";

import React, { useCallback, useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";
import {
  TicketIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  Ticket,
  Calendar,
  AlertCircle,
} from "lucide-react";
import {
  ArrowPathIcon,
  PencilSquareIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Coupon {
  _id: string;
  code: string;
  type: "fixed" | "percentage";
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  startsAt: string;
  expiresAt: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  firstOrderOnly: boolean;
  audienceZone: "Sports" | "Gym" | "Kids" | "Gaming" | "All";
}

interface CouponForm {
  code: string;
  type: "fixed" | "percentage";
  value: string;
  minOrderAmount: string;
  maxDiscount: string;
  usageLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
  firstOrderOnly: boolean;
  audienceZone: Coupon["audienceZone"];
}

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const localDateTimeValue = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
};

const emptyForm = (): CouponForm => ({
  code: "",
  type: "percentage",
  value: "",
  minOrderAmount: "0",
  maxDiscount: "",
  usageLimit: "",
  startsAt: localDateTimeValue(new Date()),
  expiresAt: localDateTimeValue(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
  isActive: true,
  firstOrderOnly: false,
  audienceZone: "All",
});

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:!border-slate-700 dark:!bg-slate-800 dark:!text-white dark:placeholder:text-slate-400 dark:focus:!bg-slate-800";

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function Coupons() {
  const { token } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(
    null,
  );

  /* ------------------ Load ------------------ */
  const loadCoupons = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/coupons`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load coupons");
      setCoupons(data.coupons || []);
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not load coupons",
        error: true,
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) void loadCoupons();
  }, [loadCoupons, token]);

  /* ------------------ Form ------------------ */
  const updateForm = <K extends keyof CouponForm>(
    key: K,
    value: CouponForm[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
  };

  const editCoupon = (coupon: Coupon) => {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      minOrderAmount: String(coupon.minOrderAmount),
      maxDiscount: coupon.maxDiscount == null ? "" : String(coupon.maxDiscount),
      usageLimit: coupon.usageLimit == null ? "" : String(coupon.usageLimit),
      startsAt: localDateTimeValue(new Date(coupon.startsAt)),
      expiresAt: localDateTimeValue(new Date(coupon.expiresAt)),
      isActive: coupon.isActive,
      firstOrderOnly: coupon.firstOrderOnly === true,
      audienceZone: coupon.audienceZone || "All",
    });
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ------------------ Save ------------------ */
  const saveCoupon = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    if (new Date(form.expiresAt) <= new Date(form.startsAt)) {
      setNotice({
        text: "Expiration date must be after the start date.",
        error: true,
      });
      return;
    }

    setIsSaving(true);
    setNotice(null);
    try {
      const endpoint = editingId
        ? `${API_ROOT_URL}/coupons/${editingId}`
        : `${API_ROOT_URL}/coupons`;
      const response = await fetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          code: form.code.trim().toUpperCase(),
          value: Number(form.value),
          minOrderAmount: Number(form.minOrderAmount || 0),
          maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
          usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
          startsAt: new Date(form.startsAt).toISOString(),
          expiresAt: new Date(form.expiresAt).toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save coupon");
      setNotice({
        text: editingId
          ? "Coupon updated successfully."
          : "Coupon created successfully.",
        error: false,
      });
      resetForm();
      await loadCoupons();
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not save coupon",
        error: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  /* ------------------ Toggle ------------------ */
  const setCouponActive = async (coupon: Coupon) => {
    if (!token) return;
    setNotice(null);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/coupons/${coupon._id}/active`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: !coupon.isActive }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Could not change coupon status");
      setCoupons((current) =>
        current.map((item) => (item._id === coupon._id ? data.coupon : item)),
      );
      setNotice({
        text: `Coupon "${coupon.code}" ${data.coupon.isActive ? "enabled" : "disabled"
          }.`,
        error: false,
      });
    } catch (error) {
      setNotice({
        text:
          error instanceof Error
            ? error.message
            : "Could not change coupon status",
        error: true,
      });
    }
  };

  /* ------------------ Render ------------------ */
  return (
    <>
      <PageMeta
        title="Coupons | GamersBD Admin"
        description="Manage checkout coupons"
      />

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8">
            <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Ticket className="h-3.5 w-3.5" />
              Marketing
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Coupons &amp; Discounts
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Create promotional codes to offer your customers discounts at
              checkout.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(320px,0.9fr)_1.1fr]">
            {/* Left: Form */}
            <form
              onSubmit={saveCoupon}
              className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-6 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {editingId ? "Edit coupon" : "Create coupon"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Discount is recalculated by the server at checkout.
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setNotice(null);
                    }}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    title="Cancel edit"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Coupon Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    minLength={3}
                    maxLength={32}
                    value={form.code}
                    onChange={(e) =>
                      updateForm("code", e.target.value.toUpperCase())
                    }
                    placeholder="e.g. SUMMER20"
                    className={`${inputClass} font-mono placeholder:font-sans`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Discount Type
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) =>
                        updateForm(
                          "type",
                          e.target.value as CouponForm["type"],
                        )
                      }
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed (৳)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Value <span className="text-rose-500">*</span>
                    </label>
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      max={form.type === "percentage" ? 100 : undefined}
                      value={form.value}
                      onChange={(e) => updateForm("value", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Min Order (৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.minOrderAmount}
                      onChange={(e) =>
                        updateForm("minOrderAmount", e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Max Discount (৳)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.maxDiscount}
                      onChange={(e) =>
                        updateForm("maxDiscount", e.target.value)
                      }
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.usageLimit}
                    onChange={(e) => updateForm("usageLimit", e.target.value)}
                    placeholder="Optional (unlimited if empty)"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Starts At
                    </label>
                    <input
                      required
                      type="datetime-local"
                      value={form.startsAt}
                      onChange={(e) => updateForm("startsAt", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Expires At
                    </label>
                    <input
                      required
                      type="datetime-local"
                      value={form.expiresAt}
                      onChange={(e) => updateForm("expiresAt", e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 pt-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateForm("isActive", e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  Enable immediately
                </label>
                <label className="flex cursor-pointer items-center gap-2 pt-2 text-sm text-slate-700 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.firstOrderOnly}
                    onChange={(e) => updateForm("firstOrderOnly", e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  First order only
                </label>
                <label>
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Audience zone
                  </span>
                  <select
                    value={form.audienceZone}
                    onChange={(e) =>
                      updateForm("audienceZone", e.target.value as Coupon["audienceZone"])
                    }
                    className={inputClass}
                  >
                    {["All", "Sports", "Gym", "Kids", "Gaming"].map((zone) => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Notice */}
              {notice && (
                <div
                  role={notice.error ? "alert" : "status"}
                  className={`mt-5 flex items-start gap-2 rounded-xl border p-3 text-sm ${notice.error
                      ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                    }`}
                >
                  {notice.error ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
                  ) : (
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
                  )}
                  {notice.text}
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <ArrowPathIcon className="h-4 w-4 animate-spin" /> Saving…
                    </>
                  ) : editingId ? (
                    "Save Changes"
                  ) : (
                    <>
                      <PlusIcon className="h-4 w-4" /> Create Coupon
                    </>
                  )}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setNotice(null);
                    }}
                    disabled={isSaving}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            {/* Right: List */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 p-6 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Coupons List
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Disable a code instantly without deleting its history.
                  </p>
                </div>
              </div>

              {isLoading ? (
                <div className="space-y-4 p-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex animate-pulse items-center gap-4">
                      <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                  ))}
                </div>
              ) : coupons.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                    <TicketIcon className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    No coupons yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Create your first coupon to offer discounts.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="px-6 py-3.5">Code</th>
                        <th className="px-6 py-3.5">Discount</th>
                        <th className="px-6 py-3.5">Usage</th>
                        <th className="px-6 py-3.5">Expires</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {coupons.map((coupon) => {
                        const isExpired =
                          new Date(coupon.expiresAt) < new Date();
                        const statusLabel = isExpired
                          ? "Expired"
                          : coupon.isActive
                            ? "Active"
                            : "Inactive";
                        const statusClass = isExpired
                          ? "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300"
                          : coupon.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                            : "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300";

                        return (
                          <tr
                            key={coupon._id}
                            className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                          >
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700 ring-1 ring-inset ring-slate-500/20 dark:bg-slate-800 dark:text-slate-200">
                                <TicketIcon className="h-3.5 w-3.5" />{" "}
                                {coupon.code}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900 dark:text-white">
                              {coupon.type === "percentage"
                                ? `${coupon.value}% OFF`
                                : `৳${coupon.value} OFF`}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600 dark:text-slate-300">
                              {coupon.usedCount} used{" "}
                              {coupon.usageLimit == null
                                ? "(∞ limit)"
                                : `/ ${coupon.usageLimit}`}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />{" "}
                                {new Date(coupon.expiresAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${statusClass}`}
                              >
                                {statusLabel}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => editCoupon(coupon)}
                                  className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                                  title="Edit coupon"
                                >
                                  <PencilSquareIcon className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void setCouponActive(coupon)}
                                  className={`cursor-pointer rounded-lg p-2 transition ${coupon.isActive
                                      ? "text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                      : "text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"
                                    }`}
                                  title={coupon.isActive ? "Disable" : "Enable"}
                                >
                                  {coupon.isActive ? (
                                    <XCircleIcon className="h-4 w-4" />
                                  ) : (
                                    <CheckCircleIcon className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
