// components/GamesAchivement.tsx
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  StarIcon,
  ShoppingCartIcon,
  Loader2,
  TrophyIcon,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useCart } from "../../app/contexts/CartContext";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { useWishlist } from "../../app/contexts/WishlistContext";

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

const AUTO_PLAY_INTERVAL_MS = 4000;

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

const getCurrencySymbol = (currency?: string): string => {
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

export default function GamesAchivement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(4);
  const [isHovered, setIsHovered] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);
  const [wishlistBusyId, setWishlistBusyId] = useState<string | null>(null);

  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist, checkInWishlist } =
    useWishlist();
  const { user } = useUserAuth();

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const fetchAchievementGames = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${apiUrl}/api/products/latest?limit=10`, {
          signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch products (${response.status})`);
        }

        const data = await response.json();
        const allItems: Product[] = Array.isArray(data?.data) ? data.data : [];
        const activeItems = allItems.filter((p) => p.isActive !== false);

        const matchedGames = activeItems.filter((product) => {
          const catName =
            typeof product.category === "object" && product.category !== null
              ? product.category.name?.toLowerCase() || ""
              : String(product.category || "").toLowerCase();

          const isGameCategory =
            product.type === "card-game" ||
            product.type === "game" ||
            catName.includes("game") ||
            catName.includes("action") ||
            catName.includes("rpg");

          const ratingNum = Number(product.rating);
          const hasHighRating = !Number.isNaN(ratingNum) && ratingNum >= 4.0;
          const isFeatured =
            Boolean(product.isFeatured) || product.offerType === "featured";

          return isGameCategory || hasHighRating || isFeatured;
        });

        setProducts(
          (matchedGames.length > 0 ? matchedGames : activeItems).slice(0, 10)
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error fetching achievement games:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load achievement games"
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchAchievementGames(controller.signal);
    return () => controller.abort();
  }, [fetchAchievementGames]);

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

  // Auto-play slider (pauses on hover or hidden tab)
  useEffect(() => {
    if (loading || error || maxIndex <= 0 || isHovered) return;

    const intervalId = window.setInterval(() => {
      if (document.hidden) return;
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, AUTO_PLAY_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [loading, error, maxIndex, isHovered]);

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
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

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
        console.error("Failed to add to cart:", err);
        toast.error("Failed to add to cart");
      } finally {
        setAddingToCartId(null);
      }
    },
    [addToCart, resolveProductImage]
  );

  const handleToggleWishlist = useCallback(
    async (product: Product, productKey: string) => {
      if (!user) {
        toast.error("Please login to manage your wishlist");
        return;
      }

      setWishlistBusyId(productKey);
      try {
        const alreadySaved = checkInWishlist(product._id);
        if (alreadySaved) {
          const targetItem = wishlist?.items?.find(
            (item: any) =>
              (item?.product?._id || item?.productId || item?._id) ===
              product._id
          );
          if (targetItem?._id) {
            await removeFromWishlist(targetItem._id);
            toast.success("Removed from wishlist");
          }
        } else {
          await addToWishlist(product._id);
          toast.success("Added to wishlist");
        }
      } catch (err) {
        console.error("Wishlist toggle error:", err);
        toast.error("Could not update wishlist");
      } finally {
        setWishlistBusyId(null);
      }
    },
    [user, checkInWishlist, wishlist, removeFromWishlist, addToWishlist]
  );

  if (loading) {
    return (
      <section className="py-16 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              Games with Achievements
            </h2>
            <p className="text-gray-400 dark:text-gray-600 mt-1.5 text-sm sm:text-base">
              Curated titles with standout ratings and unlocks
            </p>
          </div>
          <div className="flex justify-center items-center py-24">
            <div className="text-center">
              <Loader2 className="w-10 h-10 text-orange-500 animate-spin mx-auto mb-3" />
              <p className="text-gray-400 dark:text-gray-600 text-sm">
                Loading games...
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center py-12 rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-red-400 font-medium text-sm mb-2">
              Failed to load products
            </p>
            <p className="text-gray-400 dark:text-gray-600 text-xs max-w-md mx-auto mb-5">
              {error}
            </p>
            <button
              type="button"
              onClick={() => fetchAchievementGames()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="py-16 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 text-center py-14">
          <TrophyIcon className="w-12 h-12 text-gray-500 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-white dark:text-gray-900 font-lato">
            Games with Achievements
          </h2>
          <p className="text-gray-400 dark:text-gray-600 text-sm mt-1">
            No games available at the moment. Check back soon for new releases.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="py-16 pt-0 bg-[#1a1a1a] dark:bg-white transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4">
        {/* Header & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl text-white dark:text-gray-900 font-bold font-lato">
              Games with Achievements
            </h2>
            <p className="text-gray-400 dark:text-gray-600 mt-1.5 text-sm sm:text-base">
              Curated titles with standout ratings and unlocks
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              disabled={maxIndex <= 0}
              aria-label="Previous slide"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${maxIndex <= 0
                  ? "bg-gray-800 dark:bg-gray-200 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-orange-600 hover:text-white cursor-pointer"
                }`}
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={maxIndex <= 0}
              aria-label="Next slide"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${maxIndex <= 0
                  ? "bg-gray-800 dark:bg-gray-200 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-orange-600 hover:text-white cursor-pointer"
                }`}
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slider Track */}
        <div className="overflow-hidden">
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
              const isWishlistBusy = wishlistBusyId === productKey;
              const isInWishlist = Boolean(checkInWishlist?.(product._id));
              const currencySymbol = getCurrencySymbol(product.currency);
              const parsedRating = Number(product.rating);
              const ratingValue = Number.isNaN(parsedRating) ? 4.5 : parsedRating;
              const categoryLabel =
                typeof product.category === "object" && product.category !== null
                  ? product.category.name || "Game"
                  : product.category || "Game";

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
                    {/* Media Box */}
                    <div className="relative w-full aspect-square overflow-hidden bg-gray-900">
                      <Link
                        href={`/product/${product._id}`}
                        className="block w-full h-full"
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
                      </Link>

                      {/* Achievement Badge */}
                      <span className="absolute top-3 left-3 z-10 bg-amber-500 text-gray-950 text-[11px] font-bold px-2.5 py-1 rounded-full shadow inline-flex items-center gap-1 pointer-events-none">
                        <TrophyIcon className="w-3 h-3" />
                        <span>Platinum</span>
                      </span>

                      {/* Rating Badge */}
                      <span className="absolute top-3 right-3 z-10 bg-black/75 text-white px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 pointer-events-none">
                        <StarIcon className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{ratingValue.toFixed(1)}</span>
                      </span>

                      {/* Discount Pill */}
                      {discount > 0 && (
                        <span className="absolute bottom-3 left-3 z-10 bg-rose-600 text-white text-xs font-bold px-2 py-0.5 rounded-full pointer-events-none">
                          -{discount}%
                        </span>
                      )}

                      {/* Low Stock Pill */}
                      {stockCount > 0 && stockCount < 10 && (
                        <span className="absolute bottom-3 right-3 z-10 bg-amber-500/95 text-gray-950 text-[11px] font-bold px-2 py-0.5 rounded-full pointer-events-none">
                          Only {stockCount} left
                        </span>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="p-4 pb-2">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-medium text-orange-400 dark:text-orange-600 truncate">
                          {categoryLabel}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleWishlist(product, productKey)}
                          disabled={isWishlistBusy}
                          aria-label={`Toggle ${product.name} in wishlist`}
                          className="p-1.5 rounded-full bg-white/5 dark:bg-gray-200 hover:bg-white/15 dark:hover:bg-gray-300 transition-colors shrink-0 cursor-pointer"
                        >
                          <HeartIcon
                            className={`w-4 h-4 ${isInWishlist
                                ? "fill-rose-500 text-rose-500"
                                : "text-white dark:text-gray-800"
                              }`}
                          />
                        </button>
                      </div>

                      <Link
                        href={`/product/${product._id}`}
                        className="block text-base font-bold text-white dark:text-gray-900 hover:text-orange-400 transition-colors line-clamp-1 mb-2"
                      >
                        {product.name}
                      </Link>

                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-white dark:text-gray-900 font-extrabold text-lg">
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

                  {/* Add to Cart CTA */}
                  <div className="p-4 pt-3">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product, productKey)}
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

        {/* Progress Indicator */}
        {products.length > itemsToShow && (
          <div className="mt-8 flex justify-center">
            <div className="w-48 h-1.5 bg-gray-800 dark:bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 rounded-full transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}