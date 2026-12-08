"use client";

import React, { useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import { useAuth } from "../../context/AuthContext";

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
}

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
});

export default function Coupons() {
  const { token } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);

  const loadCoupons = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_ROOT_URL}/coupons`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load coupons");
      setCoupons(data.coupons);
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not load coupons",
        error: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) void loadCoupons();
  }, [token]);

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
    });
    setNotice(null);
  };

  const saveCoupon = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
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
          minOrderAmount: Number(form.minOrderAmount),
          maxDiscount: form.maxDiscount || null,
          usageLimit: form.usageLimit || null,
          startsAt: new Date(form.startsAt).toISOString(),
          expiresAt: new Date(form.expiresAt).toISOString(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save coupon");
      setNotice({ text: editingId ? "Coupon updated" : "Coupon created", error: false });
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

  const setCouponActive = async (coupon: Coupon) => {
    if (!token) return;
    setNotice(null);
    try {
      const response = await fetch(`${API_ROOT_URL}/coupons/${coupon._id}/active`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not change coupon status");
      setCoupons((current) =>
        current.map((item) => item._id === coupon._id ? data.coupon : item),
      );
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not change coupon status",
        error: true,
      });
    }
  };

  return (
    <div>
      <PageMeta title="Coupons | GamersBD Admin" description="Manage checkout coupons" />
      <PageBreadcrumb pageTitle="Coupons & Discounts" />
      <div className="grid gap-6 xl:grid-cols-[minmax(320px,0.8fr)_1.2fr]">
        <form onSubmit={saveCoupon} className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h2 className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">
            {editingId ? "Edit coupon" : "Create coupon"}
          </h2>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
            Discount is recalculated by the server during checkout.
          </p>

          <div className="space-y-4">
            <label className="block text-sm text-gray-700 dark:text-gray-300">
              Coupon code
              <input required minLength={3} maxLength={32} value={form.code} onChange={(event) => updateForm("code", event.target.value.toUpperCase())} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700" />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Discount type
                <select value={form.type} onChange={(event) => updateForm("type", event.target.value as CouponForm["type"])} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900">
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed BDT</option>
                </select>
              </label>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Value
                <input required type="number" min="0.01" step="0.01" max={form.type === "percentage" ? 100 : undefined} value={form.value} onChange={(event) => updateForm("value", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700" />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Minimum order (৳)
                <input type="number" min="0" step="0.01" value={form.minOrderAmount} onChange={(event) => updateForm("minOrderAmount", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700" />
              </label>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Max discount (৳, optional)
                <input type="number" min="0.01" step="0.01" value={form.maxDiscount} onChange={(event) => updateForm("maxDiscount", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700" />
              </label>
            </div>

            <label className="block text-sm text-gray-700 dark:text-gray-300">
              Usage limit (optional)
              <input type="number" min="1" step="1" value={form.usageLimit} onChange={(event) => updateForm("usageLimit", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700" />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Starts
                <input required type="datetime-local" value={form.startsAt} onChange={(event) => updateForm("startsAt", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-2 py-2 dark:border-gray-700" />
              </label>
              <label className="block text-sm text-gray-700 dark:text-gray-300">
                Expires
                <input required type="datetime-local" value={form.expiresAt} onChange={(event) => updateForm("expiresAt", event.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 bg-transparent px-2 py-2 dark:border-gray-700" />
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={form.isActive} onChange={(event) => updateForm("isActive", event.target.checked)} />
              Enabled immediately
            </label>
          </div>

          {notice && (
            <p role="status" className={`mt-4 text-sm ${notice.error ? "text-red-600" : "text-green-600"}`}>
              {notice.text}
            </p>
          )}
          <div className="mt-5 flex gap-3">
            <Button disabled={isSaving}>{isSaving ? "Saving…" : editingId ? "Save changes" : "Create coupon"}</Button>
            {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700">Cancel edit</button>}
          </div>
        </form>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Coupons</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Disable a code instantly without deleting its usage history.</p>
            </div>
            <button type="button" onClick={() => void loadCoupons()} className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700">Refresh</button>
          </div>
          {isLoading ? (
            <p className="text-sm text-gray-500">Loading coupons…</p>
          ) : coupons.length === 0 ? (
            <p className="text-sm text-gray-500">No coupons created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-gray-200 text-gray-500 dark:border-gray-800">
                  <tr><th className="py-3">Code</th><th>Discount</th><th>Usage</th><th>Expires</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {coupons.map((coupon) => (
                    <tr key={coupon._id} className="text-gray-700 dark:text-gray-300">
                      <td className="py-3 font-semibold">{coupon.code}</td>
                      <td>{coupon.type === "percentage" ? `${coupon.value}%` : `৳${coupon.value}`}</td>
                      <td>{coupon.usedCount}{coupon.usageLimit == null ? " / ∞" : ` / ${coupon.usageLimit}`}</td>
                      <td>{new Date(coupon.expiresAt).toLocaleDateString()}</td>
                      <td>{coupon.isActive ? "Enabled" : "Disabled"}</td>
                      <td>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => editCoupon(coupon)} className="rounded-md border border-gray-300 px-2 py-1 text-xs dark:border-gray-700">Edit</button>
                          <button type="button" onClick={() => void setCouponActive(coupon)} className="rounded-md border border-gray-300 px-2 py-1 text-xs dark:border-gray-700">{coupon.isActive ? "Turn off" : "Enable"}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
