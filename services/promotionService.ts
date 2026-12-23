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
  discountType: "percentage" | "fixed";
  discountValue: number;
  products: PromotionProduct[];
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

export function formatPromotionDiscount(
  promotion: Pick<StorePromotion, "discountType" | "discountValue">,
): string {
  return promotion.discountType === "percentage"
    ? `${promotion.discountValue}% OFF`
    : `৳${new Intl.NumberFormat("en-BD").format(promotion.discountValue)} OFF`;
}

export function formatTaka(value: number): string {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value)}`;
}
