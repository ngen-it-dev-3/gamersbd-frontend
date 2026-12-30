import { API_ROOT_URL } from "./apiBase";

export interface PromotionProduct {
  _id: string;
  name: string;
  slug?: string;
  price: number;
  discountPrice?: number;
  mainImage?: string;
  images?: string[];
  stock?: number;
  category?: string | { name?: string; slug?: string };
}

export interface StorePromotion {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerImage: string;
  template?: "classic" | "hero" | "countdown" | "minimal";
  zone: "Sports" | "Gym" | "Kids" | "Gaming" | "All";
  offerType: "Promo" | "Coupon" | "Buy & get free" | "Stock clearance" | "Festival" | "Flash deal" | "Bundle";
  discountType: "percentage" | "fixed" | "bogo" | "bundle";
  discountValue: number;
  bigBadge: string;
  couponCode?: string;
  startsAt?: string;
  endsAt?: string;
  stockLeft?: number | null;
  featured?: boolean;
  isCouponOfTheDay?: boolean;
  isFlashDeal?: boolean;
  categories?: string[];
  productDiscounts?: Array<{
    productId: string;
    discountType: "percentage" | "fixed";
    discountValue: number;
  }>;
  products: PromotionProduct[];
  isActive: boolean;
}

export interface StoreCoupon {
  _id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  title?: string;
  zone: "Sports" | "Gym" | "Kids" | "Gaming" | "All";
  startsAt: string;
  expiresAt: string;
  isCouponOfTheDay: boolean;
  isActive: boolean;
  firstOrderOnly?: boolean;
  audienceZone?: "Sports" | "Gym" | "Kids" | "Gaming" | "All";
}

interface PromotionListResponse {
  success: boolean;
  promotions?: StorePromotion[];
  message?: string;
}

interface PromotionResponse {
  success: boolean;
  promotion?: StorePromotion;
  message?: string;
}

interface CouponOfTheDayResponse {
  success: boolean;
  coupon?: StoreCoupon | null;
  message?: string;
}

const PROMOTIONS_CACHE_TTL_MS = 60_000;
let promotionsCache:
  | { promotions: StorePromotion[]; cachedAt: number }
  | undefined;
let promotionsRequest: Promise<StorePromotion[]> | undefined;

function createAbortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

function waitForRequest(
  request: Promise<StorePromotion[]>,
  signal?: AbortSignal,
): Promise<StorePromotion[]> {
  if (!signal) return request;
  if (signal.aborted) return Promise.reject(createAbortError());

  return new Promise((resolve, reject) => {
    const cleanup = () => signal.removeEventListener("abort", onAbort);
    const onAbort = () => {
      cleanup();
      reject(createAbortError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
    request.then(
      (promotions) => {
        cleanup();
        resolve(promotions);
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );
  });
}

export function getCachedStorePromotions(): StorePromotion[] {
  return promotionsCache?.promotions ?? [];
}

export function getStorePromotions(
  signal?: AbortSignal,
): Promise<StorePromotion[]> {
  if (
    promotionsCache &&
    Date.now() - promotionsCache.cachedAt < PROMOTIONS_CACHE_TTL_MS
  ) {
    return waitForRequest(Promise.resolve(promotionsCache.promotions), signal);
  }

  if (!promotionsRequest) {
    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 45_000);

    const request = fetch(`${API_ROOT_URL}/promotions`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as PromotionListResponse;
        if (!response.ok || !result.success || !Array.isArray(result.promotions)) {
          throw new Error(result.message || "Could not load current offers");
        }
        const promotions = result.promotions;
        promotionsCache = { promotions, cachedAt: Date.now() };
        return promotions;
      })
      .catch((error: unknown) => {
        if (timedOut) throw new Error("Could not load current offers in time");
        throw error;
      })
      .finally(() => clearTimeout(timeoutId));

    promotionsRequest = request;
    void request.then(
      () => {
        if (promotionsRequest === request) promotionsRequest = undefined;
      },
      () => {
        if (promotionsRequest === request) promotionsRequest = undefined;
      },
    );
  }

  return waitForRequest(promotionsRequest, signal);
}

export function prefetchStorePromotions(): void {
  void getStorePromotions().catch((error: unknown) => {
    console.warn("Could not prefetch current promotions:", error);
  });
}

export async function getStorePromotion(
  slug: string,
  signal?: AbortSignal,
): Promise<StorePromotion> {
  const response = await fetch(
    `${API_ROOT_URL}/promotions/${encodeURIComponent(slug)}`,
    { signal, cache: "no-store" },
  );
  const result = (await response.json()) as PromotionResponse;
  if (!response.ok || !result.success || !result.promotion) {
    throw new Error(result.message || "Could not load this offer");
  }
  return result.promotion;
}

export async function getCouponOfTheDay(
  signal?: AbortSignal,
): Promise<StoreCoupon | null> {
  const response = await fetch(`${API_ROOT_URL}/coupons/of-the-day`, {
    signal,
    cache: "no-store",
  });
  const result = (await response.json()) as CouponOfTheDayResponse;
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not load coupon of the day");
  }
  return result.coupon || null;
}

export function formatPromotionDiscount(
  promotion: Pick<StorePromotion, "discountType" | "discountValue">,
): string {
  if (promotion.discountType === "percentage") return `${promotion.discountValue}% OFF`;
  if (promotion.discountType === "fixed") return `৳${new Intl.NumberFormat("en-BD").format(promotion.discountValue)} OFF`;
  return promotion.discountType === "bogo" ? "BUY & GET FREE" : "BUNDLE OFFER";
}

export function formatTaka(value: number): string {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value)}`;
}
