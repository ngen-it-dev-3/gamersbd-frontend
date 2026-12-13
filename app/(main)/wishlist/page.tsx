// app/dashboard/wishlist/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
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
import { useWishlist } from "../../contexts/WishlistContext";
import { useCart } from "../../contexts/CartContext";
import { useUserAuth } from "../../contexts/UserAuthContext";

export default function WishlistPage() {
  const {
    wishlist,
    isLoading,
    removeFromWishlist,
    clearWishlist,
    refreshWishlist,
  } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useUserAuth();
  const [isMoving, setIsMoving] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (user) {
      refreshWishlist();
    }
  }, [user, refreshWishlist]);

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

  const handleMoveToCart = async (itemId: string, product: any) => {
    setIsMoving(itemId);
    const added = await addToCart(product, 1);
    if (added) await removeFromWishlist(itemId);
    setIsMoving(null);
  };

  const handleRemove = async (itemId: string) => {
    setIsRemoving(itemId);
    await removeFromWishlist(itemId);
    setIsRemoving(null);
  };

  const handleClearAll = async () => {
    setIsClearing(true);
    const cleared = await clearWishlist();
    setIsClearing(false);
    if (cleared) setShowClearConfirm(false);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f8fafc] transition-colors duration-300 dark:bg-[#020617]">
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 dark:text-purple-400" />
      </div>
    );
  }

  if (!wishlist || wishlist.items.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f8fafc] px-4 transition-colors duration-300 dark:bg-[#020617]">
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
    <div className="min-h-screen bg-[#f8fafc] px-4 py-8 text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc] sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-[#475569] dark:text-[#94a3b8]">
          <Link
            href="/"
            className="flex items-center gap-1 transition-colors hover:text-purple-600 dark:hover:text-purple-400"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link
            href="/dashboard"
            className="transition-colors hover:text-purple-600 dark:hover:text-purple-400"
          >
            Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-[#0f172a] dark:text-[#ffffff]">
            Wishlist
          </span>
        </nav>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
              {wishlist.name}
            </h1>
            <p className="mt-1 text-[#475569] dark:text-[#94a3b8]">
              {wishlist.totalItems}{" "}
              {wishlist.totalItems === 1 ? "item" : "items"} in your wishlist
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

        {/* Wishlist Items Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishlist.items.map((item: any) => (
            <div
              key={item._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[#ffffff] shadow-sm transition-all duration-300 hover:border-purple-500/60 hover:shadow-md dark:border-[#1e293b] dark:bg-[#0f172a]"
            >
              {/* Product Image */}
              <Link
                href={`/product/${item.product.slug || item.product._id}`}
                className="relative block aspect-square overflow-hidden bg-[#f1f5f9] dark:bg-[#1e293b]"
              >
                <img
                  src={item.product.images?.[0] || "/placeholder.png"}
                  alt={item.product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {item.product.discountPrice &&
                  item.product.discountPrice < item.product.price && (
                    <div className="absolute left-2.5 top-2.5 rounded-md bg-rose-600 px-2 py-1 text-xs font-bold text-white shadow-sm">
                      -
                      {Math.round(
                        ((item.product.price - item.product.discountPrice) /
                          item.product.price) *
                        100,
                      )}
                      %
                    </div>
                  )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    void handleRemove(item._id);
                  }}
                  disabled={isRemoving === item._id}
                  aria-label="Remove item from wishlist"
                  className="absolute right-2.5 top-2.5 rounded-full bg-[#ffffff]/90 p-2 text-[#334155] shadow-sm transition-all hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:bg-[#0f172a]/85 dark:text-[#e2e8f0] dark:hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  {isRemoving === item._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </Link>

              {/* Product Info */}
              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/product/${item.product.slug || item.product._id}`}
                >
                  <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-[#0f172a] transition hover:text-purple-600 dark:text-[#ffffff] dark:hover:text-purple-400">
                    {item.product.name}
                  </h3>
                </Link>

                {item.product.brand && (
                  <p className="mb-2 text-sm text-[#64748b] dark:text-[#94a3b8]">
                    {item.product.brand}
                  </p>
                )}

                <div className="mb-3 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                    ${(item.product.finalPrice || item.product.price).toFixed(2)}
                  </span>
                  {item.product.discountPrice &&
                    item.product.discountPrice < item.product.price && (
                      <span className="text-sm text-[#94a3b8] line-through dark:text-[#64748b]">
                        ${item.product.price.toFixed(2)}
                      </span>
                    )}
                </div>

                {item.product.platform && item.product.platform.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {item.product.platform.slice(0, 2).map((platform: any) => (
                      <span
                        key={platform}
                        className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-0.5 text-xs text-[#334155] dark:border-[#334155] dark:bg-[#1e293b] dark:text-[#cbd5e1]"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-1">
                  <button
                    type="button"
                    onClick={() => void handleMoveToCart(item._id, item.product)}
                    disabled={isMoving === item._id || item.product.stock === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isMoving === item._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4" />
                        Move to Cart
                      </>
                    )}
                  </button>

                  {item.product.stock === 0 && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      Out of Stock
                    </p>
                  )}

                  {item.note && (
                    <p className="mt-2 line-clamp-2 text-xs italic text-[#64748b] dark:text-[#94a3b8]">
                      Note: {item.note}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clear All Confirmation Modal */}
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
              className="w-full max-w-md rounded-2xl border border-[#e2e8f0] bg-[#ffffff] p-6 shadow-2xl dark:border-[#1e293b] dark:bg-[#0f172a]"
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