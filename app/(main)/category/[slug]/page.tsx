"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ChevronRight, Loader2, Star, Eye, Heart } from "lucide-react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import AddToCartButton from "../../../../components/ui/AddToCartButton";
import { useWishlist } from "../../../contexts/WishlistContext";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "@/services/imageFallback";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  level: number;
  parent?: Category | null;
  subcategories?: Category[];
}

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  images?: unknown[];
  mainImage?: unknown;
  image?: unknown;
  rating?: number;
  reviewCount?: number;
  stock?: number;
  slug?: string;
  finalPrice?: number;
  inStock?: boolean;
  description?: string;
}

const SAVED_PICKS_KEY = "gamersbd-category-landing-saved";

const formatPrice = (price: number) => {
  return price > 100 ? price / 100 : price;
};

const getDiscountPercent = (original: number, discounted: number) => {
  if (!original || !discounted || original <= discounted) return 0;
  return Math.round(((original - discounted) / original) * 100);
};

const getNumericRating = (rating: number | string | undefined): number => {
  if (!rating) return 0;
  if (typeof rating === "number") return rating;
  const match = String(rating).match(/\d+/);
  return match ? parseInt(match[0], 10) / 2 : 0;
};

function syncLocalSavedId(productId: string, add: boolean): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SAVED_PICKS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const current = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
    const next = add
      ? Array.from(new Set([...current, productId]))
      : current.filter((id) => id !== productId);
    window.localStorage.setItem(SAVED_PICKS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

const ProductCard = ({
  product,
  onQuickView,
  isDark,
  isWishlisted,
  onToggleWishlist,
}: {
  product: Product;
  onQuickView: (product: Product) => void;
  isDark: boolean;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(() =>
    resolveImageSource(
      product.images?.[0] || product.mainImage || product.image,
    ),
  );
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const primaryResolved = resolveImageSource(
    product.images?.[0] || product.mainImage || product.image,
  );

  useEffect(() => {
    setImgSrc(primaryResolved);
    setFallbackFailed(false);
  }, [product._id, primaryResolved]);

  const finalPrice = product.finalPrice || product.discountPrice || product.price;
  const originalPrice = product.originalPrice || product.price;
  const discount = getDiscountPercent(originalPrice, finalPrice);
  const rating = product.rating || 0;
  const productHref = `/product/${product.slug || product._id}`;

  const handleImageError = () => {
    if (imgSrc !== NO_IMAGE_FALLBACK && !fallbackFailed) {
      setImgSrc(NO_IMAGE_FALLBACK);
    } else {
      setFallbackFailed(true);
    }
  };

  return (
    <article
      style={{
        backgroundColor: isDark ? "#20222a" : "#ffffff",
        borderColor: isDark
          ? "rgba(255,255,255,0.10)"
          : "rgba(15,23,42,0.10)",
        color: isDark ? "#f8fafc" : "#0f172a",
      }}
      className="group relative flex flex-col overflow-hidden rounded-xl border shadow-sm transition-all hover:-translate-y-0.5 hover:border-purple-500/60 hover:shadow-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-[#14161c]">
        <Link href={productHref} className="block h-full w-full">
          {!fallbackFailed ? (
            <img
              src={imgSrc}
              alt={product.name}
              onError={handleImageError}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-black p-4 text-center">
              <span className="line-clamp-2 text-xs font-bold uppercase tracking-wider text-white/80">
                {product.name}
              </span>
            </div>
          )}
        </Link>

        {discount > 0 && (
          <div className="pointer-events-none absolute left-2 top-2 z-10 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
            -{discount}%
          </div>
        )}

        {!product.inStock && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/70">
            <span className="rounded-full bg-red-500/90 px-3 py-1 text-sm text-white">
              Out of Stock
            </span>
          </div>
        )}

        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-all duration-300 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:bg-purple-600"
          >
            <Eye className="h-4 w-4 text-white" />
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:bg-red-500/90"
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? "fill-red-400 text-red-400" : "text-white"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link href={productHref}>
          <h3
            className="mb-2 line-clamp-1 font-medium transition-colors hover:text-purple-600 dark:hover:text-purple-400"
            style={{ color: isDark ? "#f8fafc" : "#0f172a" }}
          >
            {product.name}
          </h3>
        </Link>

        {rating > 0 && (
          <div className="mb-2 flex items-center gap-1">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-slate-300 dark:text-gray-600"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-slate-500 dark:text-gray-400">
              {rating.toFixed(1)}
            </span>
          </div>
        )}

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
            ${finalPrice.toFixed(2)}
          </span>
          {originalPrice > finalPrice && (
            <span className="text-sm text-slate-400 line-through dark:text-gray-500">
              ${originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-3">
          <AddToCartButton
            product={{
              _id: product._id,
              name: product.name,
              price: finalPrice,
              inStock: product.inStock || false,
              image: imgSrc,
            }}
            quantity={1}
            variant="default"
            size="sm"
            showIcon={true}
          />
        </div>
      </div>
    </article>
  );
};

const QuickViewModal = ({
  product,
  onClose,
  isDark,
}: {
  product: Product;
  onClose: () => void;
  isDark: boolean;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(() =>
    resolveImageSource(
      product.images?.[0] || product.mainImage || product.image,
    ),
  );
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const primaryResolved = resolveImageSource(
    product.images?.[0] || product.mainImage || product.image,
  );

  useEffect(() => {
    setImgSrc(primaryResolved);
    setFallbackFailed(false);
  }, [product._id, primaryResolved]);

  const finalPrice = product.finalPrice || product.discountPrice || product.price;
  const originalPrice = product.originalPrice || product.price;
  const discount = getDiscountPercent(originalPrice, finalPrice);

  useEffect(() => {
    setIsVisible(true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow || "unset";
    };
  }, []);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(onClose, 250);
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose]);

  const handleImageError = () => {
    if (imgSrc !== NO_IMAGE_FALLBACK && !fallbackFailed) {
      setImgSrc(NO_IMAGE_FALLBACK);
    } else {
      setFallbackFailed(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className={`fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />
      <div className="relative flex min-h-screen items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
          style={{
            backgroundColor: isDark ? "#20222a" : "#ffffff",
            borderColor: isDark
              ? "rgba(255,255,255,0.12)"
              : "rgba(15,23,42,0.12)",
            color: isDark ? "#f8fafc" : "#0f172a",
          }}
          className={`relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border shadow-2xl transition-all duration-300 ${
            isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close quick view"
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 transition-all duration-300 hover:bg-purple-600 hover:text-white dark:border-gray-700 dark:bg-[#14161c] dark:text-gray-300"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-2">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100 dark:bg-[#14161c]">
              {!fallbackFailed ? (
                <img
                  src={imgSrc}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-black p-6 text-center">
                  <span className="text-sm font-bold uppercase tracking-wider text-white/80">
                    {product.name}
                  </span>
                </div>
              )}
              {discount > 0 && (
                <div className="absolute left-2 top-2 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                  -{discount}%
                </div>
              )}
            </div>

            <div className="space-y-6">
              <h2
                className="text-2xl font-bold sm:text-3xl"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                {product.name}
              </h2>

              {product.description && (
                <p
                  className="leading-relaxed"
                  style={{ color: isDark ? "#94a3b8" : "#475569" }}
                >
                  {product.description}
                </p>
              )}

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-purple-600 dark:text-purple-400 sm:text-4xl">
                  ${finalPrice.toFixed(2)}
                </span>
                {originalPrice > finalPrice && (
                  <>
                    <span className="text-xl text-slate-400 line-through dark:text-gray-500">
                      ${originalPrice.toFixed(2)}
                    </span>
                    <span className="rounded-full bg-green-500/10 px-2 py-1 text-sm text-green-600 dark:text-green-400">
                      Save ${(originalPrice - finalPrice).toFixed(2)}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {product.inStock ? (
                  <>
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-sm text-green-600 dark:text-green-400">
                      In Stock
                    </span>
                  </>
                ) : (
                  <>
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="text-sm text-red-600 dark:text-red-400">
                      Out of Stock
                    </span>
                  </>
                )}
              </div>

              <AddToCartButton
                product={{
                  _id: product._id,
                  name: product.name,
                  price: finalPrice,
                  inStock: product.inStock || false,
                  image: imgSrc,
                }}
                quantity={1}
                variant="default"
                size="lg"
                showIcon={true}
                onSuccess={handleClose}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CategoryPage = () => {
  const params = useParams();
  const { resolvedTheme, theme: activeThemeName } = useTheme();
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [domDark, setDomDark] = useState(false);
  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [subCategoryProducts, setSubCategoryProducts] = useState<{
    [key: string]: Product[];
  }>({});
  const [productsLoading, setProductsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);

  const categorySlug = params?.slug as string;

  useEffect(() => {
    const readDomTheme = () => {
      if (typeof document === "undefined") return false;
      const root = document.documentElement;
      return (
        root.getAttribute("data-theme") === "dark" ||
        root.classList.contains("dark")
      );
    };

    setDomDark(readDomTheme());

    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setDomDark(readDomTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme, activeThemeName]);

  const isDark =
    resolvedTheme === "dark" ||
    activeThemeName === "dark" ||
    (resolvedTheme !== "light" && domDark);

  const pageStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#121318" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SAVED_PICKS_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setWishlistedIds(parsed.filter((id): id is string => typeof id === "string"));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!wishlist || !Array.isArray(wishlist.items)) return;
    const ids = wishlist.items
      .map((item: any) => {
        const rawProduct = item?.product;
        return typeof rawProduct === "string"
          ? rawProduct
          : rawProduct?._id || rawProduct?.id || item?.productId;
      })
      .filter((id: unknown): id is string => typeof id === "string" && id.length > 0);
    if (ids.length > 0) {
      setWishlistedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  }, [wishlist]);

  const handleToggleWishlist = useCallback(
    async (product: Product) => {
      const productId = String(product._id);
      const alreadySaved = wishlistedIds.includes(productId);
      const nextSaved = !alreadySaved;

      setWishlistedIds((prev) =>
        nextSaved
          ? Array.from(new Set([...prev, productId]))
          : prev.filter((id) => id !== productId),
      );
      syncLocalSavedId(productId, nextSaved);

      try {
        if (!nextSaved) {
          const matchedItem = wishlist?.items?.find((item: any) => {
            const rawProduct = item?.product;
            const candidateId =
              typeof rawProduct === "string"
                ? rawProduct
                : rawProduct?._id || rawProduct?.id || item?.productId;
            return String(candidateId) === productId;
          });
          if (matchedItem?._id && removeFromWishlist) {
            await removeFromWishlist(matchedItem._id);
          }
          toast.success("Removed from wishlist");
        } else {
          if (addToWishlist) {
            await addToWishlist({
              _id: product._id,
              id: product._id,
              name: product.name,
              price: product.finalPrice || product.discountPrice || product.price,
              images: [resolveImageSource(product.images?.[0] || product.mainImage || product.image)],
            } as any);
          }
          toast.success("Added to wishlist!");
        }
      } catch {
        // local state already updated
      } finally {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("wishlist-updated"));
        }
      }
    },
    [addToWishlist, removeFromWishlist, wishlist, wishlistedIds],
  );

  useEffect(() => {
    if (!categorySlug) return;
    const controller = new AbortController();

    const fetchCategory = async () => {
      try {
        setLoading(true);
        setError(null);
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";
        const res = await axios.get(
          `${API_URL}/api/categories/slug/${categorySlug}`,
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        if (res.data?.success && res.data?.data) {
          const data = res.data.data;
          setCategory(data);
          setSubcategories(
            Array.isArray(data.subcategories) ? data.subcategories : [],
          );
        } else {
          setCategory(null);
          setSubcategories([]);
          setError("Category not found");
        }
      } catch (err: any) {
        if (axios.isCancel(err) || err?.name === "CanceledError") return;
        setError(err.response?.data?.message || "Failed to load category");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchCategory();
    return () => controller.abort();
  }, [categorySlug]);

  const fetchAllSubCategoryProducts = useCallback(
    async (signal?: AbortSignal) => {
      if (!category) return;
      setProductsLoading(true);
      try {
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";
        const results: { [key: string]: Product[] } = {};
        const categoriesToLoad = [category, ...subcategories];

        await Promise.all(
          categoriesToLoad.map(async (sub) => {
            try {
              const res = await axios.get(
                `${API_URL}/api/categories/${sub._id}/products`,
                { signal },
              );
              if (signal?.aborted) return;
              if (res.data?.success) {
                results[sub._id] = (
                  Array.isArray(res.data.data) ? res.data.data : []
                ).map((p: any) => ({
                  ...p,
                  finalPrice: formatPrice(p.discountPrice || p.price),
                  originalPrice: p.originalPrice
                    ? formatPrice(p.originalPrice)
                    : formatPrice(p.price),
                  inStock: (p.stock || 0) > 0,
                  rating: getNumericRating(p.rating),
                }));
              } else {
                results[sub._id] = [];
              }
            } catch (err: any) {
              if (axios.isCancel(err) || err?.name === "CanceledError") return;
              console.error(`Error fetching products for ${sub.name}:`, err);
              results[sub._id] = [];
            }
          }),
        );

        if (!signal?.aborted) {
          setSubCategoryProducts(results);
        }
      } catch (err) {
        if (!signal?.aborted) {
          console.error("Error fetching subcategory products", err);
        }
      } finally {
        if (!signal?.aborted) {
          setProductsLoading(false);
        }
      }
    },
    [category, subcategories],
  );

  useEffect(() => {
    if (!category) return;
    const controller = new AbortController();
    void fetchAllSubCategoryProducts(controller.signal);
    return () => controller.abort();
  }, [category, fetchAllSubCategoryProducts]);

  const categoryProducts = category
    ? subCategoryProducts[category._id] || []
    : [];
  const hasProducts =
    categoryProducts.length > 0 ||
    subcategories.some(
      (sub) => (subCategoryProducts[sub._id] || []).length > 0,
    );

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center transition-colors duration-300"
        style={pageStyle}
      >
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 dark:text-purple-500" />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-4 transition-colors duration-300"
        style={pageStyle}
      >
        <div className="text-center">
          <h1
            className="mb-4 text-2xl font-bold"
            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
          >
            Category Not Found
          </h1>
          <p
            className="mb-6"
            style={{ color: isDark ? "#94a3b8" : "#475569" }}
          >
            {error || "The category you are looking for does not exist."}
          </p>
          <Link
            href="/shop"
            className="inline-flex rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition hover:bg-purple-700"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={pageStyle}
    >
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: isDark ? "#262832" : "#ffffff",
            color: isDark ? "#ffffff" : "#0f172a",
            border: isDark ? "1px solid #3f3f46" : "1px solid #e2e8f0",
            borderRadius: "12px",
          },
        }}
      />

      {/* Hero Section */}
      <div
        className="border-b"
        style={{
          background: isDark
            ? "linear-gradient(to right, rgba(88, 28, 135, 0.22), rgba(49, 46, 129, 0.22))"
            : "linear-gradient(to right, rgba(147, 51, 234, 0.08), rgba(79, 70, 229, 0.08))",
          borderColor: isDark
            ? "rgba(255,255,255,0.10)"
            : "rgba(15,23,42,0.10)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-sm"
          >
            <Link
              href="/"
              className="text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
            >
              Home
            </Link>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-gray-600" />
            <Link
              href="/categories"
              className="text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
            >
              Categories
            </Link>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-gray-600" />
            <span className="font-medium capitalize text-purple-600 dark:text-purple-400">
              {category.name}
            </span>
          </nav>

          <div className="text-center">
            <h1
              className="mb-4 text-4xl font-bold capitalize md:text-5xl"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              {category.name}
            </h1>
            {category.description && (
              <p
                className="mx-auto max-w-2xl text-lg"
                style={{ color: isDark ? "#94a3b8" : "#475569" }}
              >
                {category.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Subcategories and Products */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {categoryProducts.length > 0 && (
          <section className="mb-12">
            <div
              className="mb-6 border-b pb-4"
              style={{
                borderColor: isDark
                  ? "rgba(255,255,255,0.10)"
                  : "rgba(15,23,42,0.10)",
              }}
            >
              <h2
                className="text-2xl font-bold"
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              >
                Products
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {categoryProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onQuickView={setSelectedProduct}
                  isDark={isDark}
                  isWishlisted={wishlistedIds.includes(String(product._id))}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          </section>
        )}

        {subcategories.map((sub) => {
          const products = subCategoryProducts[sub._id] || [];

          return (
            <section key={sub._id} className="mb-12">
              <div
                className="mb-6 border-b pb-4"
                style={{
                  borderColor: isDark
                    ? "rgba(255,255,255,0.10)"
                    : "rgba(15,23,42,0.10)",
                }}
              >
                <h2
                  className="text-2xl font-bold capitalize"
                  style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                >
                  {sub.name}
                </h2>
                {sub.description && (
                  <p
                    className="mt-1 text-sm"
                    style={{ color: isDark ? "#94a3b8" : "#475569" }}
                  >
                    {sub.description}
                  </p>
                )}
                <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">
                  ID: {sub._id}
                </p>
              </div>

              {products.length === 0 ? (
                <div
                  style={{
                    backgroundColor: isDark ? "#20222a" : "#ffffff",
                    borderColor: isDark
                      ? "rgba(255,255,255,0.10)"
                      : "rgba(15,23,42,0.10)",
                  }}
                  className="rounded-xl border py-12 text-center shadow-sm"
                >
                  <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
                    No products found in {sub.name}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onQuickView={setSelectedProduct}
                      isDark={isDark}
                      isWishlisted={wishlistedIds.includes(String(product._id))}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}

        {!hasProducts && !productsLoading && subcategories.length === 0 && (
          <div
            style={{
              backgroundColor: isDark ? "#20222a" : "#ffffff",
              borderColor: isDark
                ? "rgba(255,255,255,0.10)"
                : "rgba(15,23,42,0.10)",
            }}
            className="rounded-2xl border py-16 text-center shadow-sm"
          >
            <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
              No products or subcategories found
            </p>
          </div>
        )}

        {productsLoading && !hasProducts && (
          <div className="flex justify-center py-12" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600 dark:text-purple-500" />
          </div>
        )}
      </div>

      {selectedProduct && (
        <QuickViewModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          isDark={isDark}
        />
      )}
    </div>
  );
};

export default CategoryPage;