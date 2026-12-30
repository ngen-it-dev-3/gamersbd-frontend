"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { API_ROOT_URL } from "@/services/apiBase";

interface AutomationCampaign {
  _id: string;
  name: string;
  triggerType: string;
  offerType: string;
  discountType: "percentage" | "fixed" | "bogo" | "bundle";
  discountValue: number;
  couponCode?: string;
  drawerPosition: "left" | "right" | "bottom";
  optInRequired: boolean;
}

const storageKey = "gamersbd-marketing-drawer-dismissed";

export default function MarketingAutomationDrawer() {
  const [campaign, setCampaign] = useState<AutomationCampaign | null>(null);

  useEffect(() => {
    const dismissed = window.localStorage.getItem(storageKey);
    if (dismissed) return;
    const controller = new AbortController();
    const previousVisit = Number(window.localStorage.getItem("gamersbd-last-visit") || "0");
    const now = Date.now();
    const visitCount =
      Number(window.localStorage.getItem("gamersbd-visit-count") || "0") + 1;
    const triggerTypes = [
      visitCount === 1 ? "first_visit" : "repeat_visit",
    ];
    if (previousVisit > 0 && now - previousVisit > 7 * 86400000) {
      triggerTypes.push("returning_visitor");
    }
    if (
      window.localStorage.getItem("gamersbd-guest-wishlist") ||
      window.localStorage.getItem("gamersbd-category-landing-saved")
    ) {
      triggerTypes.push("wishlist");
    }
    if (
      window.localStorage.getItem("gamersbd_cart_updated_at") &&
      now -
        Number(window.localStorage.getItem("gamersbd_cart_updated_at") || "0") >
        2 * 3600000
    ) {
      triggerTypes.push("abandoned_cart");
    }
    if (new Date().getDay() === 1) triggerTypes.push("weekly_event");
    window.localStorage.setItem("gamersbd-visit-count", String(visitCount));
    window.localStorage.setItem("gamersbd-last-visit", String(now));

    Promise.all(
      triggerTypes.map((triggerType) =>
        fetch(
          `${API_ROOT_URL}/marketing-automation/resolve?triggerType=${encodeURIComponent(triggerType)}`,
          { signal: controller.signal, cache: "no-store" },
        ).then((response) => response.json()),
      ),
    )
      .then((responses) => {
        const matched = responses
          .flatMap((data) =>
            data.success && Array.isArray(data.campaigns)
              ? data.campaigns
              : [],
          )
          .sort(
            (left, right) =>
              new Date(right.updatedAt || 0).getTime() -
              new Date(left.updatedAt || 0).getTime(),
          );
        if (matched.length) setCampaign(matched[0]);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const dismiss = () => {
    window.localStorage.setItem(storageKey, campaign?._id || "dismissed");
    setCampaign(null);
  };

  if (!campaign) return null;

  const positionClass =
    campaign.drawerPosition === "left"
      ? "bottom-4 left-4"
      : campaign.drawerPosition === "bottom"
        ? "bottom-4 left-1/2 -translate-x-1/2"
        : "bottom-4 right-4";
  const offer =
    campaign.discountType === "percentage"
      ? `${campaign.discountValue}% OFF`
      : campaign.discountType === "fixed"
        ? `৳${campaign.discountValue} OFF`
        : campaign.offerType;

  return (
    <aside
      role="dialog"
      aria-label={campaign.name}
      className={`fixed z-[80] w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 ${positionClass}`}
    >
      <button type="button" onClick={dismiss} aria-label="Dismiss offer" className="absolute right-3 top-3 text-slate-500">
        <X className="h-4 w-4" />
      </button>
      <div className="text-xs font-bold uppercase tracking-wider text-orange-600">{campaign.offerType}</div>
      <h2 className="mt-2 pr-6 text-xl font-bold text-slate-950 dark:text-white">{campaign.name}</h2>
      <p className="mt-2 text-3xl font-black text-orange-600">{offer}</p>
      {campaign.couponCode && <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">Code: {campaign.couponCode}</p>}
      <div className="mt-5 flex gap-2">
        <Link href="/promotions" className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white dark:bg-white dark:text-slate-950">Continue shopping</Link>
        <button type="button" onClick={dismiss} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold dark:border-slate-700">Dismiss</button>
      </div>
    </aside>
  );
}
