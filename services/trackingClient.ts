import { API_ROOT_URL } from "@/services/apiBase";

const CONSENT_KEY = "gamersbd_tracking_consent";
const CONSENT_VERSION_KEY = "gamersbd_tracking_consent_version";
const BROWSER_ID_KEY = "gamersbd_tracking_browser_id";
const RECENTLY_VIEWED_KEY = "recently_viewed_products";
const TRACKING_CONTEXT_EVENT = "gamersbd:tracking-context";

export const TRACKING_CONSENT_VERSION = 3;

let activeCategorySlug: string | undefined;

export type TrackingStore = "general" | "gaming" | "sports" | "fitness";

export function isKidsTrackingContext(
  pathname: string,
  categorySlug?: string,
): boolean {
  const context =
    `${pathname}/${categorySlug || ""}/${activeCategorySlug || ""}`.toLowerCase();
  return /(^|\/)(kids-zone|kid-zone|kids)([-/]|$)/.test(context);
}

interface TrackingCategoryNode {
  slug?: unknown;
  parent?: unknown;
}

function isTrackingCategoryNode(value: unknown): value is TrackingCategoryNode {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getTrackingCategorySlug(category: unknown): string | undefined {
  let current: unknown = category;
  let directSlug: string | undefined;
  for (let depth = 0; depth < 8 && isTrackingCategoryNode(current); depth += 1) {
    const categoryNode = current;
    if (typeof categoryNode.slug === "string") {
      directSlug ||= categoryNode.slug;
      if (isKidsTrackingContext("", categoryNode.slug)) return categoryNode.slug;
    }
    current = categoryNode.parent;
  }
  return directSlug;
}

export function getTrackingCategoryContext(): string | undefined {
  return activeCategorySlug;
}

export function setTrackingCategoryContext(categorySlug?: string): void {
  activeCategorySlug = categorySlug;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(TRACKING_CONTEXT_EVENT));
  }
}

export const trackingContextEventName = TRACKING_CONTEXT_EVENT;

export function getTrackingConsent(): "accepted" | "denied" | "unknown" {
  if (typeof window === "undefined") return "unknown";
  const value = window.localStorage.getItem(CONSENT_KEY);
  if (value === "denied") return value;
  if (
    value === "accepted" &&
    window.localStorage.getItem(CONSENT_VERSION_KEY) ===
      String(TRACKING_CONSENT_VERSION)
  ) {
    return value;
  }
  return "unknown";
}

function createBrowserId(): string {
  const cryptoApi = window.crypto;
  if (cryptoApi.randomUUID) return cryptoApi.randomUUID();

  const bytes = new Uint8Array(16);
  cryptoApi.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
}

function getOrCreateBrowserId(): string {
  const existing = window.localStorage.getItem(BROWSER_ID_KEY);
  if (existing) return existing;
  const browserId = createBrowserId();
  window.localStorage.setItem(BROWSER_ID_KEY, browserId);
  return browserId;
}

async function assertSuccessful(
  response: Response,
  fallback: string,
): Promise<{ success: boolean; trackingEnabled?: boolean }> {
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) {
    throw new Error(result?.message || fallback);
  }
  return result;
}

export async function saveTrackingConsent(
  enabled: boolean,
  context: { pathname: string; categorySlug?: string },
): Promise<"accepted" | "denied"> {
  if (typeof window === "undefined") {
    throw new Error("Privacy settings are only available in a browser");
  }

  if (enabled && isKidsTrackingContext(context.pathname, context.categorySlug)) {
    throw new Error("Browsing activity is always disabled in the Kids store");
  }

  if (!enabled) {
    window.localStorage.setItem(CONSENT_KEY, "denied");
    window.localStorage.removeItem(CONSENT_VERSION_KEY);
    window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
    const browserId = window.localStorage.getItem(BROWSER_ID_KEY);
    if (!browserId) return "denied";

    const response = await fetch(
      `${API_ROOT_URL}/tracking/data/${encodeURIComponent(browserId)}`,
      { method: "DELETE" },
    );
    await assertSuccessful(response, "Could not delete saved tracking data");
    window.localStorage.removeItem(BROWSER_ID_KEY);
    return "denied";
  }

  window.localStorage.removeItem(RECENTLY_VIEWED_KEY);
  const browserId = getOrCreateBrowserId();
  const response = await fetch(`${API_ROOT_URL}/tracking/consent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      browserId,
      consent: true,
      consentVersion: TRACKING_CONSENT_VERSION,
      pathname: context.pathname,
      categorySlug: context.categorySlug,
    }),
  });
  const result = await assertSuccessful(
    response,
    "Could not save your privacy choice",
  );
  if (result.trackingEnabled !== true) {
    window.localStorage.setItem(CONSENT_KEY, "denied");
    window.localStorage.removeItem(CONSENT_VERSION_KEY);
    window.localStorage.removeItem(BROWSER_ID_KEY);
    return "denied";
  }
  window.localStorage.setItem(CONSENT_KEY, "accepted");
  window.localStorage.setItem(
    CONSENT_VERSION_KEY,
    String(TRACKING_CONSENT_VERSION),
  );
  return "accepted";
}

export async function recordTrackingEvent({
  eventType,
  pathname,
  categorySlug,
  productId,
  metadata,
}: {
  eventType:
    | "product_view"
    | "category_visit"
    | "compare"
    | "wishlist"
    | "cart_add"
    | "search"
    | "page_view"
    | "module_click"
    | "filter"
    | "drawer_dismiss"
    | "drawer_save"
    | "coupon_copy"
    | "coupon_apply"
    | "checkout_dropoff"
    | "ai_chat";
  pathname: string;
  categorySlug?: string;
  productId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (
    typeof window === "undefined" ||
    getTrackingConsent() !== "accepted" ||
    isKidsTrackingContext(pathname, categorySlug)
  ) {
    return;
  }

  const browserId = window.localStorage.getItem(BROWSER_ID_KEY);
  if (!browserId) return;

  const path = pathname.toLowerCase();
  const store: TrackingStore = path.startsWith("/gaming")
    ? "gaming"
    : path.startsWith("/sports")
      ? "sports"
      : path.startsWith("/fitness")
        ? "fitness"
        : "general";
  const response = await fetch(`${API_ROOT_URL}/tracking/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      browserId,
      eventType,
      store,
      categorySlug,
      productId,
      pathname,
      metadata,
      clientTimeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      userId:
        typeof window === "undefined"
          ? undefined
          : window.localStorage.getItem("gamersbd_user_id") ||
            window.sessionStorage.getItem("gamersbd_user_id") ||
            undefined,
    }),
  });
  await assertSuccessful(response, "Could not record browsing activity");
}

export function addRecentlyViewedProduct(
  productId: string,
  pathname: string,
  categorySlug?: string,
): void {
  if (
    typeof window === "undefined" ||
    getTrackingConsent() !== "accepted" ||
    isKidsTrackingContext(pathname, categorySlug)
  ) {
    return;
  }

  const current = JSON.parse(
    window.localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]",
  );
  const productIds = Array.isArray(current)
    ? current.filter((id): id is string => typeof id === "string")
    : [];
  window.localStorage.setItem(
    RECENTLY_VIEWED_KEY,
    JSON.stringify(
      [productId, ...productIds.filter((id) => id !== productId)].slice(0, 12),
    ),
  );
}

export function getRecentlyViewedProductIds(): string[] {
  if (
    typeof window === "undefined" ||
    getTrackingConsent() !== "accepted"
  ) {
    return [];
  }
  const saved: unknown = JSON.parse(
    window.localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]",
  );
  return Array.isArray(saved)
    ? saved.filter((id): id is string => typeof id === "string")
    : [];
}
