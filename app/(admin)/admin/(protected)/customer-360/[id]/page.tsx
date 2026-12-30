"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "@/components/admin/context/AuthContext";

type Tab = "Overview" | "Site Movement" | "Module Usage" | "Seen Products" | "Wishlist" | "Cart" | "AI Chats";

interface CustomerJourneyEvent {
  eventType: string;
  productId?: string;
  productName?: string | null;
  pathname?: string;
  occurredAt: string;
  metadata?: Record<string, unknown>;
}

interface CustomerJourney {
  browserId: string;
  consentedAt: string;
  events: CustomerJourneyEvent[];
}

interface CustomerJourneyResponse {
  success: boolean;
  journey?: CustomerJourney;
}

const getProductName = (event: CustomerJourneyEvent, fallback: string) =>
  event.productName ||
  (typeof event.metadata?.productName === "string"
    ? event.metadata.productName
    : undefined) ||
  event.productId ||
  fallback;

export default function Customer360Page() {
  const params = useParams<{ id: string }>();
  const { token } = useAuth();
  const [tab, setTab] = useState<Tab>("Overview");
  const [journey, setJourney] = useState<CustomerJourney | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token || !params?.id) return;
    setLoading(true);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/tracking/journey/user/${encodeURIComponent(params.id)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );
      const data = (await response.json()) as CustomerJourneyResponse;
      if (response.ok && data.success) setJourney(data.journey || null);
      else setJourney(null);
    } finally {
      setLoading(false);
    }
  }, [params?.id, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const events = journey?.events ?? [];

  return (
    <main className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Customer 360°</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Consent-based customer activity profile
        </p>

        <div className="mt-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          {(["Overview", "Site Movement", "Module Usage", "Seen Products", "Wishlist", "Cart", "AI Chats"] as Tab[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`rounded-xl px-3 py-2 text-sm font-bold ${
                tab === item
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          {loading ? (
            <p className="text-slate-500">Loading customer activity…</p>
          ) : !journey ? (
            <p className="text-slate-500">No consented activity found for this customer.</p>
          ) : tab === "Overview" ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div><p className="text-xs text-slate-500">Session/browser ID</p><p className="break-all font-semibold dark:text-white">{journey.browserId}</p></div>
              <div><p className="text-xs text-slate-500">Consent started</p><p className="font-semibold dark:text-white">{new Date(journey.consentedAt).toLocaleString()}</p></div>
              <div><p className="text-xs text-slate-500">Recorded events</p><p className="font-semibold dark:text-white">{events.length}</p></div>
            </div>
          ) : tab === "Site Movement" ? (
            <div className="space-y-2">
              {events
                .filter((event) => event.pathname)
                .map((event, index) => (
                  <div key={`${event.occurredAt}-${index}`} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <span className="font-semibold dark:text-white">{event.pathname}</span>
                    <span className="text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString()}</span>
                  </div>
                ))}
            </div>
          ) : tab === "Seen Products" ? (
            <div className="space-y-2">
              {events.filter((event) => event.eventType === "product_view").map((event, index) => (
                <div key={`${event.occurredAt}-${index}`} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="font-semibold dark:text-white">
                    {getProductName(event, "Product unavailable")}
                  </p>
                  <p className="text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : tab === "Module Usage" ? (
            <div className="space-y-2">
              {events
                .filter((event) =>
                  ["module_click", "filter", "search", "coupon_copy", "coupon_apply", "drawer_save", "drawer_dismiss", "checkout_dropoff"].includes(event.eventType),
                )
                .map((event, index) => (
                  <div key={`${event.occurredAt}-${index}`} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <span className="font-semibold dark:text-white">{event.eventType.replaceAll("_", " ")}</span>
                    <span className="max-w-lg truncate text-xs text-slate-500">{JSON.stringify(event.metadata || {})}</span>
                  </div>
                ))}
            </div>
          ) : tab === "Wishlist" ? (
            <div className="space-y-2">
              {events
                .filter((event) => event.eventType === "wishlist")
                .map((event, index) => (
                  <div key={`${event.occurredAt}-${index}`} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="font-semibold dark:text-white">
                      {getProductName(event, "Wishlist activity")}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString()}</p>
                  </div>
                ))}
            </div>
          ) : tab === "Cart" ? (
            <div className="space-y-2">
              {events
                .filter((event) => ["cart_add", "checkout_dropoff"].includes(event.eventType))
                .map((event, index) => (
                  <div key={`${event.occurredAt}-${index}`} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="font-semibold dark:text-white">{event.eventType.replaceAll("_", " ")}</p>
                    <p className="text-xs text-slate-500">
                      {getProductName(event, "Cart activity")}
                      {" · "}{new Date(event.occurredAt).toLocaleString()}
                    </p>
                  </div>
                ))}
            </div>
          ) : tab === "AI Chats" ? (
            <div className="space-y-2">
              {events.filter((event) => event.eventType === "ai_chat").map((event, index) => (
                <div key={`${event.occurredAt}-${index}`} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="whitespace-pre-wrap text-sm dark:text-white">{JSON.stringify(event.metadata)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No dedicated records are available for this tab yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
