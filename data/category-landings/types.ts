import type { StorefrontRoute } from "@/config/storefrontThemes";

export interface LandingAgeRange {
  min: number;
  max: number;
}

export interface LandingProduct {
  id: string;
  slug?: string;
  name: string;
  subcategoryId: string;
  subcategoryName?: string;
  categoryPath?: string[];
  price: number;
  compareAtPrice?: number;
  rating: number;
  ratingCount: number;
  stock?: number;
  badge?: string;
  image: string;
  imageAlt: string;
  description: string;
  tags: string[];
  ageRange?: LandingAgeRange;
}

export interface LandingSubcategory {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface LandingCollection {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  subcategoryId: string;
}

export type LandingSectionType =
  | "trending"
  | "subcategories"
  | "catalog"
  | "collections"
  | "top-rated"
  | "guide"
  | "value-props"
  | "product-strip"
  | "category-grid"
  | "editorial"
  | "text";

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  enabled: boolean;
  order: number;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  buttonText: string;
  buttonUrl: string;
  productLimit: number;
}

export interface LandingPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CategoryLandingDefaults {
  route: StorefrontRoute;
  themeColor: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  heroNote: string;
  guideEyebrow: string;
  guideTitle: string;
  guideDescription: string;
  guideImage: string;
}

export interface CategoryLandingData extends CategoryLandingDefaults {
  products: LandingProduct[];
  subcategories: LandingSubcategory[];
  collections: LandingCollection[];
  sections: LandingSection[];
  pagination: LandingPagination;
}
