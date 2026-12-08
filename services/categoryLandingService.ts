import { API_ROOT_URL } from "./apiBase";
import {
  categoryLandingPages,
  getDefaultLandingSections,
  type LandingVariant,
} from "@/data/category-landings";
import type {
  CategoryLandingData,
  CategoryLandingDefaults,
  LandingPagination,
  LandingSection,
  LandingProduct,
} from "@/data/category-landings/types";
import { NO_IMAGE_FALLBACK } from "./imageFallback";

interface ApiCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string | null;
  bannerImage?: string | null;
  parent?: string | null;
  productCount?: number;
  landingPage?: Partial<CategoryLandingDefaults> & {
    themeColor?: string;
    sectionsConfigured?: boolean;
    sections?: LandingSection[];
  };
}

interface ApiProduct {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  mainImage?: string;
  images?: string[];
  rating?: string | number;
  reviewCount?: number;
  stock?: number;
  availability?: string;
  categoryName?: string;
  categoryPath?: string[];
  tags?: string[];
  platform?: string[];
  genre?: string[];
  ageRange?: { min?: number; max?: number };
  offerBadge?: string;
  isFeatured?: boolean;
}

interface CategoryLandingResponse {
  success: boolean;
  message?: string;
  data?: {
    category: ApiCategory;
    subcategories: ApiCategory[];
    products: ApiProduct[];
    productCount?: number;
    pagination?: LandingPagination;
  };
}

function mapProduct(product: ApiProduct): LandingProduct {
  const image = product.mainImage || product.images?.[0] || NO_IMAGE_FALLBACK;
  const parsedRating = Number.parseFloat(String(product.rating ?? "0"));
  const ageRange =
    product.ageRange &&
    typeof product.ageRange.min === "number" &&
    typeof product.ageRange.max === "number"
      ? { min: product.ageRange.min, max: product.ageRange.max }
      : undefined;

  return {
    id: product._id,
    name: product.name,
    subcategoryId:
      product.categoryPath?.[product.categoryPath.length - 1] || "",
    subcategoryName: product.categoryName || "Collection",
    categoryPath: product.categoryPath || [],
    price: Number(product.price) || 0,
    compareAtPrice:
      Number(product.compareAtPrice) > Number(product.price)
        ? Number(product.compareAtPrice)
        : undefined,
    rating: Number.isFinite(parsedRating) ? parsedRating : 0,
    ratingCount: Number(product.reviewCount) || 0,
    stock: Number(product.stock) || 0,
    badge:
      product.offerBadge && product.offerBadge !== "none"
        ? product.offerBadge.toUpperCase()
        : product.isFeatured
          ? "FEATURED"
          : undefined,
    image,
    imageAlt: product.name,
    description: product.shortDescription || product.description || "",
    tags: [...(product.tags || []), ...(product.platform || []), ...(product.genre || [])],
    ageRange,
  };
}

export async function getCategoryLandingPage(
  variant: LandingVariant,
  signal?: AbortSignal,
  page = 1,
  limit = 24,
): Promise<CategoryLandingData> {
  const response = await fetch(
    `${API_ROOT_URL}/categories/landing/${encodeURIComponent(variant === "kids" ? "kids-zone" : variant)}?page=${page}&limit=${limit}`,
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    },
  );
  const result = (await response.json()) as CategoryLandingResponse;
  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Could not load this category.");
  }

  const { category, subcategories, products: apiProducts } = result.data;
  const defaults = categoryLandingPages[variant];
  const products = apiProducts.map(mapProduct);
  const landingContent = category.landingPage || {};
  const hasConfiguredSections =
    landingContent.sectionsConfigured && (landingContent.sections?.length || 0) > 0;
  const landingSections = hasConfiguredSections
    ? landingContent.sections || []
    : getDefaultLandingSections(variant);
  const categoryCollections = subcategories.map((subcategory) => {
    const firstProduct = products.find((product) =>
      product.categoryPath?.includes(subcategory._id),
    );
    return {
      id: subcategory._id,
      eyebrow: category.name.toUpperCase(),
      title: subcategory.name,
      description: subcategory.description || `Explore ${subcategory.name}.`,
      image: subcategory.bannerImage || subcategory.image || firstProduct?.image || "",
      subcategoryId: subcategory._id,
    };
  });

  return {
    ...defaults,
    themeColor: landingContent.themeColor || defaults.themeColor,
    eyebrow: landingContent.eyebrow || category.name.toUpperCase(),
    title: landingContent.title || category.name,
    highlight: landingContent.highlight || defaults.highlight,
    description:
      landingContent.description || category.description || defaults.description,
    heroNote: landingContent.heroNote || defaults.heroNote,
    guideEyebrow: landingContent.guideEyebrow || defaults.guideEyebrow,
    guideTitle: landingContent.guideTitle || defaults.guideTitle,
    guideDescription:
      landingContent.guideDescription || defaults.guideDescription,
    guideImage:
      category.bannerImage || products[0]?.image || defaults.guideImage,
    products,
    subcategories: subcategories.map((subcategory) => ({
      id: subcategory._id,
      name: subcategory.name,
      description: subcategory.description || `Explore ${subcategory.name}.`,
      image:
        subcategory.bannerImage ||
        subcategory.image ||
        products.find((product) =>
          product.categoryPath?.includes(subcategory._id),
        )?.image ||
        "",
    })),
    collections: categoryCollections,
    sections: landingSections.map((section, index) => ({
      ...section,
      enabled: section.enabled !== false,
      order: Number.isFinite(Number(section.order))
        ? Number(section.order)
        : index + 1,
      productLimit: Number(section.productLimit) || 0,
    })),
    pagination: result.data.pagination || {
      page,
      limit,
      total: Number(result.data.productCount) || products.length,
      pages: Math.max(
        1,
        Math.ceil((Number(result.data.productCount) || products.length) / limit),
      ),
    },
  };
}
