"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Loader2, RefreshCw, ArrowRight, Sparkles } from "lucide-react";

interface OfferProduct {
  _id?: string;
  id?: string;
  name?: string;
  title?: string;
  slug?: string;
  description?: string | null;
  shortDescription?: string | null;
  price?: number | string;
  salePrice?: number | string;
  discountPrice?: number | string;
  originalPrice?: number | string;
  compareAtPrice?: number | string;
  discountPercentage?: number | string;
  discount?: number | string;
  isOnSale?: boolean;
  onSale?: boolean;
  isFeatured?: boolean;
  featured?: boolean;
  isActive?: boolean;
  status?: string;
  badge?: string;
  tag?: string;
  image?: unknown;
  images?: unknown;
  thumbnail?: unknown;
  category?: { _id?: string; name?: string } | string | null;
}

interface OffersDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

const FALLBACK_OFFER_IMAGE = "/images/sale.jfif";

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  return "image/png";
};

const normalizeImage = (input: unknown, apiUrl: string): string | null => {
  if (!input) return null;

  if (Array.isArray(input)) {
    for (const item of input) {
      const resolved = normalizeImage(item, apiUrl);
      if (resolved) return resolved;
    }
    return null;
  }

  if (typeof input === "object") {
    const obj = input as Record<string, unknown>;
    return normalizeImage(
      obj.dataUrl ??
        obj.base64 ??
        obj.url ??
        obj.secure_url ??
        obj.src ??
        obj.path ??
        obj.image,
      apiUrl
    );
  }

  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return `data:${detectBase64Mime(compact)};base64,${compact}`;
  }

  return `${apiUrl.replace(/\/+$/, "")}/${trimmed.replace(/^\/+/, "")}`;
};

const parseNumeric = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const cleaned = Number(value.replace(/[^0-9.-]+/g, ""));
    if (Number.isFinite(cleaned) && cleaned > 0) return cleaned;
  }
  return null;
};

const getProductId = (product: OfferProduct, index: number): string =>
  String(product._id || product.id || product.slug || `offer-${index}`);

const getProductName = (product: OfferProduct): string =>
  (product.name || product.title || "Special Offer Item").trim();

const getProductHref = (product: OfferProduct, index: number): string => {
  const identifier = product.slug || product._id || product.id || index;
  return `/products/${identifier}`;
};

const getDiscountInfo = (product: OfferProduct) => {
  const basePrice = parseNumeric(product.price);
  const salePrice =
    parseNumeric(product.salePrice) ?? parseNumeric(product.discountPrice);
  const originalPrice =
    parseNumeric(product.originalPrice) ??
    parseNumeric(product.compareAtPrice) ??
    (salePrice && basePrice && basePrice > salePrice ? basePrice : null);

  const effectivePrice =
    salePrice && basePrice && salePrice < basePrice
      ? salePrice
      : basePrice;

  const explicitPct =
    parseNumeric(product.discountPercentage) ?? parseNumeric(product.discount);

  let discountLabel: string | null = null;
  if (explicitPct && explicitPct > 0 && explicitPct < 100) {
    discountLabel = `${Math.round(explicitPct)}% OFF`;
  } else if (originalPrice && effectivePrice && originalPrice > effectivePrice) {
    const pct = Math.round(
      ((originalPrice - effectivePrice) / originalPrice) * 100
    );
    if (pct > 0) {
      discountLabel = `${pct}% OFF`;
    }
  }

  const badgeText =
    product.badge?.trim() ||
    product.tag?.trim() ||
    (discountLabel ? "Special Offer" : "Featured Deal");

  return {
    effectivePrice,
    originalPrice,
    discountLabel: discountLabel || badgeText,
    badge: badgeText,
  };
};

const isOfferProduct = (product: OfferProduct): boolean => {
  if (product.isActive === false || product.status === "inactive") {
    return false;
  }

  const { effectivePrice, originalPrice, discountLabel } =
    getDiscountInfo(product);

  const hasDiscountFlag = Boolean(
    product.isOnSale ||
      product.onSale ||
      product.isFeatured ||
      product.featured ||
      product.badge ||
      product.tag ||
      (originalPrice && effectivePrice && originalPrice > effectivePrice) ||
      (discountLabel && discountLabel.includes("%"))
  );

  const text = `${product.name || ""} ${product.title || ""} ${
    product.slug || ""
  } ${
    typeof product.category === "object" ? product.category?.name || "" : ""
  }`.toLowerCase();

  const hasOfferKeyword =
    text.includes("offer") ||
    text.includes("deal") ||
    text.includes("sale") ||
    text.includes("flash") ||
    text.includes("bundle") ||
    text.includes("discount");

  return hasDiscountFlag || hasOfferKeyword;
};

const formatPrice = (amount: number): string =>
  `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const extractProductsArray = (payload: unknown): OfferProduct[] => {
  if (Array.isArray(payload)) return payload as OfferProduct[];
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["data", "products", "items", "results"]) {
      const candidate = obj[key];
      if (Array.isArray(candidate)) return candidate as OfferProduct[];
      if (candidate && typeof candidate === "object") {
        const nested = candidate as Record<string, unknown>;
        for (const nestedKey of ["products", "items", "docs", "data"]) {
          if (Array.isArray(nested[nestedKey])) {
            return nested[nestedKey] as OfferProduct[];
          }
        }
      }
    }
  }
  return [];
};

export default function OffersDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: OffersDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [offerProducts, setOfferProducts] = useState<OfferProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [fallbackFailed, setFallbackFailed] = useState<Record<string, boolean>>(
    {}
  );

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const fetchOfferProducts = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const endpoints = [
          `${apiUrl}/api/products?offers=true&limit=4`,
          `${apiUrl}/api/products?limit=20`,
        ];

        let collected: OfferProduct[] = [];

        for (const endpoint of endpoints) {
          const response = await fetch(endpoint, { signal });
          if (!response.ok) {
            if (collected.length === 0 && endpoint === endpoints[1]) {
              throw new Error(`Failed to fetch offer products (${response.status})`);
            }
            continue;
          }

          const result = await response.json();
          const list = extractProductsArray(result).filter(
            (item) => item.isActive !== false && item.status !== "inactive"
          );

          if (list.length > 0) {
            collected = list;
            break;
          }
        }

        const matchedOffers = collected.filter(isOfferProduct);
        const finalProducts = (
          matchedOffers.length > 0 ? matchedOffers : collected
        ).slice(0, 4);

        setOfferProducts(finalProducts);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error loading offer products:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load offer products"
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchOfferProducts(controller.signal);
    return () => controller.abort();
  }, [fetchOfferProducts]);

  const handleLinkClick = useCallback(() => {
    onCloseDropdown?.();
  }, [onCloseDropdown]);

  const getRawProductImage = (product: OfferProduct) =>
    product.image ?? product.thumbnail ?? product.images;

  const resolveProductImage = useCallback(
    (product: OfferProduct, index: number): string | null => {
      const id = getProductId(product, index);
      if (!brokenImages[id]) {
        const normalized = normalizeImage(getRawProductImage(product), apiUrl);
        if (normalized) return normalized;
      }
      if (!fallbackFailed[id]) {
        return FALLBACK_OFFER_IMAGE;
      }
      return null;
    },
    [apiUrl, brokenImages, fallbackFailed]
  );

  const handleProductImageError = useCallback(
    (product: OfferProduct, index: number) => {
      const id = getProductId(product, index);
      const normalized = normalizeImage(getRawProductImage(product), apiUrl);
      if (normalized && !brokenImages[id]) {
        setBrokenImages((prev) => ({ ...prev, [id]: true }));
      } else {
        setFallbackFailed((prev) => ({ ...prev, [id]: true }));
      }
    },
    [apiUrl, brokenImages]
  );

  const containerPositionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  return (
    <div
      ref={dropdownRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 py-8 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${containerPositionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 sm:px-6">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-orange-500/12 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Limited Time</span>
            </div>
            <h3 className="font-lato text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Special Offer Products
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              Live discounted picks, bundles, and featured deals from our store
            </p>
          </div>

          <Link
            href="/shop?offers=1"
            onClick={handleLinkClick}
            className="group/link inline-flex self-start items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/40 hover:bg-orange-50 hover:text-orange-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-orange-400 dark:hover:bg-white/[0.09] dark:hover:text-orange-300 sm:self-auto sm:text-sm"
          >
            <span>View All Offers</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="mx-auto mb-2.5 h-9 w-9 animate-spin text-orange-500" />
              <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                Loading offer products...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 py-12 text-center dark:border-white/10 dark:bg-[#202028]">
            <p className="mb-1 text-sm font-semibold text-rose-600 dark:text-red-400">
              Failed to load offer products
            </p>
            <p className="mb-4 text-xs text-slate-600 dark:text-slate-400">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void fetchOfferProducts()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-500 active:scale-[0.98]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && offerProducts.length === 0 && (
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 py-12 text-center dark:border-white/10 dark:bg-[#202028]">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No active offer products available right now.
            </p>
          </div>
        )}

        {/* Offer Products Grid */}
        {!loading && !error && offerProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offerProducts.map((product, index) => {
              const id = getProductId(product, index);
              const name = getProductName(product);
              const href = getProductHref(product, index);
              const imgSrc = resolveProductImage(product, index);
              const { effectivePrice, originalPrice, discountLabel, badge } =
                getDiscountInfo(product);
              const summary =
                product.shortDescription ||
                product.description ||
                "Limited-time offer available now.";

              return (
                <Link
                  key={id}
                  href={href}
                  onClick={handleLinkClick}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/80 text-slate-900 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-orange-500/50 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#202028] dark:text-slate-100 dark:hover:border-orange-400/50 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100 dark:bg-[#17171c]">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={name}
                          loading="lazy"
                          decoding="async"
                          onError={() => handleProductImageError(product, index)}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out will-change-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950 via-slate-900 to-black p-4 text-center">
                          <span className="line-clamp-2 text-xs font-extrabold uppercase tracking-wider text-orange-200">
                            {name}
                          </span>
                        </div>
                      )}

                      <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-orange-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                        {badge}
                      </span>

                      {discountLabel && (
                        <span className="backdrop-blur-xs absolute bottom-3 right-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white">
                          {discountLabel}
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <h4 className="font-lato line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                        {name}
                      </h4>

                      <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {summary}
                      </p>

                      {effectivePrice !== null && (
                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="text-sm font-extrabold text-orange-600 dark:text-orange-400">
                            {formatPrice(effectivePrice)}
                          </span>
                          {originalPrice !== null &&
                            originalPrice > effectivePrice && (
                              <span className="text-xs text-slate-400 line-through dark:text-slate-500">
                                {formatPrice(originalPrice)}
                              </span>
                            )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200/70 px-4 py-3 text-xs font-bold text-orange-600 dark:border-white/10 dark:text-orange-400">
                    <span>View Offer</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}