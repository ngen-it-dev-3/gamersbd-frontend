"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Loader2,
  Tag,
  DollarSign,
  Package,
  Sparkles,
  Baby,
  SlidersHorizontal,
  Check,
  ArrowUpDown,
  Heart,
  ShoppingBag,
  Sun,
  Moon,
} from "lucide-react";
import Link from "next/link";
import { toast, Toaster } from "react-hot-toast";
import axios from "axios";
import AddToCartButton from "../ui/AddToCartButton";
import { useCart } from "../../app/contexts/CartContext";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { useWishlist } from "../../app/contexts/WishlistContext";
import { NO_IMAGE_FALLBACK } from "@/services/imageFallback";
import { useTheme } from "../admin/context/ThemeContext";
import { hasActivePriceDiscount } from "@/services/productOffers";
import { categoryOffers } from "@/config/categoryOffers";
import {
  getCategoryLandingTheme,
  getStorefrontTheme,
} from "@/config/storefrontThemes";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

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
  id: string;
  createdAt?: string;
  name: string;
  category: string | { _id: string; name: string; slug?: string } | null;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating?: number;
  reviews?: number;
  mainImage?: string;
  image?: string;
  images?: unknown[];
  badge?: string;
  offerBadge?: string;
  inStock: boolean;
  stock?: number;
  availability?: string;
  slug?: string;
  platform?: string[];
  description?: string;
  ageRange?: { min: number; max: number };
}

/* ---------------------------------------------------------------- */
/* Constants                                                         */
/* ---------------------------------------------------------------- */

const BATCH_SIZE = 10;
const MAX_PRICE_LIMIT = 100000;

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  if (cleanBase64.startsWith("PHN2Zy") || cleanBase64.startsWith("PD94bWw"))
    return "image/svg+xml";
  return "image/png";
};

const convertToImageSrc = (input: unknown, apiUrl: string): string | null => {
  if (!input) return null;
  if (typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;
    const candidate =
      obj.dataUrl ??
      obj.base64 ??
      obj.url ??
      obj.secure_url ??
      obj.src ??
      obj.path ??
      obj.image;
    return convertToImageSrc(candidate, apiUrl);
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
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://"))
    return trimmed;

  const compactBase64 = trimmed.replace(/\s+/g, "");
  if (compactBase64.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compactBase64)) {
    const mime = detectBase64Mime(compactBase64);
    return `data:${mime};base64,${compactBase64}`;
  }

  const cleanBase = apiUrl.replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${cleanBase}/${cleanPath}`;
};

const resolveProductImage = (product: Product, apiUrl: string): string => {
  const sources = [product.mainImage, product.images, product.image];
  for (const source of sources) {
    const resolved = convertToImageSrc(source, apiUrl);
    if (resolved) return resolved;
  }
  return NO_IMAGE_FALLBACK;
};

const normalizeCategoryKey = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getProductCategoryKeys = (category: Product["category"]): string[] => {
  if (typeof category === "string") return [category];
  if (!category) return [];
  return [category.name, category.slug].filter(
    (key): key is string => typeof key === "string"
  );
};

const collectCategoryNames = (
  categories: Category[],
  targetName: string
): Set<string> => {
  const matched = new Set<string>();
  const targetKey = normalizeCategoryKey(targetName);
  const collectDescendants = (cat: Category) => {
    matched.add(normalizeCategoryKey(cat.name));
    if (cat.slug) matched.add(normalizeCategoryKey(cat.slug));
    cat.subcategories?.forEach(collectDescendants);
  };
  const search = (list: Category[]) => {
    for (const cat of list) {
      if (
        normalizeCategoryKey(cat.name) === targetKey ||
        normalizeCategoryKey(cat.slug) === targetKey
      ) {
        collectDescendants(cat);
      } else if (Array.isArray(cat.subcategories)) {
        search(cat.subcategories);
      }
    }
  };
  search(categories);
  if (matched.size === 0) matched.add(targetKey);
  return matched;
};

const formatPrice = (n: number) => `BDT ${n.toFixed(2)}`;

const isDarkColor = (hexColor: string): boolean => {
  const hex = hexColor.replace("#", "");
  if (!/^[\da-f]{6}$/i.test(hex)) return false;
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  return (red * 299 + green * 587 + blue * 114) / 1000 < 145;
};

/* ---------------------------------------------------------------- */
/* Theme-aware class helper                                          */
/* ---------------------------------------------------------------- */

function useThemeClasses() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  return { isDark, theme };
}

/* ---------------------------------------------------------------- */
/* Sidebar primitives                                                */
/* ---------------------------------------------------------------- */

const Accordion: React.FC<{
  title: string;
  icon: React.ReactNode;
  count?: number;
  isOpen: boolean;
  onToggle: () => void;
  isDark: boolean;
  children: React.ReactNode;
}> = ({ title, icon, count, isOpen, onToggle, isDark, children }) => (
  <div
    className={`border-b last:border-0 ${isDark ? "border-slate-800" : "border-slate-200"
      }`}
  >
    <button
      type="button"
      onClick={onToggle}
      className={`group flex w-full items-center justify-between gap-2 py-3.5 text-left transition-colors ${isDark
          ? "hover:text-purple-300"
          : "hover:text-purple-600"
        }`}
      aria-expanded={isOpen}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          className={`flex h-7 w-7 flex-none items-center justify-center rounded-lg ${isDark
              ? "bg-purple-500/10 text-purple-400"
              : "bg-purple-100 text-purple-600"
            }`}
        >
          {icon}
        </span>
        <span
          className={`truncate text-sm font-semibold uppercase tracking-wider ${isDark ? "text-slate-200" : "text-slate-700"
            }`}
        >
          {title}
        </span>
        {count !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${isDark
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-200 text-slate-700"
              }`}
          >
            {count}
          </span>
        )}
      </span>
      <ChevronDown
        className={`h-4 w-4 flex-none transition-transform duration-200 ${isDark
            ? "text-slate-400 group-hover:text-purple-400"
            : "text-slate-500 group-hover:text-purple-600"
          } ${isOpen ? "rotate-180" : ""}`}
      />
    </button>
    <div
      className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
    >
      <div className="overflow-hidden">
        <div className="pb-4 pt-1">{children}</div>
      </div>
    </div>
  </div>
);

const PriceRangeSlider: React.FC<{
  minPrice: number;
  maxPrice: number;
  isDark: boolean;
  onPriceChange: (min: number, max: number) => void;
}> = ({ minPrice, maxPrice, isDark, onPriceChange }) => {
  const handleMin = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Math.min(Number(e.target.value), maxPrice - 1);
    onPriceChange(Math.max(0, v), maxPrice);
  };
  const handleMax = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Math.max(Number(e.target.value), minPrice + 1);
    onPriceChange(minPrice, Math.min(MAX_PRICE_LIMIT, v));
  };
  const leftPct = (minPrice / MAX_PRICE_LIMIT) * 100;
  const rightPct = 100 - (maxPrice / MAX_PRICE_LIMIT) * 100;

  return (
    <div className="mt-3 space-y-4">
      <div className="relative flex h-5 items-center">
        <div
          className={`relative h-1.5 w-full rounded-full ${isDark ? "bg-slate-700" : "bg-slate-300"
            }`}
        >
          <div
            className="absolute h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
            style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={MAX_PRICE_LIMIT}
          value={minPrice}
          onChange={handleMin}
          aria-label="Minimum price"
          className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-purple-500 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
        />
        <input
          type="range"
          min={0}
          max={MAX_PRICE_LIMIT}
          value={maxPrice}
          onChange={handleMax}
          aria-label="Maximum price"
          className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-purple-500 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
        />
      </div>
      <div className="flex items-center gap-3">
        <div
          className={`flex-1 rounded-xl border px-3 py-2 ${isDark
              ? "border-slate-700 bg-slate-800/60"
              : "border-slate-300 bg-slate-50"
            }`}
        >
          <span
            className={`text-[10px] uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"
              }`}
          >
            Min
          </span>
          <p
            className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"
              }`}
          >
            ${minPrice}
          </p>
        </div>
        <span className={isDark ? "text-slate-500" : "text-slate-400"}>—</span>
        <div
          className={`flex-1 rounded-xl border px-3 py-2 ${isDark
              ? "border-slate-700 bg-slate-800/60"
              : "border-slate-300 bg-slate-50"
            }`}
        >
          <span
            className={`text-[10px] uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"
              }`}
          >
            Max
          </span>
          <p
            className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"
              }`}
          >
            ${maxPrice}
          </p>
        </div>
      </div>
    </div>
  );
};

const QuickChips: React.FC<{
  chips: { label: string; min: number; max: number }[];
  onSelect: (min: number, max: number) => void;
  accent?: "purple" | "orange";
  isDark: boolean;
}> = ({ chips, onSelect, accent = "purple", isDark }) => (
  <div className="mt-3 flex flex-wrap gap-2">
    {chips.map((c) => (
      <button
        key={c.label}
        type="button"
        onClick={() => onSelect(c.min, c.max)}
        className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${isDark
            ? accent === "purple"
              ? "border-slate-700 bg-slate-800/60 text-slate-300 hover:border-purple-500/50 hover:bg-purple-600/20 hover:text-purple-300"
              : "border-slate-700 bg-slate-800/60 text-slate-300 hover:border-orange-500/50 hover:bg-orange-600/20 hover:text-orange-300"
            : accent === "purple"
              ? "border-slate-300 bg-white text-slate-600 hover:border-purple-500 hover:bg-purple-50 hover:text-purple-700"
              : "border-slate-300 bg-white text-slate-600 hover:border-orange-500 hover:bg-orange-50 hover:text-orange-700"
          }`}
      >
        {c.label}
      </button>
    ))}
  </div>
);

const AgeRangeSlider: React.FC<{
  minAge: number;
  maxAge: number;
  isDark: boolean;
  onAgeChange: (min: number, max: number) => void;
}> = ({ minAge, maxAge, isDark, onAgeChange }) => {
  const handleMin = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Math.min(Number(e.target.value), maxAge - 1);
    onAgeChange(Math.max(0, v), maxAge);
  };
  const handleMax = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Math.max(Number(e.target.value), minAge + 1);
    onAgeChange(minAge, Math.min(100, v));
  };
  return (
    <div className="mt-3 space-y-4">
      <div className="relative flex h-5 items-center">
        <div
          className={`relative h-1.5 w-full rounded-full ${isDark ? "bg-slate-700" : "bg-slate-300"
            }`}
        >
          <div
            className="absolute h-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
            style={{ left: `${minAge}%`, right: `${100 - maxAge}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={minAge}
          onChange={handleMin}
          aria-label="Minimum age"
          className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-orange-500 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
        />
        <input
          type="range"
          min={0}
          max={100}
          value={maxAge}
          onChange={handleMax}
          aria-label="Maximum age"
          className="pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-orange-500 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
        />
      </div>
      <div className="flex items-center gap-3">
        <div
          className={`flex-1 rounded-xl border px-3 py-2 ${isDark
              ? "border-slate-700 bg-slate-800/60"
              : "border-slate-300 bg-slate-50"
            }`}
        >
          <span
            className={`text-[10px] uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"
              }`}
          >
            Min
          </span>
          <p
            className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"
              }`}
          >
            {minAge} yrs
          </p>
        </div>
        <span className={isDark ? "text-slate-500" : "text-slate-400"}>—</span>
        <div
          className={`flex-1 rounded-xl border px-3 py-2 ${isDark
              ? "border-slate-700 bg-slate-800/60"
              : "border-slate-300 bg-slate-50"
            }`}
        >
          <span
            className={`text-[10px] uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"
              }`}
          >
            Max
          </span>
          <p
            className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"
              }`}
          >
            {maxAge} yrs
          </p>
        </div>
      </div>
    </div>
  );
};

const CategoryTree: React.FC<{
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (name: string) => void;
  getProductCountByCategory: (name: string) => number;
  isDark: boolean;
}> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  getProductCountByCategory,
  isDark,
}) => {
    const [expanded, setExpanded] = useState<string[]>([]);

    const toggle = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setExpanded((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      );
    };

    const Row: React.FC<{
      id: string;
      label: string;
      level: number;
      selected: boolean;
      hasChildren?: boolean;
      expanded?: boolean;
      onToggle?: (e: React.MouseEvent) => void;
      count: number;
      onSelect: () => void;
    }> = ({
      id,
      label,
      level,
      selected,
      hasChildren,
      expanded,
      onToggle,
      count,
      onSelect,
    }) => (
        <div
          className={`flex items-center gap-1.5 rounded-lg transition-colors ${selected
              ? isDark
                ? "bg-purple-500/15 ring-1 ring-inset ring-purple-500/30"
                : "bg-purple-100 ring-1 ring-inset ring-purple-300"
              : isDark
                ? "hover:bg-slate-800/60"
                : "hover:bg-slate-100"
            }`}
          style={{ paddingLeft: `${level * 14}px` }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={onToggle}
              className={`flex h-6 w-6 flex-none items-center justify-center rounded-md transition ${isDark
                  ? "text-slate-400 hover:bg-purple-500/15 hover:text-purple-300"
                  : "text-slate-500 hover:bg-purple-100 hover:text-purple-600"
                }`}
              aria-label="Toggle subcategory"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="h-6 w-6 flex-none" />
          )}

          <button
            type="button"
            onClick={onSelect}
            className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left"
          >
            <span
              className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border transition ${selected
                  ? "border-purple-500 bg-purple-500"
                  : isDark
                    ? "border-slate-600 bg-slate-900"
                    : "border-slate-400 bg-white"
                }`}
            >
              {selected && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
            </span>
            <span
              className={`truncate text-sm ${selected
                  ? isDark
                    ? "font-medium text-purple-200"
                    : "font-medium text-purple-700"
                  : isDark
                    ? "text-slate-300 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
            >
              {label}
            </span>
            <span
              className={`ml-auto flex-none rounded-full px-2 py-0.5 text-[11px] ${isDark
                  ? "bg-slate-900/70 text-slate-400"
                  : "bg-slate-100 text-slate-500"
                }`}
            >
              {count}
            </span>
          </button>
        </div>
      );

    const renderItem = (cat: Category, level = 0): React.ReactNode => {
      const hasChildren = !!cat.subcategories?.length;
      const isExpanded = expanded.includes(cat._id);
      const isSelected = selectedCategory === cat.name;

      return (
        <div key={cat._id} className="mb-1">
          <Row
            id={cat._id}
            label={cat.name}
            level={level}
            selected={isSelected}
            hasChildren={hasChildren}
            expanded={isExpanded}
            onToggle={(e) => toggle(cat._id, e)}
            count={getProductCountByCategory(cat.name)}
            onSelect={() => onCategoryChange(cat.name)}
          />
          {hasChildren && isExpanded && (
            <div className="mt-1 space-y-1">
              {cat.subcategories!.map((sub) => renderItem(sub, level + 1))}
            </div>
          )}
        </div>
      );
    };

    return (
      <div className="space-y-1">
        <Row
          id="cat-all"
          label="All Products"
          level={0}
          selected={selectedCategory === "All"}
          count={getProductCountByCategory("All")}
          onSelect={() => onCategoryChange("All")}
        />
        {categories.map((c) => renderItem(c))}
      </div>
    );
  };

/* ---------------------------------------------------------------- */
/* Product Card                                                      */
/* ---------------------------------------------------------------- */

const ProductCard = React.memo(
  ({
    product,
    apiUrl,
    isDark,
  }: {
    product: Product;
    apiUrl: string;
    isDark: boolean;
  }) => {
    const router = useRouter();
    const { addToCart } = useCart();
    const { user } = useUserAuth();
    const {
      wishlist,
      addToWishlist,
      removeFromWishlist,
      checkInWishlist,
      isLoading: wishlistLoading,
    } = useWishlist();
    const [isBuying, setIsBuying] = useState(false);
    const [isUpdatingWishlist, setIsUpdatingWishlist] = useState(false);
    const [imgSrc, setImgSrc] = useState(() =>
      resolveProductImage(product, apiUrl)
    );
    const wishlisted = checkInWishlist(product._id);

    useEffect(() => {
      setImgSrc(resolveProductImage(product, apiUrl));
    }, [product, apiUrl]);

    const basePrice = Number(product.price ?? 0);
    const hasValidDiscount =
      typeof product.discountPrice === "number" &&
      product.discountPrice > 0 &&
      product.discountPrice < basePrice;
    const finalPrice = hasValidDiscount ? product.discountPrice! : basePrice;
    const discount = hasValidDiscount
      ? Math.round(((basePrice - finalPrice) / basePrice) * 100)
      : product.discountPercentage && product.discountPercentage > 0
        ? Math.round(product.discountPercentage)
        : 0;

    const categoryName = useMemo(() => {
      if (!product.category) return "General";
      return typeof product.category === "object"
        ? product.category.name || "General"
        : product.category;
    }, [product.category]);

    const cartProduct = useMemo(
      () => ({
        _id: product._id,
        id: product._id,
        name: product.name || "Product",
        price: finalPrice,
        discountPrice: finalPrice,
        inStock: product.inStock,
        image: imgSrc,
        images: [imgSrc],
        slug: product.slug,
        platform: product.platform?.[0] || "PC",
      }),
      [product, finalPrice, imgSrc]
    );

    const handleBuyNow = async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!product.inStock || isBuying) return;
      setIsBuying(true);
      try {
        const success = await addToCart(cartProduct, 1);
        if (success) router.push("/checkout");
      } catch (err) {
        console.error(err);
        toast.error("Failed to proceed to checkout");
      } finally {
        setIsBuying(false);
      }
    };

    const handleWishlistToggle = async (
      e: React.MouseEvent<HTMLButtonElement>,
    ) => {
      e.preventDefault();
      e.stopPropagation();

      if (!user) {
        toast.error("Please login to add to wishlist");
        return;
      }

      if (isUpdatingWishlist || wishlistLoading) return;

      setIsUpdatingWishlist(true);
      try {
        if (wishlisted) {
          const item = wishlist?.items.find(
            (entry) => entry.product._id === product._id,
          );
          if (item) await removeFromWishlist(item._id);
        } else {
          await addToWishlist(product._id);
        }
      } catch (error) {
        console.error("Failed to update wishlist:", error);
        toast.error("Failed to update wishlist");
      } finally {
        setIsUpdatingWishlist(false);
      }
    };

    return (
      <div
        className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${isDark
            ? "border-slate-800 bg-slate-900/60 hover:border-purple-500/40 hover:shadow-purple-900/20"
            : "border-slate-200 bg-white hover:border-purple-300 hover:shadow-purple-200/40"
          }`}
      >
        {/* Image */}
        <Link href={`/product/${product._id}`} className="relative block">
          <div
            className={`relative aspect-square overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-100"
              }`}
          >
            <img
              src={imgSrc}
              alt={product.name || "Product"}
              onError={() => setImgSrc(NO_IMAGE_FALLBACK)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 will-change-transform"
            />

            {/* Top badges */}
            <div className="absolute inset-x-3 top-3 flex items-start justify-between">
              <div className="flex flex-col items-start gap-1.5">
                {discount > 0 && (
                  <span className="rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg shadow-rose-500/30">
                    -{discount}%
                  </span>
                )}
                {product.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur ${isDark
                        ? "bg-slate-900/80 text-purple-300"
                        : "bg-white/90 text-purple-600"
                      }`}
                  >
                    {product.badge}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleWishlistToggle}
                disabled={isUpdatingWishlist || wishlistLoading}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition disabled:cursor-wait disabled:opacity-70 ${wishlisted
                    ? "bg-rose-500 text-white"
                    : isDark
                      ? "bg-slate-900/70 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
                      : "bg-white/90 text-slate-600 hover:bg-rose-100 hover:text-rose-500"
                  }`}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                />
              </button>
            </div>

            {!product.inStock && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75">
                <span className="rounded-full bg-rose-500/90 px-3 py-1 text-xs font-semibold text-white">
                  Out of stock
                </span>
              </div>
            )}
          </div>
        </Link>

        {/* Info */}
        <div className="flex flex-1 flex-col p-4">
          <p
            className={`mb-1 truncate text-[11px] font-medium uppercase tracking-wider ${isDark ? "text-purple-300/90" : "text-purple-600"
              }`}
          >
            {categoryName}
          </p>

          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/product/${product._id}`}
              className={`line-clamp-2 flex-1 text-sm font-semibold leading-snug transition-colors ${isDark
                  ? "text-white hover:text-purple-200"
                  : "text-slate-900 hover:text-purple-700"
                }`}
            >
              {product.name || "Unnamed Product"}
            </Link>
            {product.inStock && (
              <AddToCartButton
                product={cartProduct}
                quantity={1}
                variant="ghost"
                size="sm"
                showIcon
                className={`!w-auto shrink-0 !rounded-full ${isDark ? "hover:bg-slate-700/60" : "hover:bg-slate-200"
                  }`}
              />
            )}
          </div>

          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-lg font-extrabold ${isDark ? "text-white" : "text-slate-900"
                }`}
            >
              {formatPrice(finalPrice)}
            </span>
            {hasValidDiscount && (
              <span
                className={`text-xs line-through ${isDark ? "text-slate-400" : "text-slate-500"
                  }`}
              >
                {formatPrice(basePrice)}
              </span>
            )}
          </div>

          {typeof product.rating === "number" && product.rating > 0 && (
            <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-500">
              <span>★</span>
              <span
                className={`font-medium ${isDark ? "text-slate-300" : "text-slate-700"
                  }`}
              >
                {product.rating.toFixed(1)}
              </span>
              {product.reviews !== undefined && (
                <span className={isDark ? "text-slate-500" : "text-slate-400"}>
                  ({product.reviews})
                </span>
              )}
            </div>
          )}

          {/* Buy Now */}
          <div className="mt-4">
            {product.inStock ? (
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isBuying}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-900/30 transition hover:from-purple-500 hover:to-pink-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isBuying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Buy Now
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled
                className={`w-full rounded-xl border py-2.5 text-sm font-medium ${isDark
                    ? "border-slate-800 bg-slate-900 text-slate-500"
                    : "border-slate-200 bg-slate-100 text-slate-400"
                  }`}
              >
                Out of stock
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);
ProductCard.displayName = "ProductCard";

const SkeletonCard = ({ isDark }: { isDark: boolean }) => (
  <div
    className={`animate-pulse overflow-hidden rounded-2xl border ${isDark
        ? "border-slate-800 bg-slate-900/60"
        : "border-slate-200 bg-white"
      }`}
  >
    <div className={`aspect-square ${isDark ? "bg-slate-800" : "bg-slate-200"}`} />
    <div className="space-y-3 p-4">
      <div
        className={`h-3 w-20 rounded ${isDark ? "bg-slate-800" : "bg-slate-200"}`}
      />
      <div
        className={`h-4 w-full rounded ${isDark ? "bg-slate-800" : "bg-slate-200"}`}
      />
      <div
        className={`h-6 w-24 rounded ${isDark ? "bg-slate-800" : "bg-slate-200"}`}
      />
      <div
        className={`h-10 w-full rounded-xl ${isDark ? "bg-slate-800" : "bg-slate-200"
          }`}
      />
    </div>
  </div>
);

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

interface AllProductsProps {
  initialCategorySlug?: string;
  initialOffersOnly?: boolean;
  initialThemeColor?: string;
}

const AllProducts: React.FC<AllProductsProps> = ({
  initialCategorySlug = "",
  initialOffersOnly = false,
  initialThemeColor,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const routeTheme = getStorefrontTheme(pathname);
  const storefrontTheme =
    routeTheme.route === "/"
      ? routeTheme
      : getCategoryLandingTheme(routeTheme.route, initialThemeColor);
  const hasCategoryTheme = routeTheme.route !== "/";
  const { theme: userTheme, toggleTheme } = useTheme();
  const isDark = userTheme === "dark";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedCategory, setSelectedCategory] = useState(
    initialCategorySlug || "All"
  );
  const [offersOnly, setOffersOnly] = useState(initialOffersOnly);
  const [priceRange, setPriceRange] = useState({ min: 0, max: MAX_PRICE_LIMIT });
  const [ageRange, setAgeRange] = useState({ min: 0, max: 100 });
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState("categories");

  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const selectedCategoryLabel =
    categoryOffers.find(
      (category) =>
        category.slug === normalizeCategoryKey(selectedCategory)
    )?.label || selectedCategory;
  const categoryPageSurface = isDark
    ? isDarkColor(storefrontTheme.pageSurface)
      ? storefrontTheme.pageSurface
      : "#111827"
    : isDarkColor(storefrontTheme.pageSurface)
      ? "#f8fafc"
      : storefrontTheme.pageSurface;
  const storefrontStyle = hasCategoryTheme
    ? {
        backgroundColor: categoryPageSurface,
        color: isDark ? "#f8fafc" : "#111827",
        ["--color-purple-50" as string]: storefrontTheme.accentSoft,
        ["--color-purple-100" as string]: storefrontTheme.accentSoft,
        ["--color-purple-200" as string]: storefrontTheme.accent,
        ["--color-purple-300" as string]: storefrontTheme.accent,
        ["--color-purple-400" as string]: storefrontTheme.accent,
        ["--color-purple-500" as string]: storefrontTheme.accent,
        ["--color-purple-600" as string]: storefrontTheme.accentStrong,
        ["--color-purple-700" as string]: storefrontTheme.accentStrong,
        ["--color-purple-800" as string]: storefrontTheme.accentStrong,
        ["--color-purple-900" as string]: storefrontTheme.accentStrong,
        ["--color-pink-500" as string]: storefrontTheme.accent,
        ["--color-pink-600" as string]: storefrontTheme.accentStrong,
      }
    : undefined;

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  /* ------------------------- fetch ------------------------- */
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.allSettled([
          axios.get(`${apiUrl}/api/categories/tree`, {
            signal: controller.signal,
          }),
          axios.get(`${apiUrl}/api/products`, { signal: controller.signal }),
        ]);
        if (!active) return;

        if (catRes.status === "fulfilled" && catRes.value.data?.success) {
          setCategories(catRes.value.data.data || []);
        }
        if (prodRes.status === "fulfilled" && prodRes.value.data?.success) {
          const list = Array.isArray(prodRes.value.data.data)
            ? prodRes.value.data.data
            : [];
          const normalized: Product[] = list.map((p: any) => ({
            ...p,
            id: p._id || p.id,
            price: Number(p.price ?? 0),
            discountPrice:
              p.discountPrice == null ? undefined : Number(p.discountPrice),
            inStock:
              typeof p.inStock === "boolean" ? p.inStock : (p.stock ?? 0) > 0,
            category: p.category ?? null,
            ageRange: p.ageRange ?? { min: 0, max: 100 },
          }));
          setProducts(normalized);
        } else {
          toast.error("Failed to load products");
        }
      } catch (err: any) {
        if (
          err?.name !== "CanceledError" &&
          err?.name !== "AbortError" &&
          active
        ) {
          console.error("Failed to load shop data:", err);
          toast.error("Failed to load products");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
      controller.abort();
    };
  }, [apiUrl]);

  useEffect(() => {
    setOffersOnly(initialOffersOnly);
  }, [initialOffersOnly]);

  useEffect(() => {
    if (!initialCategorySlug) {
      setSelectedCategory("All");
      return;
    }

    const targetKey = normalizeCategoryKey(initialCategorySlug);
    const findCategory = (items: Category[]): Category | undefined => {
      for (const category of items) {
        if (
          normalizeCategoryKey(category.slug) === targetKey ||
          normalizeCategoryKey(category.name) === targetKey
        ) {
          return category;
        }
        const childMatch = findCategory(category.subcategories || []);
        if (childMatch) return childMatch;
      }
      return undefined;
    };

    const match = findCategory(categories);
    setSelectedCategory(match?.name || initialCategorySlug);
  }, [categories, initialCategorySlug]);

  /* ------------------ debounce search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  /* ------------------ helpers ------------------ */
  const getEffectivePrice = useCallback((product: Product): number => {
    const base = Number(product.price ?? 0);
    if (
      typeof product.discountPrice === "number" &&
      product.discountPrice > 0 &&
      product.discountPrice < base
    )
      return product.discountPrice;
    return base;
  }, []);

  const filteredProducts = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const allowedCategories =
      selectedCategory !== "All"
        ? collectCategoryNames(categories, selectedCategory)
        : null;

    const filtered = products.filter((product) => {
      if (
        offersOnly &&
        !hasActivePriceDiscount(product.price, product.discountPrice)
      ) {
        return false;
      }

      if (allowedCategories) {
        const isInCategory = getProductCategoryKeys(product.category).some(
          (key) => allowedCategories.has(normalizeCategoryKey(key))
        );
        if (!isInCategory)
          return false;
      }
      const activePrice = getEffectivePrice(product);
      if (activePrice < priceRange.min || activePrice > priceRange.max)
        return false;
      const pMinAge = product.ageRange?.min ?? 0;
      const pMaxAge = product.ageRange?.max ?? 100;
      if (pMinAge > ageRange.max || pMaxAge < ageRange.min) return false;
      if (showInStockOnly && !product.inStock) return false;
      if (query && !product.name?.toLowerCase().includes(query)) return false;
      return true;
    });

    switch (sortBy) {
      case "price-low":
        return [...filtered].sort(
          (a, b) => getEffectivePrice(a) - getEffectivePrice(b)
        );
      case "price-high":
        return [...filtered].sort(
          (a, b) => getEffectivePrice(b) - getEffectivePrice(a)
        );
      case "rating":
        return [...filtered].sort(
          (a, b) => (b.rating ?? 0) - (a.rating ?? 0)
        );
      case "newest":
        return [...filtered].sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );
      default:
        return filtered;
    }
  }, [
    products,
    categories,
    selectedCategory,
    offersOnly,
    priceRange,
    ageRange,
    showInStockOnly,
    debouncedSearch,
    sortBy,
    getEffectivePrice,
  ]);

  /* ------------------ infinite scroll ------------------ */
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    setIsLoadingMore(false);
  }, [
    selectedCategory,
    offersOnly,
    priceRange,
    ageRange,
    showInStockOnly,
    debouncedSearch,
    sortBy,
  ]);

  const hasMore = visibleCount < filteredProducts.length;

  const loadNextBatch = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) =>
        Math.min(prev + BATCH_SIZE, filteredProducts.length)
      );
      setIsLoadingMore(false);
    }, 180);
  }, [hasMore, isLoadingMore, filteredProducts.length]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadNextBatch();
      },
      { rootMargin: "300px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loading, loadNextBatch]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const getProductCountByCategory = useCallback(
    (name: string): number => {
      const countableProducts = offersOnly
        ? products.filter((product) =>
            hasActivePriceDiscount(product.price, product.discountPrice)
          )
        : products;
      if (name === "All") return countableProducts.length;
      const allowed = collectCategoryNames(categories, name);
      return countableProducts.filter((product) => {
        return getProductCategoryKeys(product.category).some((key) =>
          allowed.has(normalizeCategoryKey(key))
        );
      }).length;
    },
    [products, categories, offersOnly]
  );

  const clearFilters = () => {
    setSelectedCategory("All");
    setOffersOnly(false);
    setPriceRange({ min: 0, max: MAX_PRICE_LIMIT });
    setAgeRange({ min: 0, max: 100 });
    setShowInStockOnly(false);
    setSearchQuery("");
    setSortBy("featured");
    setVisibleCount(BATCH_SIZE);
    router.replace("/shop", { scroll: false });
  };

  /* ------------------ render ------------------ */
  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${hasCategoryTheme ? "" : isDark
          ? "bg-gradient-to-br from-slate-950 via-slate-900 to-black"
          : "bg-gradient-to-br from-slate-50 via-white to-slate-100"
        }`}
      style={storefrontStyle}
    >
      <Toaster position="bottom-right" />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page heading */}
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <div
              className={`mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider ${isDark ? "text-purple-400" : "text-purple-600"
                }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Storefront
            </div>
            <h1
              className={`text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? "text-white" : "text-slate-900"
                }`}
            >
              {offersOnly
                ? `${selectedCategory !== "All" ? `${selectedCategoryLabel} ` : ""}Offers`
                : hasCategoryTheme && selectedCategory !== "All"
                  ? `Browse ${selectedCategoryLabel} Products`
                  : "Discover products"}
            </h1>
            <p
              className={`mt-1 text-sm ${isDark ? "text-slate-400" : "text-slate-600"
                }`}
            >
              {offersOnly
                ? selectedCategory === "All"
                  ? "Browse all products with an active price discount."
                  : `Browse discounted products in ${selectedCategoryLabel}.`
                : hasCategoryTheme && selectedCategory !== "All"
                  ? `Browse all products in the ${selectedCategoryLabel} collection.`
                : "Browse, filter, and shop our curated collection."}
            </p>
          </div>
        </header>

        {/* Mobile filter toggle */}
        <div className="mb-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((v) => !v)}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 transition ${isDark
                ? "border-slate-700 bg-slate-900/70 text-white hover:border-purple-500/40"
                : "border-slate-300 bg-white text-slate-900 hover:border-purple-400"
              }`}
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <SlidersHorizontal className="h-4 w-4" />
              Filters &amp; sorting
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${mobileFilterOpen ? "rotate-180" : ""
                }`}
            />
          </button>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar */}
          <aside
            className={`lg:w-80 lg:shrink-0 ${mobileFilterOpen ? "block" : "hidden lg:block"
              }`}
          >
            <div
              className={`sticky top-24 overflow-hidden rounded-2xl border shadow-xl backdrop-blur-sm ${isDark
                  ? "border-slate-800 bg-slate-900/60"
                  : "border-slate-200 bg-white/90"
                }`}
            >
              <div
                className={`flex items-center justify-between border-b px-5 py-4 ${isDark
                    ? "border-slate-800 bg-gradient-to-r from-purple-600/10 to-pink-600/10"
                    : "border-slate-200 bg-gradient-to-r from-purple-50 to-pink-50"
                  }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles
                    className={`h-4 w-4 ${isDark ? "text-white" : "text-white"
                      }`}
                  />
                  <h3
                    className={`text-sm font-semibold uppercase tracking-wider ${isDark ? "text-white" : "text-white"
                      }`}
                  >
                    Filters
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs transition ${isDark
                      ? "text-slate-400 hover:bg-slate-800 hover:text-purple-300"
                      : "text-slate-500 hover:bg-slate-100 hover:text-purple-600"
                    }`}
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              </div>

              <div className="space-y-1 px-5 py-4">
                {/* Search */}
                <div className="relative pb-2">
                  <Search
                    className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${isDark ? "text-slate-500" : "text-slate-400"
                      }`}
                  />
                  <input
                    type="text"
                    placeholder="Search products…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm transition focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 ${isDark
                        ? "border-slate-700 bg-slate-950/60 text-white placeholder:text-slate-500"
                        : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                      }`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 ${isDark
                          ? "text-slate-500 hover:text-slate-300"
                          : "text-slate-400 hover:text-slate-600"
                        }`}
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <Accordion
                  title="Categories"
                  icon={<Tag className="h-3.5 w-3.5 text-white" />}
                  isOpen={openAccordion === "categories"}
                  isDark={isDark}
                  onToggle={() =>
                    setOpenAccordion((v) =>
                      v === "categories" ? "" : "categories"
                    )
                  }
                  count={getProductCountByCategory(selectedCategory)}
                >
                  <CategoryTree
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    getProductCountByCategory={getProductCountByCategory}
                    isDark={isDark}
                  />
                </Accordion>

                <Accordion
                  title="Price Range"
                  icon={<DollarSign className="h-3.5 w-3.5 text-white" />}
                  isOpen={openAccordion === "price"}
                  isDark={isDark}
                  onToggle={() =>
                    setOpenAccordion((v) => (v === "price" ? "" : "price"))
                  }
                >
                  <PriceRangeSlider
                    minPrice={priceRange.min}
                    maxPrice={priceRange.max}
                    isDark={isDark}
                    onPriceChange={(min, max) => setPriceRange({ min, max })}
                  />
                  <QuickChips
                    isDark={isDark}
                    chips={[
                      { label: "Under $50", min: 0, max: 50 },
                      { label: "$50–$100", min: 50, max: 100 },
                      { label: "$100–$200", min: 100, max: 200 },
                      { label: "$200–$500", min: 200, max: 500 },
                      { label: "All Prices", min: 0, max: MAX_PRICE_LIMIT },
                    ]}
                    onSelect={(min, max) => setPriceRange({ min, max })}
                  />
                </Accordion>

                <Accordion
                  title="Age Range"
                  icon={<Baby className="h-3.5 w-3.5 text-white" />}
                  isOpen={openAccordion === "age"}
                  isDark={isDark}
                  onToggle={() =>
                    setOpenAccordion((v) => (v === "age" ? "" : "age"))
                  }
                >
                  <AgeRangeSlider
                    minAge={ageRange.min}
                    maxAge={ageRange.max}
                    isDark={isDark}
                    onAgeChange={(min, max) => setAgeRange({ min, max })}
                  />
                  <QuickChips
                    isDark={isDark}
                    accent="orange"
                    chips={[
                      { label: "0–3 yrs", min: 0, max: 3 },
                      { label: "4–7 yrs", min: 4, max: 7 },
                      { label: "8–12 yrs", min: 8, max: 12 },
                      { label: "13–17 yrs", min: 13, max: 17 },
                      { label: "18+ yrs", min: 18, max: 100 },
                    ]}
                    onSelect={(min, max) => setAgeRange({ min, max })}
                  />
                </Accordion>

                <Accordion
                  title="Availability"
                  icon={<Package className="h-3.5 w-3.5 text-white" />}
                  isOpen={openAccordion === "availability"}
                  isDark={isDark}
                  onToggle={() =>
                    setOpenAccordion((v) =>
                      v === "availability" ? "" : "availability"
                    )
                  }
                >
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-lg p-2 transition ${isDark ? "hover:bg-slate-800/60" : "hover:bg-slate-100"
                      }`}
                  >
                    <span
                      className={`relative flex h-5 w-9 flex-none items-center rounded-full transition ${showInStockOnly
                          ? "bg-purple-600"
                          : isDark
                            ? "bg-slate-700"
                            : "bg-slate-300"
                        }`}
                    >
                      <span
                        className={`absolute h-4 w-4 rounded-full bg-white shadow transition-transform ${showInStockOnly ? "translate-x-4" : "translate-x-0.5"
                          }`}
                      />
                    </span>
                    <input
                      type="checkbox"
                      checked={showInStockOnly}
                      onChange={(e) => setShowInStockOnly(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`flex-1 text-sm ${isDark ? "text-slate-300" : "text-slate-700"
                        }`}
                    >
                      In stock only
                    </span>
                    <span
                      className={`text-xs ${isDark ? "text-slate-500" : "text-slate-400"
                        }`}
                    >
                      ({products.filter((p) => p.inStock).length})
                    </span>
                  </label>
                </Accordion>
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p
                className={`text-sm ${isDark ? "text-slate-400" : "text-slate-600"
                  }`}
              >
                Showing{" "}
                <span
                  className={`font-semibold ${isDark ? "text-white" : "text-slate-900"
                    }`}
                >
                  {displayedProducts.length}
                </span>{" "}
                of{" "}
                <span
                  className={`font-semibold ${isDark ? "text-white" : "text-slate-900"
                    }`}
                >
                  {filteredProducts.length}
                </span>{" "}
                products
              </p>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-select"
                  className={`flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                >
                  <ArrowUpDown className="h-3.5 w-3.5" /> Sort
                </label>
                <div className="relative">
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className={`appearance-none rounded-xl border py-2 pl-3 pr-9 text-sm font-medium transition focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 ${isDark
                        ? "border-slate-700 bg-slate-900 text-white"
                        : "border-slate-300 bg-white text-slate-900"
                      }`}
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest</option>
                  </select>
                  <ChevronDown
                    className={`pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 ${isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                  />
                </div>
              </div>
            </div>

            {/* Products */}
            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} isDark={isDark} />
                ))}
              </div>
            ) : displayedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedProducts.map((p) => (
                    <ProductCard
                      key={p._id || p.id}
                      product={p}
                      apiUrl={apiUrl}
                      isDark={isDark}
                    />
                  ))}
                </div>

                <div ref={loadMoreRef} className="mt-10 py-4 text-center">
                  {hasMore ? (
                    <div className="flex flex-col items-center gap-2">
                      {isLoadingMore && (
                        <div
                          className={`inline-flex items-center gap-2 text-sm ${isDark ? "text-purple-300" : "text-purple-600"
                            }`}
                        >
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading more…
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={loadNextBatch}
                        disabled={isLoadingMore}
                        className={`rounded-xl border px-5 py-2.5 text-sm font-medium transition disabled:opacity-50 ${isDark
                            ? "border-slate-700 bg-slate-900 text-slate-200 hover:border-purple-500/40 hover:bg-slate-800"
                            : "border-slate-300 bg-white text-slate-700 hover:border-purple-400 hover:bg-slate-50"
                          }`}
                      >
                        Load more ({filteredProducts.length - visibleCount}{" "}
                        left)
                      </button>
                    </div>
                  ) : (
                    filteredProducts.length > BATCH_SIZE && (
                      <p
                        className={`text-xs ${isDark ? "text-slate-500" : "text-slate-400"
                          }`}
                      >
                        All {filteredProducts.length} products loaded
                      </p>
                    )
                  )}
                </div>
              </>
            ) : (
              <div
                className={`rounded-2xl border px-4 py-16 text-center ${isDark
                    ? "border-slate-800 bg-slate-900/60"
                    : "border-slate-200 bg-white"
                  }`}
              >
                <div
                  className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${isDark ? "bg-slate-800" : "bg-slate-100"
                    }`}
                >
                  <Package
                    className={`h-8 w-8 ${isDark ? "text-slate-500" : "text-slate-400"
                      }`}
                  />
                </div>
                <h3
                  className={`text-lg font-semibold ${isDark ? "text-white" : "text-slate-900"
                    }`}
                >
                  No products found
                </h3>
                <p
                  className={`mt-1 text-sm ${isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                >
                  Try adjusting your filters or search query.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-900/30 transition hover:from-purple-500 hover:to-pink-500"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllProducts;