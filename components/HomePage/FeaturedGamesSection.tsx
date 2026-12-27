"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Sparkles } from "lucide-react";

export interface CategoryItem {
  id: string;
  label: string;
  href: string;
  image?: string;
}

interface DynamicCategorySectionProps {
  sectionLabel?: string;
  heading?: string;
  subheading?: string;
  categories?: CategoryItem[];
  showAllTab?: boolean;
}

const DEFAULT_FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

const CATEGORY_FALLBACKS: Record<string, string> = {
  fitness: "/menu-images/service-fitness.jpeg",
  gaming: "/menu-images/service-gaming.jpeg",
  "kids-zone": "/menu-images/service-kids.jpeg",
  kids: "/menu-images/service-kids.jpeg",
  sports: "/menu-images/service-sports.jpeg",
};

const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: "fitness",
    label: "Fitness",
    href: "/fitness",
    image: "/menu-images/service-fitness.jpeg",
  },
  {
    id: "gaming",
    label: "Gaming",
    href: "/gaming",
    image: "/menu-images/service-gaming.jpeg",
  },
  {
    id: "kids-zone",
    label: "Kids-Zone",
    href: "/kids-zone",
    image: "/menu-images/service-kids.jpeg",
  },
  {
    id: "sports",
    label: "Sports",
    href: "/sports",
    image: "/menu-images/service-sports.jpeg",
  },
];

function getCategoryFallbackImage(key?: string, label?: string): string {
  const normalizedKey = (key || "").replace(/^\/+/, "").toLowerCase().trim();
  if (CATEGORY_FALLBACKS[normalizedKey]) {
    return CATEGORY_FALLBACKS[normalizedKey];
  }

  const normalizedLabel = (label || "").toLowerCase();
  if (normalizedLabel.includes("fitness")) return CATEGORY_FALLBACKS.fitness;
  if (normalizedLabel.includes("gaming")) return CATEGORY_FALLBACKS.gaming;
  if (normalizedLabel.includes("kid")) return CATEGORY_FALLBACKS["kids-zone"];
  if (normalizedLabel.includes("sport")) return CATEGORY_FALLBACKS.sports;

  return DEFAULT_FALLBACK_IMAGE;
}

const canRenderImage = (url?: string) => {
  const source = url?.trim();
  if (!source || source.toLowerCase().startsWith("data:")) {
    return false;
  }

  try {
    return (
      new URL(source, "http://localhost").hostname.toLowerCase() !==
      "images.unsplash.com"
    );
  } catch {
    return false;
  }
};

export default function DynamicCategorySection({
  sectionLabel = "SPECIALIZED CATEGORIES",
  heading = "Explore Categories",
  subheading = "Choose a category to browse its dedicated section.",
  categories = DEFAULT_CATEGORIES,
  showAllTab = true,
}: DynamicCategorySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  // 0 = primary image, 1 = category fallback, 2 = default fallback, 3 = none
  const [fallbackLevel, setFallbackLevel] = useState<Record<string, number>>({});

  const visibleCategories = useMemo(() => {
    if (selectedCategory === "all") return categories;
    const target = selectedCategory.trim().toLowerCase();
    return categories.filter(
      (cat) =>
        cat.id.trim().toLowerCase() === target ||
        cat.label.trim().toLowerCase() === target
    );
  }, [categories, selectedCategory]);

  const handleImageError = (categoryId: string) => {
    setFallbackLevel((prev) => {
      const current = prev[categoryId] ?? 0;
      if (current >= 3) return prev;
      return { ...prev, [categoryId]: current + 1 };
    });
  };

  const resolveImageSrc = (category: CategoryItem) => {
    const level = fallbackLevel[category.id] ?? 0;
    const categoryFallback = getCategoryFallbackImage(
      category.id,
      category.label
    );

    if (level === 0 && canRenderImage(category.image)) {
      return category.image!.trim();
    }
    if (level <= 1 && canRenderImage(categoryFallback)) {
      return categoryFallback;
    }
    if (level <= 2 && canRenderImage(DEFAULT_FALLBACK_IMAGE)) {
      return DEFAULT_FALLBACK_IMAGE;
    }
    return null;
  };

  return (
    <section className="bg-white text-[#0f172a] dark:bg-[#1a1a1a] dark:text-[#f8fafc] py-12 px-4 border-t border-gray-200 dark:border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
              {sectionLabel}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight font-lato">
            {heading}
          </h2>
          <p className="text-sm text-[#475569] dark:text-gray-300 mt-1.5 max-w-2xl font-inter">
            {subheading}
          </p>
        </div>

        {/* Category Filter Tabs */}
        {/* <div
          role="tablist"
          aria-label="Categories"
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-6"
        >
          {showAllTab && (
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all duration-200 cursor-pointer ${selectedCategory === "all"
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                  : "bg-gray-100 dark:bg-[#242429] text-slate-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-orange-500/50 hover:text-slate-900 dark:hover:text-white"
                }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All ({categories.length})</span>
            </button>
          )}

          {categories.map((cat) => {
            const isActive =
              selectedCategory.trim().toLowerCase() ===
              cat.id.trim().toLowerCase();

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all duration-200 cursor-pointer ${isActive
                    ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                    : "bg-gray-100 dark:bg-[#242429] text-slate-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-orange-500/50 hover:text-slate-900 dark:hover:text-white"
                  }`}
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div> */}

        {/* Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleCategories.map((category) => {
            const imageSrc = resolveImageSrc(category);

            return (
              <Link
                key={category.id}
                href={category.href}
                className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/80 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/60 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#242429] dark:hover:border-orange-400/50 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#17171c]">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={`${category.label} category`}
                      loading="lazy"
                      decoding="async"
                      onError={() => handleImageError(category.id)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-900 p-4 text-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                        {category.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <span className="font-lato text-base font-extrabold text-slate-900 transition-colors group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                    {category.label}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-orange-600 transition-transform duration-200 group-hover:translate-x-1 dark:text-orange-400" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
