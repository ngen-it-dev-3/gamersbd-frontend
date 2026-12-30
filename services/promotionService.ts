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

export async function getStorePromotions(
  signal?: AbortSignal,
): Promise<StorePromotion[]> {
  const response = await fetch(`${API_ROOT_URL}/promotions`, {
    signal,
    cache: "no-store",
  });
  const result = (await response.json()) as PromotionListResponse;
  if (!response.ok || !result.success || !Array.isArray(result.promotions)) {
    throw new Error(result.message || "Could not load current offers");
  }
  return result.promotions;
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
