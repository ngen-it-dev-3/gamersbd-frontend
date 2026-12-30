"use client";

import { useCallback, useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";

type TriggerType =
  | "first_visit"
  | "repeat_visit"
  | "returning_visitor"
  | "wishlist"
  | "abandoned_cart"
  | "purchase"
  | "inactive_customer"
  | "weekly_event";

interface Campaign {
  _id: string;
  name: string;
  triggerType: TriggerType;
  targetAudience: string;
  categoryIds: string[];
  productIds: string[];
  offerType: string;
  discountType: "percentage" | "fixed" | "bogo" | "bundle";
  discountValue: number;
  couponCode: string;
  drawerPosition: "left" | "right" | "bottom";
  startsAt: string;
  endsAt: string;
  stockLimit: number | null;
  minimumMargin: number | null;
  optInRequired: boolean;
  isActive: boolean;
}

const emptyCampaign = (): Omit<Campaign, "_id"> => ({
  name: "",
  triggerType: "first_visit",
  targetAudience: "all",
  categoryIds: [],
  productIds: [],
  offerType: "Promo",
  discountType: "percentage",
  discountValue: 10,
  couponCode: "",
  drawerPosition: "right",
  startsAt: new Date().toISOString().slice(0, 16),
  endsAt: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
  stockLimit: null,
  minimumMargin: null,
  optInRequired: false,
  isActive: true,
});

const triggerLabels: Record<TriggerType, string> = {
  first_visit: "First visit",
  repeat_visit: "Repeat visit / product dwell",
  returning_visitor: "Returning visitor",
  wishlist: "Wishlist / followed category",
  abandoned_cart: "Abandoned cart",
  purchase: "Purchase / delivery",
  inactive_customer: "Inactive customer",
  weekly_event: "Weekly / event",
};

export default function MarketingAutomation() {
  const { token } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [form, setForm] = useState(emptyCampaign);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const response = await fetch(`${API_ROOT_URL}/marketing-automation/admin`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const data = await response.json();
    if (response.ok) setCampaigns(data.campaigns || []);
    setLoading(false);
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return;
    const response = await fetch(
      `${API_ROOT_URL}/marketing-automation${editingId ? `/${editingId}` : ""}`,
      {
        method: editingId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          startsAt: new Date(form.startsAt).toISOString(),
          endsAt: new Date(form.endsAt).toISOString(),
        }),
      },
    );
    const data = await response.json();
    if (!response.ok) {
      setNotice(data.message || "Could not save campaign");
      return;
    }
    setNotice("Campaign saved");
    setForm(emptyCampaign());
    setEditingId(null);
    await load();
  };

  const toggle = async (campaign: Campaign) => {
    if (!token) return;
    await fetch(`${API_ROOT_URL}/marketing-automation/${campaign._id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...campaign, isActive: !campaign.isActive }),
    });
    await load();
  };

  const remove = async (id: string) => {
    if (!token) return;
    await fetch(`${API_ROOT_URL}/marketing-automation/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await load();
  };

  return (
    <>
      <PageMeta title="Marketing Automation | GamersBD Admin" description="Configure automated promotions" />
      <main className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Marketing automation</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Configure trigger-based campaigns without code changes.
          </p>
          {notice && <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

          <form onSubmit={save} className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="text-sm font-semibold">Campaign name</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label>
              <span className="text-sm font-semibold">Trigger</span>
              <select value={form.triggerType} onChange={(e) => setForm({ ...form, triggerType: e.target.value as TriggerType })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
                {Object.entries(triggerLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>
              <span className="text-sm font-semibold">Audience</span>
              <select value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">
                <option value="all">Everyone</option><option value="guest">Guest</option><option value="logged_in">Logged in</option><option value="customer">Customer</option><option value="adult">Adult</option>
              </select>
            </label>
            <label><span className="text-sm font-semibold">Offer type</span><select value={form.offerType} onChange={(e) => setForm({ ...form, offerType: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950">{["Promo", "Coupon", "Buy & get free", "Stock clearance", "Festival", "Flash deal", "Bundle"].map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span className="text-sm font-semibold">Discount type</span><select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as Campaign["discountType"] })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="percentage">Percentage</option><option value="fixed">Fixed</option><option value="bogo">Buy & get free</option><option value="bundle">Bundle</option></select></label>
            <label><span className="text-sm font-semibold">Discount value</span><input type="number" min="0" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            <label><span className="text-sm font-semibold">Drawer position</span><select value={form.drawerPosition} onChange={(e) => setForm({ ...form, drawerPosition: e.target.value as Campaign["drawerPosition"] })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="left">Left</option><option value="right">Right</option><option value="bottom">Bottom</option></select></label>
            <label><span className="text-sm font-semibold">Starts at</span><input type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            <label><span className="text-sm font-semibold">Ends at</span><input type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            <label><span className="text-sm font-semibold">Stock limit</span><input type="number" min="0" value={form.stockLimit ?? ""} onChange={(e) => setForm({ ...form, stockLimit: e.target.value === "" ? null : Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            <label><span className="text-sm font-semibold">Minimum margin (%)</span><input type="number" min="0" max="100" value={form.minimumMargin ?? ""} onChange={(e) => setForm({ ...form, minimumMargin: e.target.value === "" ? null : Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.optInRequired} onChange={(e) => setForm({ ...form, optInRequired: e.target.checked })} /> Opt-in required</label>
            <button type="submit" className="rounded-xl bg-orange-600 px-5 py-2.5 font-bold text-white sm:col-span-2">{editingId ? "Update campaign" : "Create campaign"}</button>
          </form>

          <section className="mt-8">
            <h2 className="mb-3 text-xl font-bold dark:text-white">Campaigns</h2>
            {loading ? <p>Loading…</p> : campaigns.map((campaign) => (
              <article key={campaign._id} className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div><h3 className="font-bold dark:text-white">{campaign.name}</h3><p className="text-xs text-slate-500">{triggerLabels[campaign.triggerType]} · {campaign.drawerPosition}</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => void toggle(campaign)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-white dark:text-slate-950">{campaign.isActive ? "Disable" : "Enable"}</button>
                  <button type="button" onClick={() => { setEditingId(campaign._id); setForm({ ...campaign, startsAt: campaign.startsAt.slice(0, 16), endsAt: campaign.endsAt.slice(0, 16) }); }} className="rounded-lg border px-3 py-2 text-xs font-bold">Edit</button>
                  <button type="button" onClick={() => void remove(campaign._id)} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-600">Delete</button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}
