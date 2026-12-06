// components/ProductSlider.tsx
"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ShoppingCartIcon,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useCart } from "../../app/contexts/CartContext";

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
  finalPrice?: number;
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
}

const FALLBACK_IMAGE =
  "data:image/svg+xml;base64," +
  btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#1f2937"/>
      <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#f97316" font-family="sans-serif" font-size="22" font-weight="700">GAMERS BD</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="13">No Image</text>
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
      obj.dataUrl ??
      obj.base64 ??
      obj.url ??
      obj.secure_url ??
      obj.src ??
      obj.path,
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

  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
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
  const explicit = Number(product.discountPercentage ?? 0);
  return explicit > 0 ? Math.round(explicit) : 0;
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

const getProductUniqueId = (product: Product): string =>
  product._id || product.id || product.name;

export default function ProductSlider() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(4);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const { addToCart } = useCart();

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const fetchSaleProducts = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${apiUrl}/api/products/offers?limit=20`, {
          signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch products (${response.status})`);
        }

        const data = await response.json();
        const allItems: Product[] = Array.isArray(data?.data) ? data.data : [];
        const activeItems = allItems.filter((p) => p.isActive !== false);

        const saleItems = activeItems.filter((product) => {
          const effective = getEffectivePrice(product);
          const original = Number(product.price ?? 0);
          const discountPct = Number(product.discountPercentage ?? 0);

          return (
            Boolean(product.isOnSale) ||
            product.offerType === "sale" ||
            discountPct > 0 ||
            (original > 0 && effective < original)
          );
        });

        const saleIds = new Set(saleItems.map((item) => getProductUniqueId(item)));
        const fillers = activeItems.filter(
          (item) => !saleIds.has(getProductUniqueId(item))
        );

        // Show sale items first, and fill remaining slots so the slider looks full
        const mergedList =
          saleItems.length >= 4
            ? saleItems
            : [...saleItems, ...fillers].slice(0, 8);

        setProducts(mergedList);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error fetching MEGA Sale products:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load sale products"
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSaleProducts(controller.signal);
    return () => controller.abort();
  }, [fetchSaleProducts]);

  // Responsive items per view
  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1024) setItemsToShow(4);
      else if (window.innerWidth >= 640) setItemsToShow(2);
      else setItemsToShow(1);
    };

    updateItemsPerView();
    window.addEventListener("resize", updateItemsPerView, { passive: true });
    return () => window.removeEventListener("resize", updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, products.length - itemsToShow);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const progressPercent = useMemo(() => {
    if (maxIndex <= 0) return 0;
    return Math.round((currentIndex / maxIndex) * 100);
  }, [currentIndex, maxIndex]);

  const resolveProductImage = useCallback(
    (product: Product, key: string): string => {
      if (failedImages[key]) return FALLBACK_IMAGE;
      return (
        normalizeImageSrc(product.mainImage, apiUrl) ||
        normalizeImageSrc(product.images, apiUrl) ||
        FALLBACK_IMAGE
      );
    },
    [apiUrl, failedImages]
  );

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  }, [maxIndex]);

  // Mobile swipe handlers using ref
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = touchStartXRef.current - endX;
    touchStartXRef.current = null;

    if (deltaX > 70) handleNext();
    else if (deltaX < -70) handlePrev();
  };

  const handleAddToCart = useCallback(
    async (product: Product, productKey: string) => {
      const stockCount = Number(product.stock ?? 0);
      if (stockCount <= 0) {
        toast.error("Out of stock");
        return;
      }

      setAddingToCartId(productKey);
      try {
        const finalPrice = getEffectivePrice(product);
        const imageSrc = resolveProductImage(product, productKey);

        await addToCart(
          {
            _id: product._id,
            id: product._id,
            name: product.name,
            price: finalPrice,
            discountPrice: finalPrice,
            inStock: stockCount > 0,
            image: imageSrc,
            images: [imageSrc],
            quantity: 1,
          },
          1
        );
      } catch (err) {
        console.error("Failed to add item to cart:", err);
        toast.error("Failed to add to cart");
      } finally {
        setAddingToCartId(null);
      }
    },
    [addToCart, resolveProductImage]
  );

  if (loading) {
    return (
      <section className="py-12 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              MEGA Sale Spotlight
            </h2>
          </div>
          <div className="flex justify-center items-center py-24">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-600 text-sm">
                Loading sale deals...
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 text-center py-12">
          <p className="text-red-400 text-sm font-medium">{error}</p>
          <button
            type="button"
            onClick={() => fetchSaleProducts()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="py-12 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 text-center py-12">
          <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato mb-2">
            MEGA Sale Spotlight
          </h2>
          <p className="text-gray-400 dark:text-gray-600 text-sm">
            No sale products available at the moment.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header & Navigation Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              MEGA Sale Spotlight
            </h2>
            <p className="text-gray-400 dark:text-gray-600 mt-1 text-sm sm:text-base">
              Don&apos;t miss out on these limited-time deals
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              aria-label="Previous slide"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${currentIndex === 0
                  ? "bg-gray-800 dark:bg-gray-200 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-orange-600 hover:text-white cursor-pointer"
                }`}
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex >= maxIndex}
              aria-label="Next slide"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${currentIndex >= maxIndex
                  ? "bg-gray-800 dark:bg-gray-200 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-orange-600 hover:text-white cursor-pointer"
                }`}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slider Track */}
        <div
          className="overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-300 ease-out gap-6 py-2 will-change-transform"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)`,
            }}
          >
            {products.map((product) => {
              const productKey = getProductUniqueId(product);
              const originalPrice = Number(product.price ?? 0);
              const finalPrice = getEffectivePrice(product);
              const discount = getDiscountPercent(product, finalPrice);
              const stockCount = Number(product.stock ?? 0);
              const isOutOfStock = stockCount <= 0;
              const isAdding = addingToCartId === productKey;
              const currencySymbol = formatCurrencySymbol(product.currency);
              const categoryLabel =
                typeof product.category === "object" && product.category !== null
                  ? product.category.name || "Gaming"
                  : product.category || "Gaming";

              return (
                <article
                  key={productKey}
                  className="shrink-0 w-full flex flex-col justify-between rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200 hover:border-orange-500/40 overflow-hidden transition-colors duration-200 group"
                  style={{
                    flexBasis: `calc(${100 / itemsToShow}% - ${itemsToShow > 1
                        ? (24 * (itemsToShow - 1)) / itemsToShow
                        : 0
                      }px)`,
                  }}
                >
                  <div>
                    {/* Product Image */}
                    <Link
                      href={`/product/${product._id}`}
                      className="block relative w-full aspect-square overflow-hidden bg-gray-900"
                    >
                      <img
                        src={resolveProductImage(product, productKey)}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [productKey]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
                      />

                      {discount > 0 && (
                        <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow pointer-events-none">
                          -{discount}%
                        </span>
                      )}

                      {(product.isOnSale || discount > 0) && (
                        <span className="absolute top-3 right-3 bg-orange-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow pointer-events-none">
                          SALE
                        </span>
                      )}

                      {stockCount > 0 && stockCount < 10 && (
                        <span className="absolute bottom-3 right-3 bg-amber-500/95 text-gray-950 text-[11px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
                          Only {stockCount} left
                        </span>
                      )}
                    </Link>

                    {/* Details */}
                    <div className="p-4 pb-2">
                      <p className="text-xs text-orange-400 dark:text-orange-600 font-medium mb-1 truncate">
                        {categoryLabel}
                      </p>

                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${product._id}`}
                          className="text-base font-bold text-white dark:text-gray-900 hover:text-orange-400 transition-colors line-clamp-1 flex-1"
                        >
                          {product.name}
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(product, productKey)}
                          disabled={isOutOfStock || isAdding}
                          aria-label={`Add ${product.name} to cart`}
                          className="p-2 rounded-full bg-white/5 dark:bg-gray-200 hover:bg-orange-600 hover:text-white text-white dark:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                        >
                          {isAdding ? (
                            <Loader2 className="w-4 h-4 text-orange-400 animate-spin" />
                          ) : (
                            <ShoppingCartIcon className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2 mt-2 flex-wrap">
                        <span className="text-white dark:text-gray-900 font-extrabold text-lg">
                          {currencySymbol}
                          {finalPrice.toFixed(2)}
                        </span>
                        {discount > 0 && originalPrice > finalPrice && (
                          <>
                            <span className="text-xs text-gray-400 line-through">
                              {currencySymbol}
                              {originalPrice.toFixed(2)}
                            </span>
                            <span className="text-xs text-amber-400 dark:text-emerald-600 font-semibold">
                              Save {currencySymbol}
                              {(originalPrice - finalPrice).toFixed(2)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Progress Bar & Pagination */}
        {products.length > itemsToShow && (
          <div className="mt-8 flex flex-col items-center gap-3">
            <div className="w-48 h-1.5 bg-gray-800 dark:bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-500 dark:bg-emerald-600 rounded-full transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-center gap-2 md:hidden">
              {Array.from({ length: Math.min(maxIndex + 1, 10) }).map(
                (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${currentIndex === idx
                        ? "w-5 bg-orange-600"
                        : "w-2 bg-gray-600 dark:bg-gray-400"
                      }`}
                  />
                )
              )}
            </div>

            <div className="hidden md:block text-xs font-medium text-gray-400 dark:text-gray-600">
              {currentIndex + 1} / {maxIndex + 1}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}