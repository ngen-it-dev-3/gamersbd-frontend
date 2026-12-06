// components/ProductGridSections.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ClockIcon,
  TrendingUpIcon,
  SparklesIcon,
  ArrowRightIcon,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface CategoryRef {
  _id?: string;
  name?: string;
}

interface Product {
  _id: string;
  id?: string;
  name: string;
  description?: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number;
  currency?: string;
  category?: CategoryRef | string | null;
  brand?: string;
  mainImage?: unknown;
  images?: unknown[];
  stock?: number;
  availability?: string;
  type?: string;
  offerType?: "featured" | "sale" | "new" | "none" | string;
  isFeatured?: boolean;
  offerBadge?: string;
  offerBadgeColor?: string;
  isOnSale?: boolean;
  discountPercentage?: number;
  rating?: string | number;
  isActive?: boolean;
  soldCount?: number;
  finalPrice?: number;
}

interface SectionConfig {
  id: string;
  title: string;
  icon: React.ReactNode;
  filter: (product: Product) => boolean;
  sort?: (a: Product, b: Product) => number;
  limit?: number;
}

const FALLBACK_IMAGE =
  "data:image/svg+xml;base64," +
  btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="280" viewBox="0 0 240 280">
      <rect width="240" height="280" fill="#1f2937"/>
      <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#f97316" font-family="sans-serif" font-size="16" font-weight="700">GAMERS BD</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="11">No Image</text>
    </svg>`
  );

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  return "image/png";
};

const normalizeImageSrc = (input: unknown, apiUrl: string): string | null => {
  if (!input) return null;

  if (typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;
    return normalizeImageSrc(
      obj.dataUrl ?? obj.base64 ?? obj.url ?? obj.secure_url ?? obj.src ?? obj.path,
      apiUrl
    );
  }

  if (Array.isArray(input)) {
    for (const item of input) {
      const found = normalizeImageSrc(item, apiUrl);
      if (found) return found;
    }
    return null;
  }

  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes("via.placeholder.com")) return null;

  if (trimmed.startsWith("data:image/") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return `data:${detectBase64Mime(compact)};base64,${compact}`;
  }

  return `${apiUrl.replace(/\/+$/, "")}/${trimmed.replace(/^\/+/, "")}`;
};

const getEffectivePrice = (product: Product): number => {
  const base = Number(product.price ?? 0);
  if (
    typeof product.finalPrice === "number" &&
    product.finalPrice > 0 &&
    product.finalPrice <= base
  ) {
    return product.finalPrice;
  }
  if (
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < base
  ) {
    return product.discountPrice;
  }
  return base;
};

const getDiscountPercent = (product: Product, effectivePrice: number): number => {
  const original = Number(product.price ?? 0);
  if (original > 0 && effectivePrice < original) {
    return Math.round(((original - effectivePrice) / original) * 100);
  }
  const explicitDiscount = Number(product.discountPercentage ?? 0);
  return explicitDiscount > 0 ? Math.round(explicitDiscount) : 0;
};

const formatCurrencySymbol = (currency?: string): string => {
  switch (currency?.toUpperCase()) {
    case "BDT":
      return "৳";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
    case "USD":
    default:
      return "$";
  }
};

const ProductGridSections = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const fetchProducts = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `${apiUrl}/api/products/latest?limit=10`,
          { signal },
        );
        if (!response.ok) {
          throw new Error(`Failed to fetch products (${response.status})`);
        }

        const data = await response.json();
        const list = Array.isArray(data?.data) ? data.data : [];
        setProducts(list);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error fetching collection products:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load products"
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProducts(controller.signal);
    return () => controller.abort();
  }, [fetchProducts]);

  const sections: SectionConfig[] = useMemo(
    () => [
      {
        id: "top-sellers",
        title: "Top Sellers",
        icon: <SparklesIcon className="w-4 h-4" />,
        filter: (product) => product.isActive !== false,
        sort: (a, b) => (Number(b.soldCount ?? 0) - Number(a.soldCount ?? 0)),
        limit: 3,
      },
      {
        id: "best-value",
        title: "Best Value",
        icon: <TrendingUpIcon className="w-4 h-4" />,
        filter: (product) => {
          if (product.isActive === false) return false;
          const price = getEffectivePrice(product);
          const discount = getDiscountPercent(product, price);
          return price <= 1000 || discount >= 10 || Boolean(product.isOnSale);
        },
        sort: (a, b) => getEffectivePrice(a) - getEffectivePrice(b),
        limit: 3,
      },
      {
        id: "most-wished",
        title: "Most Wished",
        icon: <ClockIcon className="w-4 h-4" />,
        filter: (product) =>
          product.isActive !== false &&
          (Boolean(product.isOnSale) ||
            product.offerType === "sale" ||
            Boolean(product.isFeatured)),
        sort: (a, b) => Number(b.soldCount ?? 0) - Number(a.soldCount ?? 0),
        limit: 3,
      },
    ],
    []
  );

  const resolveProductImage = useCallback(
    (product: Product): string => {
      return (
        normalizeImageSrc(product.mainImage, apiUrl) ||
        normalizeImageSrc(product.images, apiUrl) ||
        FALLBACK_IMAGE
      );
    },
    [apiUrl]
  );

  const getSectionProducts = useCallback(
    (section: SectionConfig): Product[] => {
      let matched = products.filter(section.filter);

      // Fallback if Best Value or Most Wished has fewer than 3 matches
      if (matched.length === 0 && products.length > 0) {
        matched = products.filter((p) => p.isActive !== false);
      }

      if (section.sort) {
        matched = [...matched].sort(section.sort);
      }

      return section.limit ? matched.slice(0, section.limit) : matched;
    },
    [products]
  );

  if (loading) {
    return (
      <section className="py-14 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              Discover Our Collections
            </h2>
            <p className="text-gray-400 dark:text-gray-600 max-w-2xl mx-auto mt-2 text-sm sm:text-base">
              Explore our top sellers, best value items, and most wished products
            </p>
          </div>
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-600 text-sm">
                Loading collections...
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-14 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 text-center py-12">
          <p className="text-red-400 text-sm font-medium">{error}</p>
          <button
            type="button"
            onClick={() => fetchProducts()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-14 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
            Discover Our Collections
          </h2>
          <p className="text-gray-400 dark:text-gray-600 max-w-2xl mx-auto mt-2 text-sm sm:text-base">
            Explore our top sellers, best value items, and most wished products
          </p>
        </div>

        {/* Three Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sections.map((section, index) => {
            const sectionProducts = getSectionProducts(section);
            const hasRightDivider = index < sections.length - 1;
            const currencySymbol = formatCurrencySymbol(
              sectionProducts[0]?.currency
            );

            return (
              <div
                key={section.id}
                className={`flex flex-col justify-between space-y-4 ${hasRightDivider
                    ? "lg:border-r border-white/10 dark:border-gray-200 lg:pr-6"
                    : ""
                  }`}
              >
                <div className="space-y-4">
                  {/* Column Header */}
                  <div className="flex items-center gap-2.5 pb-3 border-b border-white/10 dark:border-gray-200">
                    <div className="w-8 h-8 bg-orange-500/15 text-orange-400 rounded-lg flex items-center justify-center border border-orange-500/25">
                      {section.icon}
                    </div>
                    <h3 className="text-lg font-bold text-white dark:text-gray-900 font-lato">
                      {section.title}
                    </h3>
                  </div>

                  {/* Product Rows */}
                  {sectionProducts.length === 0 ? (
                    <div className="text-center py-10 rounded-xl bg-white/[0.02] dark:bg-gray-50 border border-white/5 dark:border-gray-200">
                      <p className="text-gray-400 dark:text-gray-600 text-sm">
                        No products available right now
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {sectionProducts.map((product) => {
                        const originalPrice = Number(product.price ?? 0);
                        const finalPrice = getEffectivePrice(product);
                        const discount = getDiscountPercent(product, finalPrice);
                        const symbol = formatCurrencySymbol(product.currency);
                        const categoryLabel =
                          typeof product.category === "object" &&
                            product.category !== null
                            ? product.category.name || "Gaming"
                            : product.category || "Gaming";

                        return (
                          <Link
                            key={product._id}
                            href={`/product/${product._id}`}
                            className="flex items-center gap-4 p-3 rounded-xl bg-[#222227]/60 dark:bg-gray-50 hover:bg-[#2a2a31] dark:hover:bg-gray-100 border border-white/5 dark:border-gray-200 transition-colors duration-200 group"
                          >
                            {/* Thumbnail */}
                            <div className="relative w-20 h-24 rounded-lg overflow-hidden bg-gray-900 shrink-0 border border-white/10">
                              <img
                                src={resolveProductImage(product)}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
                              />
                              {discount > 0 && (
                                <span className="absolute top-1 left-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                  -{discount}%
                                </span>
                              )}
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] text-orange-400 dark:text-orange-600 font-semibold truncate">
                                {categoryLabel}
                              </p>

                              <h4 className="text-sm sm:text-base font-bold text-white dark:text-gray-900 line-clamp-1 group-hover:text-orange-400 transition-colors mt-0.5">
                                {product.name}
                              </h4>

                              {product.offerType === "featured" && (
                                <p className="text-[11px] text-amber-400 mt-0.5">
                                  ★ Editor&apos;s Pick
                                </p>
                              )}

                              <div className="flex items-baseline gap-2 mt-1.5">
                                <span className="text-sm font-extrabold text-white dark:text-gray-900">
                                  {symbol}
                                  {finalPrice.toFixed(2)}
                                </span>
                                {discount > 0 && originalPrice > finalPrice && (
                                  <span className="text-xs text-gray-500 line-through">
                                    {symbol}
                                    {originalPrice.toFixed(2)}
                                  </span>
                                )}
                              </div>

                              {typeof product.stock === "number" &&
                                product.stock > 0 &&
                                product.stock < 10 && (
                                  <p className="text-[11px] text-amber-400 font-medium mt-1">
                                    Only {product.stock} left
                                  </p>
                                )}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Footer Link */}
                <div className="pt-1">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-400 dark:text-gray-600 hover:text-orange-400 dark:hover:text-orange-600 transition-colors group"
                  >
                    <span>View all {currencySymbol ? "" : ""}</span>
                    <ArrowRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductGridSections;