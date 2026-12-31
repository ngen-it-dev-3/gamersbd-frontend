"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "@/components/admin/context/AuthContext";
import CartProductImage from "@/components/Cart/CartProductImage";

type Tab = "Overview" | "Site Movement" | "Seen Products" | "Wishlist" | "Cart" | "AI Chats";

interface CustomerJourneyEvent {
  eventType: string;
  productId?: string;
  productName?: string | null;
  productImage?: string | null;
  pathname?: string;
  occurredAt: string;
  metadata?: Record<string, unknown>;
}

interface CustomerJourneyProduct {
  id: string;
  productId: string;
  name: string;
  image?: string | null;
  addedAt?: string;
  quantity?: number;
}

interface CustomerJourney {
  browserId: string;
  consentedAt: string;
  lastUpdatedAt?: string;
  clientDetails?: {
    browserName?: string | null;
    ipAddress?: string | null;
    location?: {
      countryName?: string | null;
      countryCode?: string | null;
    } | null;
    timeZone?: string | null;
    lastSeenAt?: string | null;
  } | null;
  events: CustomerJourneyEvent[];
  wishlistItems?: CustomerJourneyProduct[];
  cartItems?: CustomerJourneyProduct[];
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

function ProductCard({
  productId,
  name,
  image,
  detail,
}: {
  productId: string;
  name: string;
  image?: string | null;
  detail: string;
}) {
  const content = (
    <>
      <div className="aspect-square overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        <CartProductImage src={image} alt={name} />
      </div>
      <div className="mt-3 min-w-0">
        <p className="truncate font-semibold text-slate-900 dark:text-white">
          {name}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {detail}
        </p>
      </div>
    </>
  );

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      {productId ? (
        <Link href={`/product/${encodeURIComponent(productId)}`} className="block">
          {content}
        </Link>
      ) : (
        content
      )}
    </article>
  );
}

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
  const wishlistItems = journey?.wishlistItems ?? [];
  const cartItems = journey?.cartItems ?? [];
  const seenProducts = Array.from(
    events
      .filter((event) => event.eventType === "product_view")
      .reduce((products, event) => {
        const key = event.productId || event.pathname || event.occurredAt;
        const existing = products.get(key);
        products.set(key, {
          event,
          viewCount: (existing?.viewCount ?? 0) + 1,
        });
        return products;
      }, new Map<string, { event: CustomerJourneyEvent; viewCount: number }>())
      .values(),
  );
  const chatEvents = events.filter((event) => event.eventType === "ai_chat");
  const lastActivity =
    journey?.clientDetails?.lastSeenAt || journey?.lastUpdatedAt;

  return (
    <main className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Customer 360°</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Consent-based customer activity profile
        </p>

        <div className="mt-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          {(["Overview", "Site Movement", "Seen Products", "Wishlist", "Cart", "AI Chats"] as Tab[]).map((item) => (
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
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-500">Browser</p>
                  <p className="font-semibold dark:text-white">{journey.clientDetails?.browserName || "Unavailable"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">IP address</p>
                  <p className="break-all font-semibold dark:text-white">{journey.clientDetails?.ipAddress || "Unavailable"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Approximate area (country)</p>
                  <p className="font-semibold dark:text-white">
                    {journey.clientDetails?.location?.countryName
                      ? `${journey.clientDetails.location.countryName}${
                          journey.clientDetails.location.countryCode
                            ? ` (${journey.clientDetails.location.countryCode})`
                            : ""
                        }`
                      : "Unavailable"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Device time zone</p>
                  <p className="font-semibold dark:text-white">{journey.clientDetails?.timeZone || "Unavailable"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Consent started</p>
                  <p className="font-semibold dark:text-white">{new Date(journey.consentedAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Recorded events</p>
                  <p className="font-semibold dark:text-white">{events.length}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Last activity</p>
                  <p className="font-semibold dark:text-white">
                    {lastActivity
                      ? new Date(lastActivity).toLocaleString()
                      : "Unavailable"}
                  </p>
                </div>
              </div>
              <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
                Location is an approximate country-level estimate from IP and may be inaccurate. No precise GPS location is collected. IP geolocation data by{" "}
                <a
                  href="https://www.maxmind.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium underline"
                >
                  MaxMind
                </a>
                .
              </p>
            </>
          ) : tab === "Site Movement" ? (
            <div className="space-y-2">
              {events
                .filter((event) => event.pathname)
                .map((event, index) => (
                  <div key={`${event.occurredAt}-${index}`} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <div className="min-w-0">
                      <span className="block truncate font-semibold dark:text-white">
                        {event.eventType === "product_view"
                          ? getProductName(event, event.pathname || "Product visit")
                          : event.pathname}
                      </span>
                      {event.eventType === "product_view" && (
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                          {event.pathname}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">{new Date(event.occurredAt).toLocaleString()}</span>
                  </div>
                ))}
            </div>
          ) : tab === "Seen Products" ? (
            seenProducts.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {seenProducts.map(({ event, viewCount }) => (
                  <ProductCard
                    key={event.productId || `${event.pathname}-${event.occurredAt}`}
                    productId={event.productId || ""}
                    name={getProductName(event, "Product unavailable")}
                    image={event.productImage}
                    detail={`${viewCount} ${
                      viewCount === 1 ? "view" : "views"
                    } · ${new Date(event.occurredAt).toLocaleString()}`}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No viewed products have been recorded.
              </p>
            )
          ) : tab === "Wishlist" ? (
            wishlistItems.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistItems.map((item) => (
                  <ProductCard
                    key={item.id}
                    productId={item.productId}
                    name={item.name}
                    image={item.image}
                    detail={
                      item.addedAt
                        ? `Added ${new Date(item.addedAt).toLocaleString()}`
                        : "In this customer's wishlist"
                    }
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                This customer's wishlist is empty.
              </p>
            )
          ) : tab === "Cart" ? (
            cartItems.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cartItems.map((item) => {
                  const quantity = item.quantity ?? 1;
                  return (
                    <ProductCard
                      key={item.id}
                      productId={item.productId}
                      name={item.name}
                      image={item.image}
                      detail={`${quantity} ${
                        quantity === 1 ? "item" : "items"
                      } in cart${
                        item.addedAt
                          ? ` · Added ${new Date(item.addedAt).toLocaleString()}`
                          : ""
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                This customer's cart is empty.
              </p>
            )
          ) : tab === "AI Chats" ? (
            chatEvents.length > 0 ? (
              <div className="mx-auto max-w-3xl space-y-5">
                <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
                  New entries show both messages. Older entries may have only
                  the customer prompt because assistant replies were not
                  previously retained.
                </p>
                {chatEvents.map((event, index) => {
                  const prompt =
                    typeof event.metadata?.prompt === "string"
                      ? event.metadata.prompt
                      : "Message details unavailable";
                  const response =
                    typeof event.metadata?.response === "string"
                      ? event.metadata.response
                      : undefined;
                  const intent =
                    typeof event.metadata?.intent === "string"
                      ? event.metadata.intent
                      : undefined;
                  const language =
                    typeof event.metadata?.language === "string"
                      ? event.metadata.language.toUpperCase()
                      : undefined;
                  const unmatched = event.metadata?.unmatched === true;

                  return (
                    <article
                      key={`${event.occurredAt}-${index}`}
                      className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">AI assistant conversation</span>
                        <time dateTime={event.occurredAt}>
                          {new Date(event.occurredAt).toLocaleString()}
                        </time>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-blue-600 px-4 py-3 text-sm text-white">
                          {prompt}
                        </p>
                      </div>
                      <div className="mt-3 flex justify-start">
                        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-3 text-sm text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                          {response ||
                            "Assistant reply was not retained for this older entry."}
                        </p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {intent && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            Topic: {intent}
                          </span>
                        )}
                        {language && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                            {language}
                          </span>
                        )}
                        {unmatched && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                            No matching catalog result
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No AI chat prompts have been recorded.
              </p>
            )
          ) : (
            <p className="text-slate-500">No dedicated records are available for this tab yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
