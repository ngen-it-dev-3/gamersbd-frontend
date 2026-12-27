"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Heart,
  Share2,
  Star,
  Truck,
  Shield,
  RefreshCw,
  ChevronLeft,
  Minus,
  Plus,
  Check,
  Loader2,
  XCircle,
  ChevronRight,
  AlertCircle,
  Scale,
} from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { useCart } from "../../app/contexts/CartContext";
import { useWishlist } from "../../app/contexts/WishlistContext";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { NO_IMAGE_FALLBACK } from "@/services/imageFallback";
import RecentlyViewedProducts from "./RecentlyViewedProducts";
import {
  getComparedProductIds,
  MAX_COMPARE_PRODUCTS,
  setComparedProductIds,
} from "@/services/compareProducts";
import { useLanguage } from "../../app/contexts/languageContext";
import {
  addRecentlyViewedProduct,
  getTrackingCategorySlug,
  recordTrackingEvent,
  setTrackingCategoryContext,
} from "@/services/trackingClient";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface ProductCategoryObject {
  _id: string;
  name: string;
  slug?: string;
  parent?: { slug?: string; parent?: { slug?: string } };
}

interface ProductVariant {
  _id: string;
  label?: string;
  sku?: string;
  attributes?: Array<{ name: string; value: string }>;
  price?: number;
  discountPrice?: number;
  stock: number;
  image?: string;
  isActive?: boolean;
}

interface ProductBrandObject {
  _id?: string;
  name?: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  mainImage?: string;
  image?: string;
  images?: unknown[];
  videos?: string[];
  category: string | ProductCategoryObject;
  stock: number;
  inStock: boolean;
  currency?: string;
  warrantyMonths?: number;
  specifications?: Record<string, unknown>;
  variants?: ProductVariant[];
  rating?: number;
  reviews?: number;
  platform?: string[];
  tags?: string[];
  slug?: string;
  brand?: string | ProductBrandObject;
  sku?: string;
}

interface Review {
  _id: string;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
  rating: number;
  title?: string;
  comment: string;
  images?: unknown[];
  isVerifiedPurchase?: boolean;
  helpful?: {
    count: number;
    users: string[];
  };
  status?: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt?: string;
}

interface BrandApiItem {
  _id?: string;
  name?: string;
  title?: string;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const FALLBACK_IMAGE = NO_IMAGE_FALLBACK;

const formatProductPrice = (price: number, currency = "BDT"): string =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);

const getVideoEmbedUrl = (videoUrl: string): string | null => {
  try {
    const url = new URL(videoUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;

    const host = url.hostname.replace(/^www\./, "");
    let videoId: string | undefined;
    if (host === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0];
    } else if (host === "youtube.com" || host === "m.youtube.com") {
      videoId =
        url.pathname === "/watch"
          ? url.searchParams.get("v") || undefined
          : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    }

    return videoId
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
      : null;
  } catch {
    return null;
  }
};

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  if (cleanBase64.startsWith("PHN2Zy") || cleanBase64.startsWith("PD94bWw")) {
    return "image/svg+xml";
  }
  return "image/png";
};

const convertToImageSrc = (input: unknown, apiUrl: string): string | null => {
  if (!input) return null;

  if (typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;
    return convertToImageSrc(
      obj.dataUrl ??
      obj.base64 ??
      obj.url ??
      obj.secure_url ??
      obj.src ??
      obj.path ??
      obj.image,
      apiUrl
    );
  }

  if (Array.isArray(input)) {
    for (const item of input) {
      const converted = convertToImageSrc(item, apiUrl);
      if (converted) return converted;
    }
    return null;
  }

  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes("via.placeholder.com")) return null;

  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return `data:${detectBase64Mime(compact)};base64,${compact}`;
  }

  const cleanBase = apiUrl.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${cleanBase}/${cleanPath}`;
};

const getProductGallery = (
  product: Product | null,
  apiUrl: string
): string[] => {
  if (!product) return [FALLBACK_IMAGE];

  const list: string[] = [];
  const pushUnique = (src: string | null) => {
    if (src && !list.includes(src)) {
      list.push(src);
    }
  };

  pushUnique(convertToImageSrc(product.mainImage, apiUrl));

  if (Array.isArray(product.images)) {
    product.images.forEach((item) =>
      pushUnique(convertToImageSrc(item, apiUrl))
    );
  }

  pushUnique(convertToImageSrc(product.image, apiUrl));

  return list.length > 0 ? list : [FALLBACK_IMAGE];
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const ProductDetails = () => {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const { addToCart, isAddingProduct } = useCart();
  const {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    refreshWishlist,
    isLoading: wishlistLoading,
  } = useWishlist();
  const { user } = useUserAuth();
  const { t } = useLanguage();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [helpfulLoadingId, setHelpfulLoadingId] = useState<string | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState<string | null>(null);
  const [comparedProductIds, setComparedProductIdsState] = useState<string[]>(
    []
  );
  const [brandNameMap, setBrandNameMap] = useState<Record<string, string>>({});

  const productId = params?.id as string;
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} ${diffMins === 1 ? "minute" : "minutes"} ago`;
    }
    if (diffHours < 24) {
      return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
    }
    if (diffDays < 7) {
      return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
    }
    return date.toLocaleDateString();
  };

  const gallery = useMemo(
    () => getProductGallery(product, API_URL),
    [product, API_URL]
  );

  const selectedVariant = useMemo(
    () =>
      product?.variants?.find((variant) => variant._id === selectedVariantId) ||
      null,
    [product?.variants, selectedVariantId]
  );

  const availableStock = selectedVariant?.stock ?? product?.stock ?? 0;

  const mainImgSrc =
    (selectedVariant?.image &&
      convertToImageSrc(selectedVariant.image, API_URL)) ||
    gallery[selectedImage] ||
    gallery[0] ||
    FALLBACK_IMAGE;

  const originalPrice = useMemo(
    () => Number(selectedVariant?.price ?? product?.price ?? 0),
    [product?.price, selectedVariant]
  );

  const selectedDiscountPrice =
    selectedVariant?.discountPrice ??
    (selectedVariant?.price == null ? product?.discountPrice : undefined);

  const hasDiscount = useMemo(
    () =>
      typeof selectedDiscountPrice === "number" &&
      selectedDiscountPrice > 0 &&
      selectedDiscountPrice < originalPrice,
    [selectedDiscountPrice, originalPrice]
  );

  const finalPrice = useMemo(
    () => (hasDiscount ? selectedDiscountPrice! : originalPrice),
    [hasDiscount, selectedDiscountPrice, originalPrice]
  );

  const discount = useMemo(() => {
    if (!hasDiscount || originalPrice <= 0) return 0;
    return Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
  }, [hasDiscount, originalPrice, finalPrice]);

  const categoryName = useMemo(() => {
    if (!product?.category) return "Product";
    if (typeof product.category === "object") {
      return product.category.name || "Product";
    }
    return product.category || "Product";
  }, [product]);

  const categorySlug = useMemo(() => {
    if (!product?.category) return "";
    if (typeof product.category === "object") {
      return product.category.slug || "";
    }
    return "";
  }, [product]);

  const brandName = useMemo(() => {
    if (!product?.brand) return "";
    if (typeof product.brand === "object") {
      return product.brand.name || "";
    }
    return brandNameMap[product.brand] || "";
  }, [product, brandNameMap]);

  /* ----------------------------- Effects ---------------------------- */

  // Fetch brand name when product.brand is a string ID
  useEffect(() => {
    if (!product?.brand) return;
    if (typeof product.brand === "object") return;

    const brandId = product.brand as string;
    if (brandNameMap[brandId]) return;

    let active = true;
    const controller = new AbortController();

    const fetchBrand = async (): Promise<void> => {
      try {
        const res = await axios.get(`${API_URL}/api/brands/${brandId}`, {
          signal: controller.signal,
        });
        if (!active) return;

        const data = (res.data?.data ?? res.data) as BrandApiItem | undefined;
        const name = data?.name || data?.title || "";
        if (name) {
          setBrandNameMap((prev) => ({ ...prev, [brandId]: name }));
        }
      } catch (err: unknown) {
        const axiosErr = err as { name?: string };
        if (
          axiosErr?.name === "CanceledError" ||
          axiosErr?.name === "AbortError"
        ) {
          return;
        }

        try {
          const listRes = await axios.get(`${API_URL}/api/brands`, {
            signal: controller.signal,
          });
          if (!active) return;

          const raw = listRes.data?.data ?? listRes.data;
          const list: BrandApiItem[] = Array.isArray(raw) ? raw : [];

          const found = list.find((b) => b._id === brandId);
          if (found?.name) {
            setBrandNameMap((prev) => ({ ...prev, [brandId]: found.name! }));
          }
        } catch {
          // ignore
        }
      }
    };

    void fetchBrand();

    return () => {
      active = false;
      controller.abort();
    };
  }, [product?.brand, API_URL, brandNameMap]);

  // Fetch product
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const fetchProduct = async (): Promise<void> => {
      if (!productId) return;

      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/api/products/${productId}`, {
          signal: controller.signal,
        });

        if (!active) return;

        if (response.data?.success && response.data?.data) {
          const productData = response.data.data as Product;
          const stockCount = Number(productData.stock ?? 0);

          setProduct({
            ...productData,
            inStock:
              typeof productData.inStock === "boolean"
                ? productData.inStock
                : stockCount > 0,
          });

          const firstActiveVariant = Array.isArray(productData.variants)
            ? productData.variants.find(
              (variant) => variant.isActive !== false
            )
            : undefined;

          setSelectedVariantId(firstActiveVariant?._id || "");
          setSelectedImage(0);
          setQuantity(1);
          document.title = `${productData.name} | GamersBD`;
        } else {
          toast.error("Product not found");
          router.push("/shop");
        }
      } catch (error: unknown) {
        const err = error as {
          name?: string;
          response?: { data?: { message?: string } };
        };
        if (
          err?.name === "CanceledError" ||
          err?.name === "AbortError" ||
          !active
        ) {
          return;
        }
        console.error("Failed to fetch product:", error);
        toast.error(err.response?.data?.message || "Failed to load product");
        router.push("/shop");
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchProduct();

    return () => {
      active = false;
      controller.abort();
    };
  }, [productId, API_URL, router]);

  // Fetch related products
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const fetchRelatedProducts = async (): Promise<void> => {
      if (!product?._id) return;

      try {
        let categoryId = "";
        if (product.category && typeof product.category === "object") {
          categoryId = product.category._id;
        } else if (typeof product.category === "string") {
          categoryId = product.category;
        }

        if (categoryId) {
          const response = await axios.get(`${API_URL}/api/products`, {
            params: { category: categoryId, limit: 6 },
            signal: controller.signal,
          });

          if (!active) return;

          if (response.data?.success && Array.isArray(response.data?.data)) {
            const related = (response.data.data as Product[]).filter(
              (p) => p._id !== product._id
            );
            if (related.length > 0) {
              setRelatedProducts(related.slice(0, 4));
              return;
            }
          }
        }

        const fallbackResponse = await axios.get(`${API_URL}/api/products`, {
          params: { limit: 5 },
          signal: controller.signal,
        });

        if (!active) return;

        if (
          fallbackResponse.data?.success &&
          Array.isArray(fallbackResponse.data?.data)
        ) {
          setRelatedProducts(
            (fallbackResponse.data.data as Product[])
              .filter((p) => p._id !== product._id)
              .slice(0, 4)
          );
        }
      } catch (error: unknown) {
        const err = error as { name?: string };
        if (
          err?.name !== "CanceledError" &&
          err?.name !== "AbortError" &&
          active
        ) {
          console.error("Failed to fetch related products:", error);
          setRelatedProducts([]);
        }
      }
    };

    void fetchRelatedProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [product, API_URL]);

  // Fetch reviews
  const fetchReviews = useCallback(async (): Promise<void> => {
    if (!product?._id) return;

    setIsLoadingReviews(true);
    try {
      const response = await axios.get(
        `${API_URL}/api/reviews/product/${product._id}`,
        { timeout: 10000 }
      );

      if (response.data?.success) {
        const reviewsData: Review[] = Array.isArray(response.data.data)
          ? (response.data.data as Review[])
          : [];
        const uniqueReviews = reviewsData.filter(
          (review, index, self) =>
            review._id &&
            self.findIndex((r) => r._id === review._id) === index
        );
        setReviews(uniqueReviews);
      } else {
        setReviews([]);
      }
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } };
      console.error("Failed to fetch reviews:", error);
      if (err.response?.status !== 404) {
        toast.error("Failed to load reviews. Please try again later.");
      }
      setReviews([]);
    } finally {
      setIsLoadingReviews(false);
    }
  }, [product?._id, API_URL]);

  useEffect(() => {
    if (product?._id && activeTab === "reviews") {
      void fetchReviews();
    }
  }, [product?._id, activeTab, fetchReviews]);

  // Sync wishlist status
  useEffect(() => {
    if (product?._id && user) {
      refreshWishlist().catch((err) =>
        console.error("Failed to refresh wishlist:", err)
      );
    }
  }, [product?._id, user, refreshWishlist]);

  useEffect(() => {
    if (!product?._id || !wishlist) {
      setIsWishlisted(false);
      setWishlistItemId(null);
      return;
    }

    type WishlistItemShape = {
      _id?: string;
      product?: { _id?: string };
    };

    const items = (wishlist.items ?? []) as WishlistItemShape[];
    const item = items.find((wItem) => wItem.product?._id === product._id);

    setIsWishlisted(!!item);
    setWishlistItemId(item?._id || null);
  }, [wishlist, product]);

  useEffect(() => {
    if (!product?._id || typeof window === "undefined") return;
    const slug = getTrackingCategorySlug(product.category);
    setTrackingCategoryContext(slug);
    return () => setTrackingCategoryContext(undefined);
  }, [product?._id, product?.category]);

  useEffect(() => {
    if (!product?._id || typeof window === "undefined") return;
    try {
      const slug =
        typeof product.category === "object"
          ? product.category.slug
          : undefined;
      addRecentlyViewedProduct(product._id, pathname, slug);
      void recordTrackingEvent({
        eventType: "product_view",
        pathname,
        categorySlug: slug,
        productId: product._id,
      }).catch((error: unknown) =>
        console.error("Could not record product view:", error)
      );
    } catch (error) {
      console.error("Could not save recently viewed products:", error);
    }
  }, [pathname, product]);

  useEffect(() => {
    setComparedProductIdsState(getComparedProductIds());
  }, []);

  /* ----------------------------- Handlers --------------------------- */

  const toggleProductComparison = (): void => {
    if (!product?._id) return;
    const currentIds = getComparedProductIds();

    if (currentIds.includes(product._id)) {
      const nextIds = currentIds.filter((id) => id !== product._id);
      setComparedProductIds(nextIds);
      setComparedProductIdsState(nextIds);
      toast.success("Removed from comparison");
      return;
    }

    if (currentIds.length >= MAX_COMPARE_PRODUCTS) {
      toast.error(
        "You can compare up to 4 products. Remove one to add another."
      );
      return;
    }

    const nextIds = [...currentIds, product._id];
    setComparedProductIds(nextIds);
    setComparedProductIdsState(nextIds);

    void recordTrackingEvent({
      eventType: "compare",
      pathname,
      categorySlug: getTrackingCategorySlug(product.category),
      productId: product._id,
    }).catch((error: unknown) =>
      console.error("Could not record product comparison:", error)
    );

    toast.success("Added to comparison");
  };

  const increaseQuantity = useCallback((): void => {
    if (!product) return;
    if (quantity < availableStock) {
      setQuantity((prev) => prev + 1);
    } else {
      toast.error(`Only ${availableStock} items available`);
    }
  }, [product, quantity, availableStock]);

  const decreaseQuantity = useCallback((): void => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  }, [quantity]);

  const handleAddToWishlist = async (): Promise<void> => {
    if (!product?._id) {
      toast.error("Product not available");
      return;
    }

    if (!user) {
      toast.error("Please login to add to wishlist");
      router.push("/auth");
      return;
    }

    setIsAddingToWishlist(true);
    try {
      if (isWishlisted && wishlistItemId) {
        const success = await removeFromWishlist(wishlistItemId);
        if (success) {
          setIsWishlisted(false);
          setWishlistItemId(null);
        }
      } else {
        const success = await addToWishlist(product._id);
        if (success) {
          void recordTrackingEvent({
            eventType: "wishlist",
            pathname,
            categorySlug: getTrackingCategorySlug(product.category),
            productId: product._id,
          }).catch((error: unknown) =>
            console.error("Could not record wishlist event:", error)
          );

          setIsWishlisted(true);

          type WishlistItemShape = {
            _id?: string;
            product?: { _id?: string };
          };
          const items = (wishlist?.items ?? []) as WishlistItemShape[];
          const newItem = items.find(
            (item) => item.product?._id === product._id
          );
          if (newItem?._id) {
            setWishlistItemId(newItem._id);
          }
        }
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      console.error("Failed to update wishlist:", error);
      toast.error(err.response?.data?.message || "Failed to update wishlist");
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  const handleShare = async (): Promise<void> => {
    if (!product) return;

    const url = window.location.href;
    setIsSharing(true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} on GamersBD!`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Failed to share:", error);
    } finally {
      setIsSharing(false);
    }
  };

  const buildCartProduct = () => {
    if (!product) return null;
    return {
      _id: product._id,
      name: product.name,
      price: finalPrice,
      stock: availableStock,
      inStock: availableStock > 0,
      image: mainImgSrc,
      platform:
        product.platform?.length === 1 ? product.platform[0] : undefined,
      variantId: selectedVariant?._id,
      variantLabel:
        selectedVariant?.label ||
        selectedVariant?.attributes
          ?.map((attribute) => `${attribute.name}: ${attribute.value}`)
          .join(" / "),
    };
  };

  const handleBuyNow = async (): Promise<void> => {
    if (!product?._id) return;
    const cartProduct = buildCartProduct();
    if (!cartProduct) return;

    const success = await addToCart(cartProduct, quantity);
    if (success) {
      void recordTrackingEvent({
        eventType: "cart_add",
        pathname,
        categorySlug: getTrackingCategorySlug(product.category),
        productId: product._id,
      }).catch((error: unknown) =>
        console.error("Could not record cart event:", error)
      );
      router.push("/checkout");
    }
  };

  const handleAddToCart = async (): Promise<void> => {
    if (!product?._id) return;
    const cartProduct = buildCartProduct();
    if (!cartProduct) return;

    const success = await addToCart(cartProduct, quantity);
    if (success) {
      void recordTrackingEvent({
        eventType: "cart_add",
        pathname,
        categorySlug: getTrackingCategorySlug(product.category),
        productId: product._id,
      }).catch((error: unknown) =>
        console.error("Could not record cart event:", error)
      );
    }
  };

  const handleMarkHelpful = async (reviewId: string): Promise<void> => {
    if (helpfulLoadingId === reviewId) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to mark as helpful");
      return;
    }

    setHelpfulLoadingId(reviewId);
    try {
      await axios.post(
        `${API_URL}/api/reviews/${reviewId}/helpful`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Thanks for your feedback!");
      await fetchReviews();
    } catch (error: unknown) {
      const err = error as { response?: { status?: number } };
      console.error("Failed to mark helpful:", error);
      if (err.response?.status === 401) {
        toast.error("Please login to mark as helpful");
      } else {
        toast.error("Failed to mark as helpful");
      }
    } finally {
      setHelpfulLoadingId(null);
    }
  };

  const renderStars = (rating = 0) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${star <= rating
              ? "fill-yellow-500 text-yellow-500"
              : "text-gray-600"
            }`}
        />
      ))}
    </div>
  );

  /* ----------------------------- Render ----------------------------- */

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#1a1a1a] dark:text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#1a1a1a] dark:text-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Product Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The product you&apos;re looking for doesn&apos;t exist or has been
            removed.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.rating || 0;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-[#1a1a1a] dark:text-white">
      <Toaster position="bottom-right" toastOptions={{ duration: 3000 }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-6 flex-wrap">
          <Link
            href="/"
            className="hover:text-purple-700 dark:hover:text-purple-400 transition-colors"
          >
            {t("Home")}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link
            href="/shop"
            className="hover:text-purple-700 dark:hover:text-purple-400 transition-colors"
          >
            {t("Shop")}
          </Link>
          {categoryName !== "Product" && (
            <>
              <ChevronRight className="w-4 h-4" />
              <Link
                href={`/category/${categorySlug || categoryName.toLowerCase()}`}
                className="hover:text-purple-700 dark:hover:text-purple-400 transition-colors"
              >
                {categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 dark:text-white truncate">
            {product.name}
          </span>
        </nav>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Images Section */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-[#2A2A2A] border border-gray-200 dark:border-gray-800">
              <img
                src={mainImgSrc}
                alt={product.name}
                decoding="async"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_IMAGE) {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }
                }}
                className="w-full h-full object-cover transition-transform duration-300"
              />
              {discount > 0 && (
                <div className="absolute top-4 left-4 px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-full shadow">
                  -{discount}%
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {gallery.map((img, index) => (
                  <button
                    type="button"
                    key={`thumbnail-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${selectedImage === index
                        ? "border-purple-500"
                        : "border-gray-300 hover:border-gray-400 dark:border-gray-700 dark:hover:border-gray-500"
                      }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMAGE) {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {!!product.videos?.length && (
              <div className="space-y-3">
                {product.videos.map((videoUrl) =>
                  getVideoEmbedUrl(videoUrl) ? (
                    <div
                      key={videoUrl}
                      className="aspect-video overflow-hidden rounded-xl border border-gray-800 bg-black"
                    >
                      <iframe
                        src={getVideoEmbedUrl(videoUrl) || undefined}
                        title={`${product.name} product video`}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video
                      key={videoUrl}
                      src={videoUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full rounded-xl border border-gray-800 bg-black"
                      aria-label={`${product.name} product video`}
                    >
                      Your browser does not support product video playback.
                    </video>
                  )
                )}
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="space-y-6">
            <Link
              href={`/category/${categorySlug || categoryName.toLowerCase()}`}
              className="text-sm text-purple-700 dark:text-purple-400 font-medium hover:underline inline-block"
            >
              {categoryName}
            </Link>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                {renderStars(Math.round(averageRating))}
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  ({reviews.length || product.reviews || 0} reviews)
                </span>
              </div>
              {product.sku && (
                <span className="text-sm text-gray-600 dark:text-gray-500">
                  SKU: {product.sku}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-purple-700 dark:text-purple-400">
                {formatProductPrice(finalPrice, product.currency)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-600 dark:text-gray-500 line-through">
                    {formatProductPrice(originalPrice, product.currency)}
                  </span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 text-xs rounded-full font-medium">
                    Save{" "}
                    {formatProductPrice(
                      originalPrice - finalPrice,
                      product.currency
                    )}
                  </span>
                </>
              )}
            </div>

            {!!product.variants?.filter(
              (variant) => variant.isActive !== false
            ).length && (
                <div className="space-y-2">
                  <label
                    htmlFor="product-variant"
                    className="text-sm font-medium text-gray-700 dark:text-gray-300"
                  >
                    {t("Choose an option")}
                  </label>
                  <select
                    id="product-variant"
                    value={selectedVariantId}
                    onChange={(event) => {
                      setSelectedVariantId(event.target.value);
                      setQuantity(1);
                      setSelectedImage(0);
                    }}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 focus:border-purple-500 focus:outline-none dark:border-gray-700 dark:bg-[#2A2A2A] dark:text-white"
                  >
                    {product.variants
                      ?.filter((variant) => variant.isActive !== false)
                      .map((variant) => (
                        <option key={variant._id} value={variant._id}>
                          {variant.label ||
                            variant.attributes
                              ?.map(
                                (attribute) =>
                                  `${attribute.name}: ${attribute.value}`
                              )
                              .join(" / ") ||
                            variant.sku ||
                            "Variant"}
                          {variant.stock === 0 ? " (Out of stock)" : ""}
                        </option>
                      ))}
                  </select>
                </div>
              )}

            <div className="flex items-center gap-2">
              {availableStock > 0 ? (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-green-700 dark:text-green-500 font-medium">
                    {t("In Stock")} ({availableStock} {t("items available")})
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-red-500 font-medium">
                    {t("Out of Stock")}
                  </span>
                </>
              )}
            </div>

            {availableStock > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-gray-700 dark:text-gray-400 font-medium">
                  {t("Quantity")}:
                </span>
                <div className="flex items-center gap-3 bg-white dark:bg-[#2A2A2A] rounded-lg border border-gray-300 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-l-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4 text-gray-700 dark:text-white" />
                  </button>
                  <span className="w-12 text-center text-gray-900 dark:text-white font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= availableStock}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-r-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4 text-gray-700 dark:text-white" />
                  </button>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-500">
                  {t("Max")} {availableStock} {t("items available")}
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                type="button"
                onClick={() => void handleAddToCart()}
                disabled={availableStock <= 0 || isAddingProduct(product._id)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAddingProduct(product._id) ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    {t("Add to Cart")}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleBuyNow()}
                disabled={availableStock <= 0}
                className="flex-1 px-6 py-3 bg-white hover:bg-gray-100 text-gray-900 font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("Buy Now")}
              </button>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => void handleAddToWishlist()}
                disabled={isAddingToWishlist || wishlistLoading}
                className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 dark:bg-[#2A2A2A] dark:hover:bg-[#333] dark:text-gray-400 dark:hover:text-white rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isAddingToWishlist ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Heart
                    className={`w-4 h-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""
                      }`}
                  />
                )}
                {isWishlisted ? t("Wishlisted") : t("Add to Wishlist")}
              </button>

              <button
                type="button"
                onClick={() => void handleShare()}
                disabled={isSharing}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-900 dark:bg-[#2A2A2A] dark:hover:bg-[#333] dark:text-gray-400 dark:hover:text-white rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSharing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                {t("Share")}
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleProductComparison}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 transition hover:border-purple-500 hover:text-gray-900 dark:border-gray-700 dark:text-gray-300 dark:hover:text-white"
              >
                <Scale className="h-4 w-4" />
                {comparedProductIds.includes(product._id)
                  ? t("Remove from compare")
                  : t("Add to compare")}
              </button>
              <Link
                href="/compare"
                className="text-sm text-purple-700 hover:text-purple-800 dark:text-purple-300 dark:hover:text-purple-200"
              >
                {t("Compare")} ({comparedProductIds.length})
              </Link>
            </div>

            <div className="pt-6 border-t border-gray-200 dark:border-gray-800">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Truck className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{t("Delivery")}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-500">
                      {t("Fee calculated at checkout")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Shield className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{t("Warranty")}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-500">
                      {product.warrantyMonths
                        ? `${product.warrantyMonths} month${product.warrantyMonths === 1 ? "" : "s"
                        }`
                        : t("Not specified")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <RefreshCw className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{t("Returns")}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-500">
                      {t("See our return policy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <Check className="w-5 h-5 flex-shrink-0 text-green-500" />
                  <div>
                    <p className="text-sm font-medium">
                      {t("Secure Checkout")}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-500">
                      100% secure payment
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mb-16">
          <div className="flex gap-6 border-b border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
            {["description", "specifications", "reviews"].map((tab) => (
              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-lg font-medium capitalize transition-colors whitespace-nowrap ${activeTab === tab
                    ? "text-purple-700 border-b-2 border-purple-700 dark:text-purple-400 dark:border-purple-400"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  }`}
              >
                {t(tab)}{" "}
                {tab === "reviews" &&
                  `(${reviews.length || product.reviews || 0})`}
              </button>
            ))}
          </div>

          <div className="prose max-w-none dark:prose-invert">
            {activeTab === "description" && (
              <div className="space-y-4">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {product.description ||
                    "No description available for this product."}
                </p>
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-4">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 text-sm rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "specifications" && (
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
                  <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                    Platform:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {product.platform?.length
                      ? product.platform.join(", ")
                      : "All Platforms"}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
                  <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                    Category:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {categoryName}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
                  <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                    Stock Status:
                  </span>
                  <span
                    className={
                      product.inStock ? "text-green-500" : "text-red-500"
                    }
                  >
                    {availableStock > 0
                      ? `${availableStock} units available`
                      : "Out of Stock"}
                  </span>
                </div>
                {product.warrantyMonths ? (
                  <div className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
                    <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                      Warranty:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.warrantyMonths} months
                    </span>
                  </div>
                ) : null}
                {Object.entries(product.specifications || {}).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800"
                    >
                      <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                        {key}:
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {typeof value === "string" || typeof value === "number"
                          ? value
                          : JSON.stringify(value)}
                      </span>
                    </div>
                  )
                )}
                {brandName && (
                  <div className="flex flex-col sm:flex-row gap-4 py-3 border-b border-gray-200 dark:border-gray-800">
                    <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                      Brand:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {brandName}
                    </span>
                  </div>
                )}
                {product.sku && (
                  <div className="flex flex-col sm:flex-row gap-4 py-3">
                    <span className="sm:w-32 text-gray-600 dark:text-gray-400 font-medium">
                      SKU:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.sku}
                    </span>
                  </div>
                )}
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-6">
                {isLoadingReviews ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                  </div>
                ) : !reviews || reviews.length === 0 ? (
                  <div className="text-center py-12 bg-white border border-gray-200 dark:bg-[#2A2A2A] dark:border-gray-700 rounded-xl">
                    <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      No reviews yet.
                    </p>
                    <Link
                      href={`/product/${productId}/review`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                    >
                      Be the first to review
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between flex-wrap gap-4 p-4 bg-white border border-gray-200 dark:bg-[#2A2A2A] dark:border-gray-700 rounded-xl">
                      <div>
                        <div className="text-3xl font-bold text-gray-900 dark:text-white">
                          {averageRating.toFixed(1)}
                        </div>
                        {renderStars(averageRating)}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Based on {reviews.length} reviews
                        </p>
                      </div>
                      <Link
                        href={`/product/${productId}/review`}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
                      >
                        Write a Review
                      </Link>
                    </div>

                    <div className="space-y-4">
                      {reviews.map((review, index) => {
                        const validReviewImgs = Array.isArray(review.images)
                          ? review.images
                            .map((img) => convertToImageSrc(img, API_URL))
                            .filter((src): src is string => Boolean(src))
                          : [];

                        return (
                          <div
                            key={
                              review._id
                                ? review._id
                                : `review-${index}-${review.createdAt}`
                            }
                            className="p-4 bg-white border border-gray-200 dark:bg-[#2A2A2A] dark:border-gray-700 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
                                  <span className="text-white font-bold">
                                    {review.user?.name
                                      ?.charAt(0)
                                      ?.toUpperCase() || "U"}
                                  </span>
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-gray-900 dark:text-white font-medium">
                                      {review.user?.name || "Anonymous User"}
                                    </p>
                                    {review.isVerifiedPurchase && (
                                      <span className="text-xs bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 px-2 py-0.5 rounded-full">
                                        Verified Purchase
                                      </span>
                                    )}
                                  </div>
                                  {renderStars(review.rating)}
                                </div>
                              </div>
                              <span className="text-sm text-gray-600 dark:text-gray-500">
                                {formatDate(review.createdAt)}
                              </span>
                            </div>

                            {review.title && (
                              <h4 className="text-gray-900 dark:text-white font-semibold mt-2">
                                {review.title}
                              </h4>
                            )}

                            <p className="text-gray-700 dark:text-gray-300 mt-2">
                              {review.comment}
                            </p>

                            {validReviewImgs.length > 0 && (
                              <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                                {validReviewImgs.map((imgSrc, idx) => (
                                  <img
                                    key={`review-img-${review._id}-${idx}`}
                                    src={imgSrc}
                                    alt={`Review image ${idx + 1}`}
                                    loading="lazy"
                                    decoding="async"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                    className="w-20 h-20 rounded-lg object-cover cursor-pointer hover:opacity-80 transition border border-gray-300 dark:border-gray-600"
                                    onClick={() =>
                                      window.open(imgSrc, "_blank")
                                    }
                                  />
                                ))}
                              </div>
                            )}

                            <div className="flex items-center gap-2 mt-3">
                              <button
                                type="button"
                                disabled={helpfulLoadingId === review._id}
                                onClick={() =>
                                  void handleMarkHelpful(review._id)
                                }
                                className="text-xs text-gray-600 hover:text-purple-500 dark:text-gray-400 dark:hover:text-purple-400 transition disabled:opacity-50"
                              >
                                Helpful ({review.helpful?.count || 0})
                              </button>
                            </div>

                            {review.status === "pending" && (
                              <div className="mt-2 text-xs text-yellow-500">
                                Review pending moderation
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                You May Also Like
              </h2>
              <Link
                href={`/category/${categorySlug || categoryName.toLowerCase()}`}
                className="text-purple-700 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 transition-colors flex items-center gap-1"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((related) => {
                const relOriginal = Number(related.price ?? 0);
                const relHasDiscount =
                  typeof related.discountPrice === "number" &&
                  related.discountPrice > 0 &&
                  related.discountPrice < relOriginal;
                const relFinal = relHasDiscount
                  ? related.discountPrice!
                  : relOriginal;
                const relDiscount = relHasDiscount
                  ? Math.round(((relOriginal - relFinal) / relOriginal) * 100)
                  : 0;
                const relImg =
                  getProductGallery(related, API_URL)[0] || FALLBACK_IMAGE;

                return (
                  <Link
                    key={related._id}
                    href={`/product/${related._id}`}
                    className="group bg-white dark:bg-[#2A2A2A] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:border-purple-500/50 transition-colors duration-200"
                  >
                    <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-[#1f1f1f]">
                      <img
                        src={relImg}
                        alt={related.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (e.currentTarget.src !== FALLBACK_IMAGE) {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {relDiscount > 0 && (
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-red-500 text-white text-xs font-bold rounded">
                          -{relDiscount}%
                        </div>
                      )}
                      <RecentlyViewedProducts
                        currentProductId={product._id}
                        categorySlug={getTrackingCategorySlug(
                          product.category
                        )}
                      />
                    </div>
                    <div className="p-3 md:p-4">
                      <h3 className="text-gray-900 dark:text-white font-medium text-sm md:text-base line-clamp-1">
                        {related.name}
                      </h3>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-purple-700 dark:text-purple-400 font-semibold text-sm md:text-base">
                          ${relFinal.toFixed(2)}
                        </span>
                        {relDiscount > 0 && (
                          <span className="text-gray-600 dark:text-gray-500 text-xs line-through">
                            ${relOriginal.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;