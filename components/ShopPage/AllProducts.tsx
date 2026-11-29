"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Loader2,
  Filter,
  Tag,
  DollarSign,
  Package,
  Sparkles,
  Baby,
} from "lucide-react";
import Link from "next/link";
import { toast, Toaster } from "react-hot-toast";
import axios from "axios";
import AddToCartButton from "../ui/AddToCartButton";
import { useCart } from "../../app/contexts/CartContext";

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
  category: string | { _id: string; name: string } | null;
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
  ageRange?: {
    min: number;
    max: number;
  };
}

const BATCH_SIZE = 10;
const MAX_PRICE_LIMIT = 100000;

const FALLBACK_BASE64_IMAGE =
  "data:image/svg+xml;base64," +
  btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#18181b"/>
      <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#f97316" font-family="sans-serif" font-size="22" font-weight="700">GAMERS BD</text>
      <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#9ca3af" font-family="sans-serif" font-size="13">No Image</text>
    </svg>`
  );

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

  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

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

  return FALLBACK_BASE64_IMAGE;
};

const collectCategoryNames = (
  categories: Category[],
  targetName: string
): Set<string> => {
  const matched = new Set<string>();

  const collectDescendants = (cat: Category) => {
    matched.add(cat.name.toLowerCase());
    if (Array.isArray(cat.subcategories)) {
      cat.subcategories.forEach(collectDescendants);
    }
  };

  const search = (list: Category[]) => {
    for (const cat of list) {
      if (cat.name.toLowerCase() === targetName.toLowerCase()) {
        collectDescendants(cat);
      } else if (Array.isArray(cat.subcategories)) {
        search(cat.subcategories);
      }
    }
  };

  search(categories);
  if (matched.size === 0) {
    matched.add(targetName.toLowerCase());
  }
  return matched;
};

const ModernAccordion = ({
  title,
  children,
  isOpen,
  onToggle,
  count,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  count?: number;
  icon?: React.ReactNode;
}) => {
  return (
    <div className="border-b border-gray-800/60 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between py-3 text-white hover:text-purple-400 transition-colors group"
      >
        <span className="flex items-center gap-3">
          <span className="text-purple-400">{icon}</span>
          <span className="font-semibold text-sm uppercase tracking-wide">
            {title}
          </span>
          {count !== undefined && (
            <span className="text-xs text-gray-400 bg-gray-800 px-2 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 group-hover:text-purple-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
            }`}
        />
      </button>
      {isOpen && <div className="pb-4 pt-1">{children}</div>}
    </div>
  );
};

const PriceRangeSlider = ({
  minPrice,
  maxPrice,
  onPriceChange,
}: {
  minPrice: number;
  maxPrice: number;
  onPriceChange: (min: number, max: number) => void;
}) => {
  const absoluteMin = 0;
  const absoluteMax = MAX_PRICE_LIMIT;

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), maxPrice - 1);
    onPriceChange(Math.max(absoluteMin, value), maxPrice);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(e.target.value), minPrice + 1);
    onPriceChange(minPrice, Math.min(absoluteMax, value));
  };

  return (
    <div className="space-y-4 mt-3">
      <div className="relative h-5 flex items-center">
        <div className="w-full h-1.5 bg-gray-700 rounded-full relative">
          <div
            className="absolute h-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
            style={{
              left: `${(minPrice / absoluteMax) * 100}%`,
              right: `${100 - (maxPrice / absoluteMax) * 100}%`,
            }}
          />
        </div>
        <input
          type="range"
          min={absoluteMin}
          max={absoluteMax}
          value={minPrice}
          onChange={handleMinChange}
          aria-label="Minimum price"
          className="absolute inset-0 w-full h-full bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-purple-500"
        />
        <input
          type="range"
          min={absoluteMin}
          max={absoluteMax}
          value={maxPrice}
          onChange={handleMaxChange}
          aria-label="Maximum price"
          className="absolute inset-0 w-full h-full bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-purple-500"
        />
      </div>
      <div className="flex justify-between items-center gap-3">
        <div className="flex-1 bg-gray-800/70 rounded-lg px-3 py-2 border border-gray-700">
          <span className="text-xs text-gray-400">Min</span>
          <p className="text-white font-semibold text-sm">${minPrice}</p>
        </div>
        <span className="text-gray-500">—</span>
        <div className="flex-1 bg-gray-800/70 rounded-lg px-3 py-2 border border-gray-700">
          <span className="text-xs text-gray-400">Max</span>
          <p className="text-white font-semibold text-sm">${maxPrice}</p>
        </div>
      </div>
    </div>
  );
};

const QuickPriceChips = ({
  onSelect,
}: {
  onSelect: (min: number, max: number) => void;
}) => {
  const chips = [
    { label: "Under $50", min: 0, max: 50 },
    { label: "$50–$100", min: 50, max: 100 },
    { label: "$100–$200", min: 100, max: 200 },
    { label: "$200–$500", min: 200, max: 500 },
    { label: "All Prices", min: 0, max: MAX_PRICE_LIMIT },
  ];

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {chips.map((chip) => (
        <button
          type="button"
          key={chip.label}
          onClick={() => onSelect(chip.min, chip.max)}
          className="px-3 py-1.5 text-xs rounded-full bg-gray-800/70 text-gray-300 hover:bg-purple-600/20 hover:text-purple-300 transition-colors border border-gray-700 hover:border-purple-500/50"
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
};

const QuickAgeChips = ({
  onSelect,
}: {
  onSelect: (min: number, max: number) => void;
}) => {
  const chips = [
    { label: "0–3 yrs", min: 0, max: 3 },
    { label: "4–7 yrs", min: 4, max: 7 },
    { label: "8–12 yrs", min: 8, max: 12 },
    { label: "13–17 yrs", min: 13, max: 17 },
    { label: "18+ yrs", min: 18, max: 100 },
  ];

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {chips.map((chip) => (
        <button
          type="button"
          key={chip.label}
          onClick={() => onSelect(chip.min, chip.max)}
          className="px-3 py-1.5 text-xs rounded-full bg-gray-800/70 text-gray-300 hover:bg-orange-600/20 hover:text-orange-300 transition-colors border border-gray-700 hover:border-orange-500/50"
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
};

const AgeRangeSlider = ({
  minAge,
  maxAge,
  onAgeChange,
}: {
  minAge: number;
  maxAge: number;
  onAgeChange: (min: number, max: number) => void;
}) => {
  const absoluteMin = 0;
  const absoluteMax = 100;

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), maxAge - 1);
    onAgeChange(Math.max(absoluteMin, value), maxAge);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(Number(e.target.value), minAge + 1);
    onAgeChange(minAge, Math.min(absoluteMax, value));
  };

  return (
    <div className="space-y-4 mt-3">
      <div className="relative h-5 flex items-center">
        <div className="w-full h-1.5 bg-gray-700 rounded-full relative">
          <div
            className="absolute h-1.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
            style={{
              left: `${(minAge / absoluteMax) * 100}%`,
              right: `${100 - (maxAge / absoluteMax) * 100}%`,
            }}
          />
        </div>
        <input
          type="range"
          min={absoluteMin}
          max={absoluteMax}
          value={minAge}
          onChange={handleMinChange}
          aria-label="Minimum age"
          className="absolute inset-0 w-full h-full bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-orange-500"
        />
        <input
          type="range"
          min={absoluteMin}
          max={absoluteMax}
          value={maxAge}
          onChange={handleMaxChange}
          aria-label="Maximum age"
          className="absolute inset-0 w-full h-full bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-orange-500"
        />
      </div>
      <div className="flex justify-between items-center gap-3">
        <div className="flex-1 bg-gray-800/70 rounded-lg px-3 py-2 border border-gray-700">
          <span className="text-xs text-gray-400">Min Age</span>
          <p className="text-white font-semibold text-sm">{minAge} yrs</p>
        </div>
        <span className="text-gray-500">—</span>
        <div className="flex-1 bg-gray-800/70 rounded-lg px-3 py-2 border border-gray-700">
          <span className="text-xs text-gray-400">Max Age</span>
          <p className="text-white font-semibold text-sm">{maxAge} yrs</p>
        </div>
      </div>
    </div>
  );
};

const CategoryTree = ({
  categories,
  selectedCategory,
  onCategoryChange,
  getProductCountByCategory,
}: {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (categoryName: string) => void;
  getProductCountByCategory: (categoryName: string) => number;
}) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const toggleCategory = (categoryId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const renderCategoryItem = (category: Category, level: number = 0) => {
    const hasSubcategories =
      Array.isArray(category.subcategories) && category.subcategories.length > 0;
    const isExpanded = expandedCategories.includes(category._id);
    const isSelected = selectedCategory === category.name;

    return (
      <div key={category._id} className="mb-1">
        <div
          className={`flex items-center gap-2 rounded-lg transition-colors ${isSelected
            ? "bg-purple-600/20 border border-purple-500/30"
            : "hover:bg-gray-800/60"
            }`}
          style={{ paddingLeft: `${level * 16}px` }}
        >
          {hasSubcategories ? (
            <button
              type="button"
              onClick={(e) => toggleCategory(category._id, e)}
              className="p-1.5 hover:bg-purple-600/20 rounded-md transition-colors shrink-0"
              aria-label="Toggle subcategory"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              )}
            </button>
          ) : (
            <span className="w-6 shrink-0" />
          )}

          <input
            type="radio"
            name="category"
            id={`cat-${category._id}`}
            checked={isSelected}
            onChange={() => onCategoryChange(category.name)}
            className="w-4 h-4 accent-purple-600 cursor-pointer shrink-0"
          />

          <label
            htmlFor={`cat-${category._id}`}
            className={`flex-1 py-2 text-sm cursor-pointer truncate ${isSelected
              ? "text-purple-300 font-medium"
              : "text-gray-300 hover:text-white"
              }`}
          >
            {category.name}
          </label>

          <span className="text-xs text-gray-400 bg-gray-900/70 px-2 py-0.5 rounded-full mr-2">
            {getProductCountByCategory(category.name)}
          </span>
        </div>

        {hasSubcategories && isExpanded && (
          <div className="mt-1 space-y-1">
            {category.subcategories!.map((sub) =>
              renderCategoryItem(sub, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-1">
      <div
        className={`flex items-center gap-2 rounded-lg ${selectedCategory === "All"
          ? "bg-purple-600/20 border border-purple-500/30"
          : "hover:bg-gray-800/60"
          }`}
      >
        <span className="w-6 shrink-0" />
        <input
          type="radio"
          name="category"
          id="cat-all"
          checked={selectedCategory === "All"}
          onChange={() => onCategoryChange("All")}
          className="w-4 h-4 accent-purple-600 cursor-pointer shrink-0"
        />
        <label
          htmlFor="cat-all"
          className={`flex-1 py-2 text-sm cursor-pointer ${selectedCategory === "All"
            ? "text-purple-300 font-medium"
            : "text-gray-300 hover:text-white"
            }`}
        >
          All Products
        </label>
        <span className="text-xs text-gray-400 bg-gray-900/70 px-2 py-0.5 rounded-full mr-2">
          {getProductCountByCategory("All")}
        </span>
      </div>

      {categories.map((category) => renderCategoryItem(category))}
    </div>
  );
};

const ProductCard = React.memo(
  ({
    product,
    apiUrl,
  }: {
    product: Product;
    apiUrl: string;
  }) => {
    const router = useRouter();
    const { addToCart } = useCart();
    const [isBuyingNow, setIsBuyingNow] = useState(false);

    const [imgSrc, setImgSrc] = useState<string>(() =>
      resolveProductImage(product, apiUrl)
    );

    useEffect(() => {
      setImgSrc(resolveProductImage(product, apiUrl));
    }, [product, apiUrl]);

    const basePrice = Number(product.price ?? 0);
    const hasValidDiscount =
      typeof product.discountPrice === "number" &&
      product.discountPrice > 0 &&
      product.discountPrice < basePrice;

    const finalPrice = hasValidDiscount ? product.discountPrice! : basePrice;
    const originalPrice = basePrice;

    const discount = hasValidDiscount
      ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
      : product.discountPercentage && product.discountPercentage > 0
        ? Math.round(product.discountPercentage)
        : 0;

    const categoryName = useMemo(() => {
      if (!product.category) return "General";
      if (typeof product.category === "object") {
        return product.category.name || "General";
      }
      return product.category;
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
      if (!product.inStock || isBuyingNow) return;

      setIsBuyingNow(true);
      try {
        const success = await addToCart(cartProduct, 1);
        if (success) {
          router.push("/checkout");
        }
      } catch (error) {
        console.error("Failed to buy now:", error);
        toast.error("Failed to proceed to checkout");
      } finally {
        setIsBuyingNow(false);
      }
    };

    return (
      <div className="group flex flex-col justify-between rounded-2xl bg-gray-800/70 border border-gray-700/80 hover:border-purple-500/50 overflow-hidden transition-colors duration-200">
        <div>
          <Link href={`/product/${product._id}`} className="block relative">
            <div className="relative w-full aspect-square overflow-hidden bg-gray-900">
              <img
                src={imgSrc}
                alt={product.name || "Product"}
                onError={() => setImgSrc(FALLBACK_BASE64_IMAGE)}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
              />

              {discount > 0 && (
                <span className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
                  -{discount}%
                </span>
              )}

              {!product.inStock && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                  <span className="px-3 py-1 bg-red-500/90 text-white text-xs font-semibold rounded-full">
                    Out of Stock
                  </span>
                </div>
              )}
            </div>
          </Link>

          <div className="p-4 pb-2">
            <p className="text-xs text-purple-300/90 font-medium mb-1 truncate">
              {categoryName}
            </p>

            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/product/${product._id}`}
                className="text-base font-bold text-white hover:text-purple-300 transition-colors line-clamp-1 flex-1"
              >
                {product.name || "Unnamed Product"}
              </Link>

              {product.inStock && (
                <AddToCartButton
                  product={cartProduct}
                  quantity={1}
                  variant="ghost"
                  size="sm"
                  showIcon={true}
                  className="!w-auto !rounded-full hover:bg-gray-700/60 shrink-0"
                />
              )}
            </div>

            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-white font-extrabold text-lg">
                ${finalPrice.toFixed(2)}
              </span>
              {hasValidDiscount && (
                <span className="text-xs text-gray-400 line-through">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 pt-2">
          {product.inStock ? (
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={isBuyingNow}
              className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isBuyingNow ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Buy Now"
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="w-full py-2.5 bg-gray-900 text-gray-500 text-sm font-medium rounded-xl cursor-not-allowed border border-gray-800"
            >
              Out of Stock
            </button>
          )}
        </div>
      </div>
    );
  }
);

ProductCard.displayName = "ProductCard";

const SkeletonCard = () => (
  <div className="bg-gray-800/70 rounded-2xl overflow-hidden border border-gray-700 animate-pulse">
    <div className="aspect-square bg-gray-700/70" />
    <div className="p-4 space-y-3">
      <div className="h-3 w-20 bg-gray-700 rounded" />
      <div className="h-5 w-36 bg-gray-700 rounded" />
      <div className="h-6 w-24 bg-gray-700 rounded" />
      <div className="h-10 w-full bg-gray-700 rounded-xl" />
    </div>
  </div>
);

const AllProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState({ min: 0, max: MAX_PRICE_LIMIT });
  const [ageRange, setAgeRange] = useState({ min: 0, max: 100 });
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>("categories");

  // Load 10 items initially and 10 more on scroll
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-server.ngengroup.org";

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const fetchCategoriesAndProducts = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.allSettled([
          axios.get(`${apiUrl}/api/categories/tree`, {
            signal: controller.signal,
          }),
          axios.get(`${apiUrl}/api/products`, {
            signal: controller.signal,
          }),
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
            inStock:
              typeof p.inStock === "boolean"
                ? p.inStock
                : (p.stock ?? 0) > 0,
            category: p.category ?? null,
            ageRange: p.ageRange ?? { min: 0, max: 100 },
          }));
          setProducts(normalized);
        } else {
          toast.error("Failed to load products");
        }
      } catch (error: any) {
        if (
          error?.name !== "CanceledError" &&
          error?.name !== "AbortError" &&
          active
        ) {
          console.error("Failed to load shop data:", error);
          toast.error("Failed to load products");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCategoriesAndProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [apiUrl]);

  const handleAccordionToggle = (accordionId: string) => {
    setOpenAccordion((prev) => (prev === accordionId ? "" : accordionId));
  };

  const getEffectivePrice = (product: Product): number => {
    const base = Number(product.price ?? 0);
    if (
      typeof product.discountPrice === "number" &&
      product.discountPrice > 0 &&
      product.discountPrice < base
    ) {
      return product.discountPrice;
    }
    return base;
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const allowedCategories =
      selectedCategory !== "All"
        ? collectCategoryNames(categories, selectedCategory)
        : null;

    const filtered = products.filter((product) => {
      if (allowedCategories) {
        const prodCat =
          typeof product.category === "object" && product.category !== null
            ? product.category.name
            : product.category;
        if (!prodCat || !allowedCategories.has(prodCat.toLowerCase())) {
          return false;
        }
      }

      const activePrice = getEffectivePrice(product);
      if (activePrice < priceRange.min || activePrice > priceRange.max) {
        return false;
      }

      const pMinAge = product.ageRange?.min ?? 0;
      const pMaxAge = product.ageRange?.max ?? 100;
      if (pMinAge > ageRange.max || pMaxAge < ageRange.min) {
        return false;
      }

      if (showInStockOnly && !product.inStock) {
        return false;
      }

      if (query && !product.name?.toLowerCase().includes(query)) {
        return false;
      }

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
        return [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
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
    priceRange,
    ageRange,
    showInStockOnly,
    searchQuery,
    sortBy,
  ]);

  // Reset visible count to 10 whenever filters/search/sort change
  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
    setIsLoadingMore(false);
  }, [
    selectedCategory,
    priceRange,
    ageRange,
    showInStockOnly,
    searchQuery,
    sortBy,
  ]);

  const hasMore = visibleCount < filteredProducts.length;

  const loadNextBatch = useCallback(() => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredProducts.length));
      setIsLoadingMore(false);
    }, 180);
  }, [hasMore, isLoadingMore, filteredProducts.length]);

  // IntersectionObserver for on-scroll 10-by-10 loading
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadNextBatch();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loading, loadNextBatch]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const getProductCountByCategory = useCallback(
    (categoryName: string): number => {
      if (categoryName === "All") return products.length;
      const allowed = collectCategoryNames(categories, categoryName);
      return products.filter((p) => {
        const prodCat =
          typeof p.category === "object" && p.category !== null
            ? p.category.name
            : p.category;
        return prodCat ? allowed.has(prodCat.toLowerCase()) : false;
      }).length;
    },
    [products, categories]
  );

  const clearFilters = () => {
    setSelectedCategory("All");
    setPriceRange({ min: 0, max: MAX_PRICE_LIMIT });
    setAgeRange({ min: 0, max: 100 });
    setShowInStockOnly(false);
    setSearchQuery("");
    setSortBy("featured");
    setVisibleCount(BATCH_SIZE);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black">
      <Toaster position="bottom-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 bg-gray-800 rounded-xl text-white border border-gray-700 hover:border-purple-500/50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters &amp; Sorting
            </span>
            <ChevronDown
              className={`w-5 h-5 transition-transform ${mobileFilterOpen ? "rotate-180" : ""
                }`}
            />
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside
            className={`lg:w-80 shrink-0 ${mobileFilterOpen ? "block" : "hidden lg:block"
              }`}
          >
            <div className="bg-gray-800/60 rounded-2xl overflow-hidden sticky top-24 border border-gray-700 shadow-xl">
              <div className="px-6 py-4 border-b border-gray-700 bg-gradient-to-r from-purple-600/10 to-pink-600/10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  <h3 className="text-lg font-semibold text-white">Filters</h3>
                </div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear All
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-900/70 text-white rounded-xl border border-gray-700 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <ModernAccordion
                  title="Categories"
                  isOpen={openAccordion === "categories"}
                  onToggle={() => handleAccordionToggle("categories")}
                  count={getProductCountByCategory(selectedCategory)}
                  icon={<Tag className="w-4 h-4" />}
                >
                  <CategoryTree
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    getProductCountByCategory={getProductCountByCategory}
                  />
                </ModernAccordion>

                <ModernAccordion
                  title="Price Range"
                  isOpen={openAccordion === "price"}
                  onToggle={() => handleAccordionToggle("price")}
                  icon={<DollarSign className="w-4 h-4" />}
                >
                  <PriceRangeSlider
                    minPrice={priceRange.min}
                    maxPrice={priceRange.max}
                    onPriceChange={(min, max) => setPriceRange({ min, max })}
                  />
                  <QuickPriceChips
                    onSelect={(min, max) => setPriceRange({ min, max })}
                  />
                </ModernAccordion>

                <ModernAccordion
                  title="Age Range"
                  isOpen={openAccordion === "age"}
                  onToggle={() => handleAccordionToggle("age")}
                  icon={<Baby className="w-4 h-4" />}
                >
                  <AgeRangeSlider
                    minAge={ageRange.min}
                    maxAge={ageRange.max}
                    onAgeChange={(min, max) => setAgeRange({ min, max })}
                  />
                  <QuickAgeChips
                    onSelect={(min, max) => setAgeRange({ min, max })}
                  />
                </ModernAccordion>

                <ModernAccordion
                  title="Availability"
                  isOpen={openAccordion === "availability"}
                  onToggle={() => handleAccordionToggle("availability")}
                  icon={<Package className="w-4 h-4" />}
                >
                  <label className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={showInStockOnly}
                      onChange={(e) => setShowInStockOnly(e.target.checked)}
                      className="w-4 h-4 accent-purple-600 rounded"
                    />
                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors flex-1">
                      In Stock Only
                    </span>
                    <span className="text-xs text-gray-400">
                      ({products.filter((p) => p.inStock).length})
                    </span>
                  </label>
                </ModernAccordion>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              <p className="text-sm text-gray-400">
                Showing{" "}
                <span className="text-white font-semibold">
                  {displayedProducts.length}
                </span>{" "}
                of{" "}
                <span className="text-white font-semibold">
                  {filteredProducts.length}
                </span>{" "}
                products
              </p>
              <div className="flex items-center gap-3">
                <label htmlFor="sort-select" className="text-sm text-gray-400">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 bg-gray-800 text-white rounded-xl text-sm border border-gray-700 focus:border-purple-500 focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : displayedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayedProducts.map((product) => (
                    <ProductCard
                      key={product._id || product.id}
                      product={product}
                      apiUrl={apiUrl}
                    />
                  ))}
                </div>

                {/* On-Scroll Sentinel & Load More Fallback */}
                <div ref={loadMoreRef} className="mt-8 text-center py-4">
                  {hasMore ? (
                    <div className="flex flex-col items-center gap-3">
                      {isLoadingMore && (
                        <div className="inline-flex items-center gap-2 text-sm text-purple-300">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Loading more products...</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={loadNextBatch}
                        disabled={isLoadingMore}
                        className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-medium rounded-xl border border-gray-700 transition-colors disabled:opacity-50"
                      >
                        Load More ({filteredProducts.length - visibleCount} remaining)
                      </button>
                    </div>
                  ) : (
                    filteredProducts.length > BATCH_SIZE && (
                      <p className="text-xs text-gray-500">
                        All {filteredProducts.length} products loaded
                      </p>
                    )
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-16 bg-gray-800/60 rounded-2xl border border-gray-700 px-4">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-700 flex items-center justify-center">
                  <Package className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  No products found
                </h3>
                <p className="text-gray-400 mb-6">
                  Try adjusting your filters or search query
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl transition-colors"
                >
                  Clear All Filters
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