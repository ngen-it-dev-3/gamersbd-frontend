"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ChevronRight,
  Home,
  Package,
  Loader2,
  ShoppingCart,
  Heart,
} from "lucide-react";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "@/services/imageFallback";
import { useCart } from "@/app/contexts/CartContext";
import { useWishlist } from "@/app/contexts/WishlistContext";

interface Product {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  images?: unknown[];
  image?: unknown;
  mainImage?: unknown;
  rating?: number | string;
  reviews?: number;
  inStock: boolean;
  stock?: number;
  description?: string;
  badge?: string;
  slug?: string;
  category?: string | { _id: string; name: string };
}

interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  parentCategory?: {
    _id: string;
    name: string;
    slug: string;
  };
}

const SAVED_PICKS_KEY = "gamersbd-category-landing-saved";

const getCategoryName = (product: Product): string => {
  if (!product.category) return "Uncategorized";
  if (typeof product.category === "string") return product.category;
  return product.category.name || "Uncategorized";
};

const normalizePrice = (price: number): number => {
  if (!Number.isFinite(price)) return 0;
  return price > 1000 ? price / 100 : price;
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
  isDark,
  onAddToCart,
  isAdding,
  isWishlisted,
  onToggleWishlist,
}: {
  product: Product;
  isDark: boolean;
  onAddToCart: (product: Product, resolvedImage: string) => Promise<void>;
  isAdding: boolean;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product, resolvedImage: string) => Promise<void>;
}) => {
  const initialImg = resolveImageSource(
    product.images?.[0] || product.image || product.mainImage,
  );
  const [imgSrc, setImgSrc] = useState<string>(initialImg);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setImgSrc(initialImg);
    setFallbackFailed(false);
  }, [product._id, initialImg]);

  const rawFinal = Number(product.discountPrice ?? product.price ?? 0);
  const rawOriginal = Number(product.originalPrice ?? product.price ?? 0);

  const displayPrice = normalizePrice(rawFinal);
  const displayOriginalPrice = normalizePrice(rawOriginal);
  const hasDiscount = displayOriginalPrice > displayPrice && displayPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(
        ((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100,
      )
    : 0;
  const saveAmount = hasDiscount ? displayOriginalPrice - displayPrice : 0;
  const categoryName = getCategoryName(product);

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
      className="group relative flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-500/60 hover:shadow-xl"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-[#14161c]">
        <Link href={`/product/${product._id}`} className="block h-full w-full">
          {!fallbackFailed ? (
            <img
              src={imgSrc}
              alt={product.name}
              loading="lazy"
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

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
            -{discountPercent}%
          </div>
        )}

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => void onToggleWishlist(product, imgSrc)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/90 text-slate-700 shadow-sm backdrop-blur-sm transition hover:scale-105 hover:bg-rose-500 hover:text-white dark:border-white/15 dark:bg-[#14161c]/85 dark:text-slate-200 dark:hover:bg-rose-500"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? "fill-rose-500 text-rose-500 group-hover:text-white" : ""
            }`}
          />
        </button>

        {/* Out of Stock Overlay */}
        {!product.inStock && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/70">
            <span className="rounded-full bg-red-500/90 px-3 py-1 text-sm text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p
          className="mb-1 text-sm"
          style={{ color: isDark ? "#94a3b8" : "#64748b" }}
        >
          {categoryName}
        </p>

        <div className="flex items-start justify-between gap-2">
          <Link href={`/product/${product._id}`} className="min-w-0 flex-1">
            <h3
              className="line-clamp-1 text-lg font-semibold transition-colors hover:text-purple-600 dark:hover:text-purple-400"
              style={{ color: isDark ? "#f8fafc" : "#0f172a" }}
            >
              {product.name}
            </h3>
          </Link>

          <button
            type="button"
            onClick={() => void onAddToCart(product, imgSrc)}
            className="shrink-0 rounded-full p-1.5 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/10"
            aria-label={`Add ${product.name} to cart`}
            disabled={!product.inStock || isAdding}
          >
            {isAdding ? (
              <Loader2 className="h-4 w-4 animate-spin text-purple-600 dark:text-purple-400" />
            ) : (
              <ShoppingCart
                className="h-4 w-4"
                style={{ color: isDark ? "#f8fafc" : "#0f172a" }}
              />
            )}
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className="text-lg font-medium"
            style={{ color: isDark ? "#f8fafc" : "#0f172a" }}
          >
            ${displayPrice.toFixed(2)}
          </span>
          {hasDiscount && (
            <>
              <span
                className="text-sm line-through"
                style={{ color: isDark ? "#94a3b8" : "#64748b" }}
              >
                ${displayOriginalPrice.toFixed(2)}
              </span>
              <span className="text-xs font-medium text-amber-600 dark:text-[#d88616]">
                Save ${saveAmount.toFixed(2)}
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

const SubcategoryPage = () => {
  const params = useParams();
  const id = params?.id as string;
  const { resolvedTheme, theme: activeThemeName } = useTheme();
  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [domDark, setDomDark] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [subcategory, setSubcategory] = useState<Subcategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [wishlistedIds, setWishlistedIds] = useState<string[]>([]);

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
        setWishlistedIds(
          parsed.filter((itemId): itemId is string => typeof itemId === "string"),
        );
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
      .filter((itemId: unknown): itemId is string => typeof itemId === "string" && itemId.length > 0);
    if (ids.length > 0) {
      setWishlistedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  }, [wishlist]);

  const handleToggleWishlist = useCallback(
    async (product: Product, resolvedImage: string) => {
      const productId = String(product._id);
      const alreadySaved = wishlistedIds.includes(productId);
      const nextSaved = !alreadySaved;

      setWishlistedIds((prev) =>
        nextSaved
          ? Array.from(new Set([...prev, productId]))
          : prev.filter((itemId) => itemId !== productId),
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
            const rawFinal = Number(product.discountPrice ?? product.price ?? 0);
            await addToWishlist({
              _id: product._id,
              id: product._id,
              name: product.name,
              price: normalizePrice(rawFinal),
              images: [resolvedImage],
            } as any);
          }
          toast.success(`${product.name} added to wishlist!`);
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
    if (!id) return;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

        const [subcategoryResponse, productsResponse] = await Promise.all([
          axios.get(`${API_URL}/api/categories/${id}`, {
            signal: controller.signal,
          }),
          axios.get(`${API_URL}/api/categories/${id}/products`, {
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        if (subcategoryResponse.data?.success && subcategoryResponse.data?.data) {
          setSubcategory(subcategoryResponse.data.data);
        } else {
          setSubcategory(null);
        }

        if (productsResponse.data?.success) {
          const rawList = Array.isArray(productsResponse.data.data)
            ? productsResponse.data.data
            : [];
          const formattedProducts: Product[] = rawList.map((p: any) => ({
            ...p,
            finalPrice: p.discountPrice ?? p.price,
            originalPrice: p.originalPrice ?? p.price,
            inStock:
              typeof p.inStock === "boolean"
                ? p.inStock
                : Number(p.stock ?? 0) > 0,
            rating: typeof p.rating === "number" ? p.rating : 4.5,
            reviews: Number(p.reviews ?? 0),
            image: p.images?.[0] || p.mainImage || p.image,
            category: p.category,
          }));
          setProducts(formattedProducts);
        } else {
          setError("Failed to load products");
        }
      } catch (err: any) {
        if (axios.isCancel(err) || err?.name === "CanceledError") return;
        console.error("Error fetching subcategory data:", err);
        setError(err?.response?.data?.message || "Failed to load data");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchData();
    return () => controller.abort();
  }, [id]);

  const handleAddToCart = useCallback(
    async (product: Product, resolvedImage: string) => {
      setAddingId(product._id);
      try {
        const rawFinal = Number(product.discountPrice ?? product.price ?? 0);
        const displayPrice = normalizePrice(rawFinal);
        await addToCart(
          {
            ...product,
            id: product._id,
            price: displayPrice,
            image: resolvedImage,
          },
          1,
        );
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("cart-updated"));
        }
        toast.success(`${product.name} added to cart!`);
      } catch {
        toast.error("Could not add item to cart");
      } finally {
        setAddingId(null);
      }
    },
    [addToCart],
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

  if (error || !subcategory) {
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
            Subcategory Not Found
          </h1>
          <p
            className="mb-6"
            style={{ color: isDark ? "#94a3b8" : "#475569" }}
          >
            {error || "The subcategory you are looking for does not exist."}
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
        className="relative border-b"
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
            className="flex flex-wrap items-center gap-2 text-sm"
          >
            <Link
              href="/"
              className="flex items-center gap-1 text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
            >
              <Home className="h-4 w-4" />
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

            {subcategory.parentCategory && (
              <>
                <Link
                  href={`/category/${subcategory.parentCategory.slug}`}
                  className="text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
                >
                  {subcategory.parentCategory.name}
                </Link>
                <ChevronRight className="h-4 w-4 text-slate-400 dark:text-gray-600" />
              </>
            )}

            <span className="font-medium capitalize text-purple-600 dark:text-purple-400">
              {subcategory.name || id}
            </span>
          </nav>

          <div className="mt-6 text-center">
            <h1
              className="mb-3 text-3xl font-bold capitalize sm:text-4xl md:text-5xl"
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            >
              {subcategory.name}
            </h1>
            {subcategory.description && (
              <p
                className="mx-auto max-w-2xl text-base sm:text-lg"
                style={{ color: isDark ? "#94a3b8" : "#475569" }}
              >
                {subcategory.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {products.length === 0 ? (
          <div
            style={{
              backgroundColor: isDark ? "#20222a" : "#ffffff",
              borderColor: isDark
                ? "rgba(255,255,255,0.10)"
                : "rgba(15,23,42,0.10)",
            }}
            className="rounded-2xl border py-16 text-center shadow-sm"
          >
            <Package className="mx-auto mb-4 h-16 w-16 text-slate-400 dark:text-gray-600" />
            <p style={{ color: isDark ? "#94a3b8" : "#475569" }}>
              No products found in {subcategory.name}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isDark={isDark}
                onAddToCart={handleAddToCart}
                isAdding={addingId === product._id}
                isWishlisted={wishlistedIds.includes(String(product._id))}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubcategoryPage;