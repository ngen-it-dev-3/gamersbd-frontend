"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trash2,
  ShoppingCart,
  Heart,
  ChevronRight,
  AlertCircle,
  Star,
} from "lucide-react";

interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  image: string;
  inStock: boolean;
  brand: string;
  rating: number;
  reviewCount: number;
  addedAt: Date;
}

const WishListPage = () => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const sampleData: WishlistItem[] = [
          {
            id: "1",
            productId: "prod_001",
            name: "ASUS ROG Strix G15 Gaming Laptop",
            slug: "asus-rog-strix-g15",
            price: 1499.99,
            originalPrice: 1799.99,
            image: "/images/products/laptop1.jpg",
            inStock: true,
            brand: "ASUS",
            rating: 4.5,
            reviewCount: 128,
            addedAt: new Date("2024-01-15"),
          },
          {
            id: "2",
            productId: "prod_002",
            name: "Razer BlackWidow V4 Mechanical Keyboard",
            slug: "razer-blackwidow-v4",
            price: 189.99,
            originalPrice: 229.99,
            image: "/images/products/keyboard1.jpg",
            inStock: true,
            brand: "Razer",
            rating: 4.8,
            reviewCount: 342,
            addedAt: new Date("2024-01-20"),
          },
          {
            id: "3",
            productId: "prod_003",
            name: "Logitech G502 X Plus Wireless Mouse",
            slug: "logitech-g502-x-plus",
            price: 159.99,
            image: "/images/products/mouse1.jpg",
            inStock: false,
            brand: "Logitech",
            rating: 4.7,
            reviewCount: 567,
            addedAt: new Date("2024-01-25"),
          },
          {
            id: "4",
            productId: "prod_004",
            name: "Samsung Odyssey G7 27",
            slug: "samsung-odyssey-g7",
            price: 699.99,
            originalPrice: 899.99,
            image: "/images/products/monitor1.jpg",
            inStock: true,
            brand: "Samsung",
            rating: 4.6,
            reviewCount: 234,
            addedAt: new Date("2024-01-28"),
          },
        ];
        setWishlistItems(sampleData);
      } catch (error) {
        console.error("Error fetching wishlist:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  const removeFromWishlist = async (itemId: string) => {
    try {
      setWishlistItems((prev) => prev.filter((item) => item.id !== itemId));
      setSelectedItems((prev) => prev.filter((id) => id !== itemId));
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  const addToCart = async (item: WishlistItem) => {
    if (!item.inStock) return;
    try {
      console.log(`Added ${item.name} to cart`);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  const moveAllToCart = () => {
    wishlistItems.forEach((item) => {
      if (item.inStock) {
        void addToCart(item);
      }
    });
  };

  const toggleSelectItem = (itemId: string) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === wishlistItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(wishlistItems.map((item) => item.id));
    }
  };

  const removeSelected = () => {
    setWishlistItems((prev) =>
      prev.filter((item) => !selectedItems.includes(item.id)),
    );
    setSelectedItems([]);
  };

  const totalItems = wishlistItems.length;
  const totalPrice = wishlistItems.reduce((sum, item) => sum + item.price, 0);
  const inStockCount = wishlistItems.filter((item) => item.inStock).length;
  const allSelected =
    wishlistItems.length > 0 && selectedItems.length === wishlistItems.length;

  if (loading) {
    return (
      <div
        id="wishlist-root"
        className="min-h-screen bg-[#f8fafc] text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc]"
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex min-h-[400px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500/30 border-t-orange-500" />
              <p className="mt-4 text-sm text-[#475569] dark:text-[#94a3b8]">
                Loading your wishlist...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Breadcrumb */}
          <div className="mb-6 flex items-center gap-2 text-sm text-[#475569] dark:text-[#94a3b8]">
            <Link href="/" className="hover:text-orange-600 dark:hover:text-orange-400">
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="font-medium text-[#0f172a] dark:text-[#ffffff]">
              Wishlist
            </span>
          </div>

          {/* Empty State */}
          <div className="rounded-2xl border border-[#e2e8f0] bg-[#ffffff] p-12 text-center shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <div className="flex flex-col items-center justify-center">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#f1f5f9] dark:bg-[#1e293b]">
                <Heart className="h-12 w-12 text-[#64748b] dark:text-[#94a3b8]" />
              </div>
              <h2 className="mb-2 text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                Your wishlist is empty
              </h2>
              <p className="mb-6 text-[#475569] dark:text-[#94a3b8]">
                Save your favorite items here and come back to them anytime.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Start Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-[#475569] dark:text-[#94a3b8]">
          <Link href="/" className="hover:text-orange-600 dark:hover:text-orange-400">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-[#0f172a] dark:text-[#ffffff]">
            Wishlist
          </span>
        </div>

        {/* Header */}
        <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0f172a] dark:text-[#ffffff]">
              My Wishlist
              <span className="ml-2 text-sm font-normal text-[#64748b] dark:text-[#94a3b8]">
                ({totalItems} {totalItems === 1 ? "item" : "items"})
              </span>
            </h1>
            <p className="mt-1 text-sm text-[#475569] dark:text-[#94a3b8]">
              Products you&apos;ve saved for later
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={removeSelected}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
              >
                <Trash2 className="h-4 w-4" />
                Remove ({selectedItems.length})
              </button>
            )}
            <button
              type="button"
              onClick={moveAllToCart}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              <ShoppingCart className="h-4 w-4" />
              Move All to Cart
            </button>
          </div>
        </div>

        {/* Wishlist Stats Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                  Total Items
                </p>
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  {totalItems}
                </p>
              </div>
              <Heart className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                  Total Value
                </p>
                <p className="text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
                  ${totalPrice.toFixed(2)}
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          <div className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                  In Stock
                </p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {inStockCount}
                </p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                Available
              </span>
            </div>
          </div>
        </div>

        {/* Wishlist Items */}
        <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[#ffffff] shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
          {/* Desktop Table Header */}
          <div className="hidden grid-cols-12 gap-4 border-b border-[#e2e8f0] bg-[#f8fafc] p-4 text-xs font-semibold uppercase tracking-wide text-[#475569] dark:border-[#1e293b] dark:bg-[#1e293b]/50 dark:text-[#94a3b8] md:grid">
            <div className="col-span-1 flex items-center">
              <input
                type="checkbox"
                aria-label="Select all wishlist items"
                className="h-4 w-4 rounded border-[#cbd5e1] text-orange-500 focus:ring-orange-500 dark:border-[#475569] dark:bg-[#020617]"
                checked={allSelected}
                onChange={toggleSelectAll}
              />
            </div>
            <div className="col-span-5">Product</div>
            <div className="col-span-2 text-right">Price</div>
            <div className="col-span-2 text-center">Stock Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Items List */}
          <div className="divide-y divide-[#e2e8f0] dark:divide-[#1e293b]">
            {wishlistItems.map((item) => (
              <div
                key={item.id}
                className="p-4 transition-colors hover:bg-[#f8fafc] dark:hover:bg-[#1e293b]/30"
              >
                <div className="flex flex-col gap-4 md:grid md:grid-cols-12">
                  {/* Select Checkbox */}
                  <div className="flex items-start md:col-span-1 md:items-center">
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.name}`}
                      className="h-4 w-4 rounded border-[#cbd5e1] text-orange-500 focus:ring-orange-500 dark:border-[#475569] dark:bg-[#020617]"
                      checked={selectedItems.includes(item.id)}
                      onChange={() => toggleSelectItem(item.id)}
                    />
                  </div>

                  {/* Product Info */}
                  <div className="flex gap-4 md:col-span-5">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#1e293b]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <Link href={`/product/${item.slug}`}>
                        <h3 className="line-clamp-2 font-semibold text-[#0f172a] transition-colors hover:text-orange-600 dark:text-[#ffffff] dark:hover:text-orange-400">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="mt-1 text-sm text-[#64748b] dark:text-[#94a3b8]">
                        {item.brand}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          {[0, 1, 2, 3, 4].map((idx) => (
                            <Star
                              key={idx}
                              className={`h-3.5 w-3.5 ${idx < Math.floor(item.rating)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-[#cbd5e1] dark:text-[#475569]"
                                }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                          ({item.reviewCount})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="flex flex-col items-start justify-center md:col-span-2 md:items-end">
                    <div className="text-lg font-bold text-[#0f172a] dark:text-[#ffffff]">
                      ${item.price.toFixed(2)}
                    </div>
                    {item.originalPrice && (
                      <>
                        <div className="text-sm text-[#94a3b8] line-through dark:text-[#64748b]">
                          ${item.originalPrice.toFixed(2)}
                        </div>
                        <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          Save ${(item.originalPrice - item.price).toFixed(2)}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center justify-start md:col-span-2 md:justify-center">
                    {item.inStock ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        In Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-100 px-2.5 py-1 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                        <AlertCircle className="h-3 w-3" />
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 md:col-span-2">
                    <button
                      type="button"
                      onClick={() => void addToCart(item)}
                      disabled={!item.inStock}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${item.inStock
                          ? "bg-orange-500 text-white hover:bg-orange-600"
                          : "cursor-not-allowed bg-[#f1f5f9] text-[#94a3b8] dark:bg-[#1e293b] dark:text-[#64748b]"
                        }`}
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from wishlist`}
                      onClick={() => void removeFromWishlist(item.id)}
                      className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-[#e2e8f0] bg-[#f8fafc] p-4 dark:border-[#1e293b] dark:bg-[#1e293b]/50">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#475569] transition hover:bg-[#e2e8f0]/70 hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-[#334155] dark:hover:text-[#ffffff]"
                >
                  {allSelected ? "Deselect All" : "Select All"}
                </button>
                {selectedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={removeSelected}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-rose-700"
                  >
                    Remove Selected
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-4 py-2 text-sm font-medium text-[#0f172a] transition hover:bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#0f172a] dark:text-[#ffffff] dark:hover:bg-[#1e293b]"
                >
                  Continue Shopping
                </Link>
                <button
                  type="button"
                  onClick={moveAllToCart}
                  className="inline-flex items-center justify-center rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                >
                  Move All to Cart
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Products Section */}
        <div className="mt-12">
          <h2 className="mb-6 text-2xl font-bold text-[#0f172a] dark:text-[#ffffff]">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-4 shadow-sm transition-shadow hover:shadow-md dark:border-[#1e293b] dark:bg-[#0f172a]"
              >
                <div className="mb-3 h-32 w-full animate-pulse rounded-lg bg-[#e2e8f0] dark:bg-[#1e293b]" />
                <div className="mb-2 h-4 w-full animate-pulse rounded bg-[#e2e8f0] dark:bg-[#1e293b]" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#e2e8f0] dark:bg-[#1e293b]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishListPage;