// components/RecentUploads.tsx
"use client";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  ShoppingCartIcon,
  ClockIcon,
  Loader2,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useCart } from "../../app/contexts/CartContext";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { useWishlist } from "../../app/contexts/WishlistContext";
import { API_ROOT_URL } from "@/services/apiBase";

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

interface Product {
  _id: string;
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice: number;
  currency: string;
  category: {
    _id: string;
    name: string;
  };
  brand: string;
  mainImage: string;
  images: string[];
  stock: number;
  availability: string;
  type: string;
  offerType: "featured" | "sale" | "new" | "none";
  isFeatured: boolean;
  offerBadge: string;
  offerBadgeColor: string;
  isOnSale: boolean;
  discountPercentage: number;
  rating: string;
  isActive: boolean;
  soldCount: number;
  finalPrice: number;
  offerDisplay: {
    type: string;
    badge: string;
    color: string;
    priority: number;
  };
  createdAt: string;
  updatedAt: string;
}

const RecentUploads = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsToShow, setItemsToShow] = useState(4);
  const [imagesLoaded, setImagesLoaded] = useState<{ [key: string]: boolean }>({});
  const [fallbackUsed, setFallbackUsed] = useState<{ [key: string]: boolean }>({});
  const [imageErrors, setImageErrors] = useState<{ [key: string]: boolean }>({});
  const [addingToCart, setAddingToCart] = useState<string | null>(null);

  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist, checkInWishlist } =
    useWishlist();
  const { user } = useUserAuth();

  const getCurrencySymbol = (currency: string | undefined) => {
    switch (currency) {
      case "BDT":
        return "৳";
      case "USD":
        return "$";
      case "EUR":
        return "€";
      case "GBP":
        return "£";
      default:
        return "$";
    }
  };

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} ${diffMins === 1 ? "minute" : "minutes"} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_ROOT_URL}/products/latest?limit=10`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !data.data) {
          throw new Error("Invalid response format");
        }

        const recentProducts = [...data.data]
          .sort((a: Product, b: Product) => {
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          })
          .slice(0, 10)
          .map((product: Product) => ({
            ...product,
            id: product.id || product._id,
          }));

        setProducts(recentProducts);
        setLoading(false);
      } catch (err: unknown) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load products. Please check your connection.",
        );
        setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const count =
        window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 2 : 1;
      setItemsToShow((current) => (current === count ? current : count));
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, products.length - itemsToShow);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleImageLoad = (productId: string) => {
    setImagesLoaded((prev) => ({ ...prev, [productId]: true }));
    setImageErrors((prev) => ({ ...prev, [productId]: false }));
  };

  const handleImageError = (productId: string) => {
    if (!fallbackUsed[productId]) {
      setFallbackUsed((prev) => ({ ...prev, [productId]: true }));
      setImagesLoaded((prev) => ({ ...prev, [productId]: false }));
      return;
    }

    setImageErrors((prev) => ({ ...prev, [productId]: true }));
    setImagesLoaded((prev) => ({ ...prev, [productId]: true }));
  };

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const availableStock = product.stock ?? 0;
    if (availableStock <= 0) {
      toast.error("Out of stock");
      return;
    }

    setAddingToCart(product.id);

    const cartProduct = {
      _id: product._id,
      name: product.name,
      price: product.finalPrice || product.price,
      inStock: availableStock > 0,
      image: product.mainImage || product.images?.[0] || FALLBACK_PRODUCT_IMAGE,
      quantity: 1,
    };

    const success = await addToCart(cartProduct, 1);

    if (success) {
      toast.success("Added to cart!");
    } else {
      toast.error("Failed to add to cart");
    }

    setAddingToCart(null);
  };

  const handleToggleWishlist = async (
    product: Product,
    e: React.MouseEvent,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error("Please login to add to wishlist");
      return;
    }

    const isInWishlist = checkInWishlist(product._id);

    if (isInWishlist) {
      const wishlistItem = wishlist?.items.find(
        (item) => item.product._id === product._id,
      );
      if (wishlistItem) {
        await removeFromWishlist(wishlistItem._id);
        toast.success("Removed from wishlist");
      }
    } else {
      await addToWishlist(product._id);
      toast.success("Added to wishlist");
    }
  };

  const calculateDiscount = (product: Product) => {
    if (product.discountPercentage > 0) {
      return product.discountPercentage;
    }
    if (product.isOnSale && product.finalPrice < product.price) {
      return Math.round(
        ((product.price - product.finalPrice) / product.price) * 100,
      );
    }
    return 0;
  };

  const getProductImage = (product: Product) => {
    if (fallbackUsed[product.id]) {
      return FALLBACK_PRODUCT_IMAGE;
    }
    return (
      product.mainImage?.trim() ||
      product.images?.[0]?.trim() ||
      FALLBACK_PRODUCT_IMAGE
    );
  };

  const isNewArrival = (createdAt: string) => {
    const date = new Date(createdAt);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / 3600000;
    return diffHours < 24;
  };

  if (loading) {
    return (
      <section className="py-16 pt-6 bg-white dark:bg-[#1a1a1a] text-slate-900 dark:text-white transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                Top New Releases
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Freshly added games and products
              </p>
            </div>
          </div>
          <div className="flex justify-center items-center h-96">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
              <p className="text-slate-600 dark:text-slate-400">
                Loading recent releases...
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 pt-6 bg-white dark:bg-[#1a1a1a] text-slate-900 dark:text-white transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                Top New Releases
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Freshly added games and products
              </p>
            </div>
          </div>
          <div className="text-center py-12 bg-slate-50 dark:bg-[#242429] border border-slate-200 dark:border-white/10 rounded-2xl">
            <div className="text-rose-500 text-6xl mb-4">⚠️</div>
            <p className="text-rose-600 dark:text-rose-400 font-medium mb-2">
              Failed to load recent releases
            </p>
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 max-w-md mx-auto">
              {error}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="py-16 pt-6 bg-white dark:bg-[#1a1a1a] text-slate-900 dark:text-white transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                Top New Releases
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Freshly added games and products
              </p>
            </div>
          </div>
          <div className="text-center py-12 bg-slate-50 dark:bg-[#242429] border border-slate-200 dark:border-white/10 rounded-2xl">
            <ClockIcon className="w-16 h-16 text-slate-400 dark:text-slate-500 mx-auto mb-4" />
            <p className="text-slate-700 dark:text-slate-200 font-medium">
              No recent releases available.
            </p>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
              Check back soon for new products!
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 pt-6 bg-white dark:bg-[#1a1a1a] text-slate-900 dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
              Top New Releases
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Freshly added games and products
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-2 self-end sm:self-auto">
            <button
              onClick={prevSlide}
              disabled={currentIndex === 0}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${currentIndex === 0
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 cursor-pointer"
                }`}
              aria-label="Previous slide"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              disabled={currentIndex >= maxIndex}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${currentIndex >= maxIndex
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 cursor-pointer"
                }`}
              aria-label="Next slide"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slider */}
        <div className="relative group">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-out gap-6 py-5"
              style={{
                transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)`,
              }}
            >
              {products.map((product) => {
                const discount = calculateDiscount(product);
                const productImage = getProductImage(product);
                const isImageLoaded = imagesLoaded[product.id];
                const hasImageError = imageErrors[product.id];
                const stock = product.stock ?? 0;
                const finalPrice = product.finalPrice || product.price;
                const originalPrice = product.price;
                const isInWishlist = checkInWishlist(product._id);
                const relativeTime = getRelativeTime(product.createdAt);
                const isNew = isNewArrival(product.createdAt);

                return (
                  <div
                    key={product._id}
                    className="flex-shrink-0 w-full"
                    style={{
                      flexBasis: `calc(${100 / itemsToShow}% - ${itemsToShow > 1
                          ? (24 * (itemsToShow - 1)) / itemsToShow
                          : 0
                        }px)`,
                    }}
                  >
                    <Link href={`/product/${product.id}`}>
                      <div className="relative group/card overflow-hidden rounded-2xl bg-slate-50 dark:bg-[#242429] border border-slate-200 dark:border-white/10 hover:border-orange-500/60 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer">
                        {/* Product Image */}
                        <div className="relative w-full aspect-square overflow-hidden bg-slate-100 dark:bg-slate-900">
                          {!isImageLoaded && !hasImageError && (
                            <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-100 dark:bg-slate-900">
                              <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
                            </div>
                          )}

                          {hasImageError && (
                            <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-100 dark:bg-slate-900">
                              <div className="text-center">
                                <div className="text-slate-500 dark:text-slate-400 text-xs">
                                  Failed to load
                                </div>
                              </div>
                            </div>
                          )}

                          <img
                            src={productImage}
                            alt={product.name}
                            className={`absolute inset-0 w-full h-full object-cover transform group-hover/card:scale-110 transition-transform duration-500 ${isImageLoaded && !hasImageError
                                ? "opacity-100"
                                : "opacity-0"
                              }`}
                            onLoad={() => handleImageLoad(product.id)}
                            onError={() => handleImageError(product.id)}
                            loading="lazy"
                          />

                          {discount > 0 && isImageLoaded && !hasImageError && (
                            <div className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full z-20">
                              -{discount}%
                            </div>
                          )}

                          {isImageLoaded && !hasImageError && (
                            <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 z-20">
                              <ClockIcon className="w-3 h-3 text-orange-400" />
                              <span>{relativeTime}</span>
                            </div>
                          )}

                          {isNew && isImageLoaded && !hasImageError && (
                            <div className="absolute inset-0 border-2 border-amber-500 rounded-2xl pointer-events-none z-20" />
                          )}

                          {stock > 0 && stock < 10 && isImageLoaded && (
                            <div className="absolute bottom-3 right-3 bg-amber-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-full z-20">
                              Only {stock} left
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 truncate">
                              {product.category?.name || "Product"}
                            </p>
                            <button
                              onClick={(e) => handleToggleWishlist(product, e)}
                              className="p-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 transition-colors cursor-pointer"
                              aria-label={`Add ${product.name} to wishlist`}
                            >
                              <HeartIcon
                                className={`w-4 h-4 ${isInWishlist
                                    ? "fill-rose-500 text-rose-500"
                                    : "text-slate-700 dark:text-slate-200"
                                  }`}
                              />
                            </button>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">
                            {product.name}
                          </h3>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-slate-900 dark:text-white font-extrabold text-lg">
                              {getCurrencySymbol(product.currency)}
                              {finalPrice.toFixed(2)}
                            </span>
                            {discount > 0 && originalPrice > finalPrice && (
                              <span className="text-sm text-slate-500 dark:text-slate-400 line-through">
                                {getCurrencySymbol(product.currency)}
                                {originalPrice.toFixed(2)}
                              </span>
                            )}
                          </div>

                          {/* Add to Cart Button */}
                          <button
                            onClick={(e) => handleAddToCart(product, e)}
                            disabled={stock <= 0 || addingToCart === product.id}
                            className="w-full mt-4 px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold rounded-xl opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {addingToCart === product.id ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Adding...
                              </>
                            ) : (
                              <>
                                <ShoppingCartIcon className="w-4 h-4" />
                                {stock <= 0 ? "Out of Stock" : "Add to Cart"}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Arrows */}
          {products.length > itemsToShow && currentIndex > 0 && (
            <button
              onClick={prevSlide}
              className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-full shadow-lg items-center justify-center text-slate-800 dark:text-white hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
          )}

          {products.length > itemsToShow && currentIndex < maxIndex && (
            <button
              onClick={nextSlide}
              className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-full shadow-lg items-center justify-center text-slate-800 dark:text-white hover:bg-orange-600 hover:text-white dark:hover:bg-orange-600 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Progress Bar */}
        {products.length > itemsToShow && (
          <div className="flex justify-center mt-4">
            <div className="w-48 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 rounded-full transition-all duration-300"
                style={{
                  width:
                    maxIndex > 0 ? `${(currentIndex / maxIndex) * 100}%` : "0%",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentUploads;