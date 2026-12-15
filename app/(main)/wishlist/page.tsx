"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Heart,
  Trash2,
  ShoppingCart,
  Loader2,
  MoveRight,
  AlertCircle,
  ChevronRight,
  Home,
} from "lucide-react";
import {
  categoryLandingPages,
  type LandingVariant,
} from "@/data/category-landings";
import type { LandingProduct } from "@/data/category-landings/types";
import { getCategoryLandingPage } from "@/services/categoryLandingService";
import { useWishlist } from "@/app/contexts/WishlistContext";
import { useCart } from "@/app/contexts/CartContext";
import { useUserAuth } from "@/app/contexts/UserAuthContext";

const SAVED_PICKS_KEY = "gamersbd-category-landing-saved";
const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

interface LocalSavedEntry {
  _id: string;
  productId: string;
  product: {
    _id: string;
    id: string;
    slug: string;
    name: string;
    price: number;
    finalPrice: number;
    discountPrice?: number;
    images: string[];
    brand?: string;
    stock?: number;
  };
}

function readSavedIdsFromStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_PICKS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && id.trim().length > 0);
  } catch {
    return [];
  }
}

function writeSavedIdsToStorage(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_PICKS_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function formatBdt(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function WishlistItemImage({
  primarySrc,
  alt,
  className,
}: {
  primarySrc?: string | null;
  alt: string;
  className?: string;
}) {
  const [primaryFailed, setPrimaryFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const sanitized =
    typeof primarySrc === "string" && primarySrc.trim().length > 0
      ? primarySrc.trim()
      : null;

  useEffect(() => {
    setPrimaryFailed(false);
    setFallbackFailed(false);
  }, [sanitized]);

  const activeSrc =
    sanitized && !primaryFailed
      ? sanitized
      : !fallbackFailed
        ? FALLBACK_PRODUCT_IMAGE
        : null;

  const handleError = () => {
    if (sanitized && !primaryFailed) {
      setPrimaryFailed(true);
    } else {
      setFallbackFailed(true);
    }
  };

  if (!activeSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-black p-4 text-center">
        <span className="line-clamp-2 text-xs font-bold uppercase tracking-wider text-white/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      onError={handleError}
      className={className}
    />
  );
}

export default function WishlistRoutePage() {
  const { resolvedTheme, theme: activeThemeName } = useTheme();
  const {
    wishlist,
    isLoading,
    removeFromWishlist,
    clearWishlist,
    refreshWishlist,
  } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useUserAuth();

  const [domDark, setDomDark] = useState(false);
  const [localIds, setLocalIds] = useState<string[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<
    Record<string, LandingProduct>
  >({});
  const [isMoving, setIsMoving] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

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

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#020617" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    borderColor: isDark ? "#1e293b" : "#e2e8f0",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const notifyWishlistUpdated = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("wishlist-updated"));
    }
  }, []);

  const syncLocalSavedIds = useCallback(() => {
    setLocalIds(readSavedIdsFromStorage());
  }, []);

  useEffect(() => {
    syncLocalSavedIds();
    window.addEventListener("wishlist-updated", syncLocalSavedIds);
    window.addEventListener("storage", syncLocalSavedIds);
    return () => {
      window.removeEventListener("wishlist-updated", syncLocalSavedIds);
      window.removeEventListener("storage", syncLocalSavedIds);
    };
  }, [syncLocalSavedIds]);

  useEffect(() => {
    if (user) {
      refreshWishlist();
    }
  }, [user, refreshWishlist]);

  useEffect(() => {
    if (localIds.length === 0) return;

    const controller = new AbortController();
    const variants = Object.keys(categoryLandingPages) as LandingVariant[];

    Promise.allSettled(
      variants.map((variant) => getCategoryLandingPage(variant, controller.signal, 1)),
    ).then((results) => {
      if (controller.signal.aborted) return;
      const map: Record<string, LandingProduct> = {};
      for (const result of results) {
        if (result.status === "fulfilled") {
          for (const product of result.value.products || []) {
            if (product?.id) {
              map[String(product.id)] = product;
            }
          }
        }
      }
      setCatalogProducts(map);
    });

    return () => controller.abort();
  }, [localIds]);

  useEffect(() => {
    if (!showClearConfirm) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isClearing) {
        setShowClearConfirm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showClearConfirm, isClearing]);

  const contextItems = useMemo(() => {
    return Array.isArray(wishlist?.items) ? wishlist.items : [];
  }, [wishlist]);

  const fallbackLocalItems: LocalSavedEntry[] = useMemo(() => {
    return localIds.map((id) => {
      const matched = catalogProducts[id];
      const price = Number(matched?.price ?? 0);
      const compareAt =
        matched?.compareAtPrice !== undefined && matched?.compareAtPrice !== null
          ? Number(matched.compareAtPrice)
          : undefined;
      return {
        _id: `local-${id}`,
        productId: id,
        product: {
          _id: id,
          id,
          slug: matched?.slug || id,
          name: matched?.name || `Saved Item #${id}`,
          price: compareAt && compareAt > price ? compareAt : price,
          finalPrice: price,
          discountPrice: compareAt && compareAt > price ? price : undefined,
          images: matched?.image ? [matched.image] : [FALLBACK_PRODUCT_IMAGE],
          brand: matched?.subcategoryName || "GamersBD",
          stock: 10,
        },
      };
    });
  }, [localIds, catalogProducts]);

  const usingLocalFallback = contextItems.length === 0 && fallbackLocalItems.length > 0;
  const displayItems = contextItems.length > 0 ? contextItems : fallbackLocalItems;
  const displayCount =
    contextItems.length > 0
      ? Number(wishlist?.totalItems || contextItems.length)
      : fallbackLocalItems.length;

  const removeLocalId = (productId: string) => {
    const next = readSavedIdsFromStorage().filter((id) => id !== productId);
    writeSavedIdsToStorage(next);
    setLocalIds(next);
    notifyWishlistUpdated();
  };

  const handleMoveToCart = async (item: any) => {
    const itemId = String(item._id);
    const product = item.product;
    setIsMoving(itemId);

    const added = await addToCart(
      {
        ...product,
        id: product.id || product._id || item.productId,
        price: Number(product.finalPrice ?? product.price ?? 0),
        image: product.images?.[0] || FALLBACK_PRODUCT_IMAGE,
      },
      1,
    );

    if (added) {
      if (usingLocalFallback) {
        removeLocalId(String(item.productId || product.id || product._id));
      } else {
        await removeFromWishlist(itemId);
        notifyWishlistUpdated();
      }
    }

    setIsMoving(null);
  };

  const handleRemove = async (item: any) => {
    const itemId = String(item._id);
    setIsRemoving(itemId);

    if (usingLocalFallback) {
      removeLocalId(String(item.productId || item.product?.id || item.product?._id));
    } else {
      await removeFromWishlist(itemId);
      notifyWishlistUpdated();
    }

    setIsRemoving(null);
  };

  const handleClearAll = async () => {
    setIsClearing(true);
    if (usingLocalFallback) {
      writeSavedIdsToStorage([]);
      setLocalIds([]);
      setShowClearConfirm(false);
      notifyWishlistUpdated();
    } else {
      const cleared = await clearWishlist();
      if (cleared) {
        setShowClearConfirm(false);
        notifyWishlistUpdated();
      }
    }
    setIsClearing(false);
  };

  if (isLoading && !usingLocalFallback) {
    return (
      <div
        className="flex min-h-[60vh] items-center justify-center transition-colors duration-300"
        style={surfaceStyle}
      >
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 dark:text-purple-400" />
      </div>
    );
  }

  if (displayItems.length === 0) {
    return (
      <div
        className="flex min-h-[60vh] items-center justify-center px-4 transition-colors duration-300"
        style={surfaceStyle}
      >
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-500/20">
            <Heart className="h-12 w-12 text-purple-600 dark:text-purple-400" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            Your Wishlist is Empty
          </h1>
          <p className="mb-6 text-[#475569] dark:text-[#94a3b8]">
            Save your favorite items here and come back to them anytime.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-3 font-medium text-white transition hover:bg-purple-700"
          >
            Start Shopping
            <MoveRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen px-4 py-8 transition-colors duration-300 sm:px-6"
      style={surfaceStyle}
    >
      <div className="mx-auto max-w-7xl">
        <nav className="mb-6 flex items-center gap-2 text-sm text-[#475569] dark:text-[#94a3b8]">
          <Link
            href="/"
            className="flex items-center gap-1 transition-colors hover:text-purple-600 dark:hover:text-purple-400"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-[#0f172a] dark:text-[#ffffff]">
            Wishlist
          </span>
        </nav>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
              {wishlist?.name || "My Wishlist"}
            </h1>
            <p className="mt-1 text-[#475569] dark:text-[#94a3b8]">
              {displayCount} {displayCount === 1 ? "item" : "items"} in your
              wishlist
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 self-start rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayItems.map((item: any) => {
            const product = item.product || {};
            const itemId = String(item._id);
            const finalPrice = Number(product.finalPrice ?? product.price ?? 0);
            const comparePrice = Number(product.price ?? 0);
            const hasDiscount =
              comparePrice > finalPrice && finalPrice > 0;

            return (
              <div
                key={itemId}
                style={cardStyle}
                className="group flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:border-purple-500/60 hover:shadow-md"
              >
                <Link
                  href={`/product/${product.slug || product._id || item.productId || itemId}`}
                  className="relative block aspect-square overflow-hidden bg-[#f1f5f9] dark:bg-[#1e293b]"
                >
                  <WishlistItemImage
                    primarySrc={product.images?.[0] || product.image}
                    alt={product.name || "Wishlist item"}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {hasDiscount && (
                    <div className="absolute left-2.5 top-2.5 rounded-md bg-rose-600 px-2 py-1 text-xs font-bold text-white shadow-sm">
                      -
                      {Math.round(
                        ((comparePrice - finalPrice) / comparePrice) * 100,
                      )}
                      %
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      void handleRemove(item);
                    }}
                    disabled={isRemoving === itemId}
                    aria-label="Remove item from wishlist"
                    className="absolute right-2.5 top-2.5 rounded-full bg-[#ffffff]/90 p-2 text-[#334155] shadow-sm transition-all hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:bg-[#0f172a]/85 dark:text-[#e2e8f0] dark:hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    {isRemoving === itemId ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/product/${product.slug || product._id || item.productId || itemId}`}
                  >
                    <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-[#0f172a] transition hover:text-purple-600 dark:text-[#ffffff] dark:hover:text-purple-400">
                      {product.name}
                    </h3>
                  </Link>

                  {product.brand && (
                    <p className="mb-2 text-sm text-[#64748b] dark:text-[#94a3b8]">
                      {product.brand}
                    </p>
                  )}

                  <div className="mb-3 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                      {formatBdt(finalPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-[#94a3b8] line-through dark:text-[#64748b]">
                        {formatBdt(comparePrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-1">
                    <button
                      type="button"
                      onClick={() => void handleMoveToCart(item)}
                      disabled={isMoving === itemId || product.stock === 0}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isMoving === itemId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          Move to Cart
                        </>
                      )}
                    </button>

                    {product.stock === 0 && (
                      <p className="mt-2 flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        Out of Stock
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {showClearConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/65 p-4 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isClearing) {
                setShowClearConfirm(false);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="clear-wishlist-title"
              style={cardStyle}
              className="w-full max-w-md rounded-2xl border p-6 shadow-2xl"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <h2
                    id="clear-wishlist-title"
                    className="text-lg font-bold text-[#0f172a] dark:text-[#ffffff]"
                  >
                    Clear wishlist?
                  </h2>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#cbd5e1]">
                    This will remove every item from your wishlist. This action
                    cannot be undone.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(false)}
                  disabled={isClearing}
                  className="rounded-lg border border-[#cbd5e1] bg-[#f8fafc] px-4 py-2 font-medium text-[#1e293b] transition hover:bg-[#f1f5f9] disabled:opacity-50 dark:border-[#334155] dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:hover:bg-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleClearAll()}
                  disabled={isClearing}
                  className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-medium text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  {isClearing && <Loader2 className="h-4 w-4 animate-spin" />}
                  Clear all
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}