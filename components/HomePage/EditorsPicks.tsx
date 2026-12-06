// components/EditorsPicks.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  StarIcon,
  ShoppingCartIcon,
  EyeIcon,
  Loader2,
  XIcon,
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
  offerDisplay?: {
    type?: string;
    badge?: string;
    color?: string;
    priority?: number;
  };
}

type FilterType = "all" | "featured" | "sale";

const AUTO_PLAY_INTERVAL_MS = 4000;

const FILTER_OPTIONS: { id: FilterType; label: string }[] = [
  { id: "all", label: "All Picks" },
  { id: "featured", label: "Featured" },
  { id: "sale", label: "On Sale" },
];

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

const isFeaturedItem = (product: Product): boolean =>
  Boolean(product.isFeatured) ||
  product.offerType === "featured" ||
  product.offerDisplay?.type === "featured";

const isSaleItem = (product: Product): boolean => {
  const effective = getEffectivePrice(product);
  const original = Number(product.price ?? 0);
  return (
    Boolean(product.isOnSale) ||
    product.offerType === "sale" ||
    product.offerDisplay?.type === "sale" ||
    Number(product.discountPercentage ?? 0) > 0 ||
    (original > 0 && effective < original)
  );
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

const getBadgeClass = (color?: string): string => {
  switch (color?.toLowerCase()) {
    case "purple":
      return "bg-purple-600";
    case "green":
      return "bg-emerald-600";
    case "blue":
      return "bg-sky-600";
    case "red":
      return "bg-rose-600";
    case "orange":
    default:
      return "bg-orange-600";
  }
};

const getBadgeLabel = (product: Product, discount: number): string => {
  if (product.offerBadge) return product.offerBadge;
  if (product.offerDisplay?.badge) return product.offerDisplay.badge;
  if (isFeaturedItem(product)) return "Editor's Pick";
  if (discount > 0) return `${discount}% OFF`;
  if (isSaleItem(product)) return "On Sale";
  return "Featured";
};

export default function EditorsPicks() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [itemsToShow, setItemsToShow] = useState(4);
  const [isHovered, setIsHovered] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);

  const { addToCart } = useCart();

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const fetchProducts = useCallback(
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

        setProducts(activeItems);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error fetching Editor's Picks:", err);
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

  const filteredProducts = useMemo(() => {
    if (activeFilter === "featured") {
      return products.filter(isFeaturedItem);
    }
    if (activeFilter === "sale") {
      return products.filter(isSaleItem);
    }
    const featuredOnly = products.filter(isFeaturedItem);
    return featuredOnly.length > 0 ? featuredOnly : products;
  }, [products, activeFilter]);

  const maxIndex = Math.max(0, filteredProducts.length - itemsToShow);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  // Auto-slide effect
  useEffect(() => {
    if (loading || error || maxIndex <= 0 || isHovered || quickViewProduct) {
      return;
    }

    const intervalId = window.setInterval(() => {
      if (document.hidden) return;
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, AUTO_PLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [loading, error, maxIndex, isHovered, quickViewProduct]);

  const handleTabClick = useCallback((tabId: FilterType) => {
    setActiveFilter(tabId);
    setCurrentIndex(0);
  }, []);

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

  const toggleFavorite = useCallback((productKey: string) => {
    setFavorites((prev) =>
      prev.includes(productKey)
        ? prev.filter((item) => item !== productKey)
        : [...prev, productKey]
    );
  }, []);

  const handleAddToCart = useCallback(
    async (product: Product) => {
      const productKey = product._id || product.id || product.name;
      const stockCount = Number(product.stock ?? 0);

      if (stockCount <= 0) {
        toast.error("Out of stock");
        return;
      }

      setAddingToCartId(productKey);
      try {
        const finalPrice = getEffectivePrice(product);
        const imageSrc = resolveProductImage(product);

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
        toast.error("Could not add to cart");
      } finally {
        setAddingToCartId(null);
      }
    },
    [addToCart, resolveProductImage]
  );

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="py-16 bg-[#1a1a1a] dark:bg-white transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              Editor&apos;s Picks
            </h2>
            <p className="text-gray-400 dark:text-gray-600 mt-1.5 text-sm sm:text-base">
              Handpicked highlights and standout deals
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Editor picks filter"
            className="flex flex-wrap gap-2"
          >
            {FILTER_OPTIONS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabClick(filter.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${isSelected
                      ? "bg-orange-600 text-white shadow-md shadow-orange-600/20"
                      : "bg-gray-800 dark:bg-gray-100 text-gray-300 dark:text-gray-700 hover:bg-gray-700 dark:hover:bg-gray-200 border border-white/10 dark:border-gray-200"
                    }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content States */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-600 text-sm">
                Loading editor&apos;s picks...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-14 rounded-2xl bg-[#222227] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-red-400 text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => fetchProducts()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-14 rounded-2xl bg-[#222227] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-gray-400 dark:text-gray-600 text-sm">
              No products found in &ldquo;
              {FILTER_OPTIONS.find((f) => f.id === activeFilter)?.label}&rdquo;.
            </p>
            {activeFilter !== "all" && (
              <button
                type="button"
                onClick={() => handleTabClick("all")}
                className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition-colors cursor-pointer"
              >
                Show All Picks
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Carousel */}
            <div className="relative">
              <div className="overflow-hidden rounded-2xl">
                <div
                  className="flex transition-transform duration-300 ease-out gap-6 will-change-transform"
                  style={{
                    transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)`,
                  }}
                >
                  {filteredProducts.map((product) => {
                    const productKey = product._id || product.id || product.name;
                    const originalPrice = Number(product.price ?? 0);
                    const finalPrice = getEffectivePrice(product);
                    const discount = getDiscountPercent(product, finalPrice);
                    const stockCount = Number(product.stock ?? 0);
                    const isOutOfStock = stockCount <= 0;
                    const isFavorite = favorites.includes(productKey);
                    const isAdding = addingToCartId === productKey;
                    const currencySymbol = formatCurrencySymbol(
                      product.currency
                    );
                    const categoryLabel =
                      typeof product.category === "object" &&
                        product.category !== null
                        ? product.category.name || "Gaming"
                        : product.category || "Gaming";
                    const badgeColor = getBadgeClass(
                      product.offerBadgeColor || product.offerDisplay?.color
                    );
                    const badgeLabel = getBadgeLabel(product, discount);

                    return (
                      <article
                        key={productKey}
                        className="shrink-0 w-full flex flex-col justify-between bg-[#242429] dark:bg-gray-50 rounded-2xl overflow-hidden border border-white/10 dark:border-gray-200 hover:border-orange-500/40 transition-colors duration-200"
                        style={{
                          flexBasis: `calc(${100 / itemsToShow}% - ${itemsToShow > 1
                              ? (24 * (itemsToShow - 1)) / itemsToShow
                              : 0
                            }px)`,
                        }}
                      >
                        <div>
                          {/* Media Box */}
                          <div className="relative aspect-square w-full overflow-hidden bg-gray-900">
                            <Link
                              href={`/product/${product._id}`}
                              className="block w-full h-full"
                            >
                              <img
                                src={resolveProductImage(product)}
                                alt={product.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover transition-transform duration-300 hover:scale-105 will-change-transform"
                              />
                            </Link>

                            {/* Top-Left Badge */}
                            <span
                              className={`absolute top-3 left-3 z-10 px-2.5 py-1 text-[11px] font-bold rounded-full text-white shadow pointer-events-none ${badgeColor}`}
                            >
                              {badgeLabel}
                            </span>

                            {/* Top-Right Action Buttons */}
                            <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                              <button
                                type="button"
                                onClick={() => toggleFavorite(productKey)}
                                aria-label="Toggle favorite"
                                className="w-8 h-8 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <HeartIcon
                                  className={`w-4 h-4 ${isFavorite
                                      ? "fill-rose-500 text-rose-500"
                                      : "text-white"
                                    }`}
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() => setQuickViewProduct(product)}
                                aria-label="Quick view"
                                className="w-8 h-8 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <EyeIcon className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Discount Pill */}
                            {discount > 0 && (
                              <span className="absolute bottom-3 left-3 z-10 bg-rose-600 text-white text-xs font-bold px-2 py-0.5 rounded-full pointer-events-none">
                                -{discount}%
                              </span>
                            )}

                            {/* Low Stock Pill */}
                            {stockCount > 0 && stockCount < 10 && (
                              <span className="absolute bottom-3 right-3 z-10 bg-amber-500/95 text-gray-950 text-[11px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
                                {stockCount} left
                              </span>
                            )}
                          </div>

                          {/* Details */}
                          <div className="p-4 pb-2">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-medium text-orange-400 dark:text-orange-600 truncate">
                                {categoryLabel}
                              </span>

                              {product.rating && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 shrink-0">
                                  <StarIcon className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                  {product.rating}
                                </span>
                              )}
                            </div>

                            <Link
                              href={`/product/${product._id}`}
                              className="block text-base font-bold text-white dark:text-gray-900 hover:text-orange-400 transition-colors line-clamp-1 mb-2"
                            >
                              {product.name}
                            </Link>

                            <div className="flex items-baseline gap-2">
                              <span className="text-lg font-extrabold text-white dark:text-gray-900">
                                {currencySymbol}
                                {finalPrice.toFixed(2)}
                              </span>
                              {discount > 0 && originalPrice > finalPrice && (
                                <span className="text-xs text-gray-400 line-through">
                                  {currencySymbol}
                                  {originalPrice.toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* CTA Button */}
                        <div className="p-4 pt-3">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={isOutOfStock || isAdding}
                            className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {isAdding ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Adding...</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCartIcon className="w-4 h-4" />
                                <span>
                                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Prev / Next Arrows */}
              {currentIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
                  aria-label="Previous slide"
                  className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-900/95 dark:bg-white text-white dark:text-gray-900 rounded-full shadow-lg items-center justify-center border border-white/15 dark:border-gray-200 hover:bg-orange-600 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeftIcon className="w-5 h-5" />
                </button>
              )}

              {currentIndex < maxIndex && (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex))
                  }
                  aria-label="Next slide"
                  className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-900/95 dark:bg-white text-white dark:text-gray-900 rounded-full shadow-lg items-center justify-center border border-white/15 dark:border-gray-200 hover:bg-orange-600 hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRightIcon className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Dots */}
            {maxIndex > 0 && (
              <div className="flex justify-center gap-2 mt-7">
                {Array.from({ length: Math.min(maxIndex + 1, 10) }).map(
                  (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`transition-all cursor-pointer rounded-full ${idx === currentIndex
                          ? "w-7 h-2 bg-orange-600"
                          : "w-2 h-2 bg-gray-600 dark:bg-gray-300 hover:bg-gray-500"
                        }`}
                    />
                  )
                )}
              </div>
            )}

            {/* View All */}
            <div className="text-center mt-8">
              <Link
                href="/shop?filter=featured"
                className="inline-flex items-center gap-1 text-sm font-semibold text-gray-400 dark:text-gray-600 hover:text-orange-400 dark:hover:text-orange-600 transition-colors group"
              >
                <span>View All Editor&apos;s Picks</span>
                <ChevronRightIcon className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="bg-[#242429] dark:bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-white/10 dark:border-gray-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const originalPrice = Number(quickViewProduct.price ?? 0);
              const finalPrice = getEffectivePrice(quickViewProduct);
              const discount = getDiscountPercent(quickViewProduct, finalPrice);
              const stockCount = Number(quickViewProduct.stock ?? 0);
              const symbol = formatCurrencySymbol(quickViewProduct.currency);

              return (
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <h3 className="text-xl font-bold text-white dark:text-gray-900">
                      {quickViewProduct.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(null)}
                      aria-label="Close modal"
                      className="w-8 h-8 rounded-full bg-white/10 dark:bg-gray-100 text-white dark:text-gray-800 flex items-center justify-center hover:bg-white/20 transition-colors shrink-0 cursor-pointer"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-gray-900 mb-4">
                    <img
                      src={resolveProductImage(quickViewProduct)}
                      alt={quickViewProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <p className="text-sm text-gray-300 dark:text-gray-600 leading-relaxed mb-4">
                    {quickViewProduct.description ||
                      quickViewProduct.shortDescription ||
                      "No description available for this item."}
                  </p>

                  <div className="flex items-baseline gap-2.5 mb-5">
                    <span className="text-2xl font-extrabold text-white dark:text-gray-900">
                      {symbol}
                      {finalPrice.toFixed(2)}
                    </span>
                    {discount > 0 && originalPrice > finalPrice && (
                      <span className="text-sm text-gray-400 line-through">
                        {symbol}
                        {originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      await handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    disabled={stockCount <= 0}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {stockCount <= 0 ? "Out of Stock" : "Add to Cart"}
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}