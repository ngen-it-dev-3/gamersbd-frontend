import type { StorefrontRoute } from "@/config/storefrontThemes";

export interface LandingAgeRange {
  min: number;
  max: number;
}

export interface LandingProduct {
  id: string;
  name: string;
  subcategoryId: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  ratingCount: number;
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

export interface CategoryLandingData {
  route: StorefrontRoute;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  heroNote: string;
  heroProductIds: string[];
  trendingProductIds: string[];
  topPickProductIds: string[];
  guideEyebrow: string;
  guideTitle: string;
  guideDescription: string;
  guideImage: string;
  products: LandingProduct[];
  subcategories: LandingSubcategory[];
  collections: LandingCollection[];
}

export function unsplashPhoto(id: string, width = 1100): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}
