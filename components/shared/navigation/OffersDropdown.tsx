"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { categoryOffers } from "@/config/categoryOffers";
import { resolveImageSource } from "@/services/imageFallback";

interface OffersDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

// Set to `true` to always render the 4 category fallback images below
const ALWAYS_USE_CATEGORY_FALLBACKS = true;

const DEFAULT_FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  gaming: "/menu-images/offer-gaming.jpeg",
  sports: "/menu-images/offer-sports.jpeg",
  fitness: "/menu-images/offer-fitness.jpeg",
  "kids-zone": "/menu-images/offer-kids.jpeg",
};

const getCategoryFallback = (slug: string, label?: string) => {
  const normalizedSlug = slug.toLowerCase().trim();
  if (CATEGORY_FALLBACK_IMAGES[normalizedSlug]) {
    return CATEGORY_FALLBACK_IMAGES[normalizedSlug];
  }
  const normalizedLabel = (label || "").toLowerCase();
  if (normalizedLabel.includes("gaming")) return CATEGORY_FALLBACK_IMAGES.gaming;
  if (normalizedLabel.includes("sport")) return CATEGORY_FALLBACK_IMAGES.sports;
  if (normalizedLabel.includes("fitness")) return CATEGORY_FALLBACK_IMAGES.fitness;
  if (normalizedLabel.includes("kid")) return CATEGORY_FALLBACK_IMAGES["kids-zone"];
  return DEFAULT_FALLBACK_IMAGE;
};

export default function OffersDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: OffersDropdownProps) {
  // 0 = primary image, 1 = category-specific fallback, 2 = default fallback
  const [fallbackLevel, setFallbackLevel] = useState<Record<string, number>>({});

  const containerPositionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  const handleImageError = (slug: string) => {
    setFallbackLevel((prev) => {
      const current = prev[slug] ?? 0;
      if (current >= 2) return prev;
      return { ...prev, [slug]: current + 1 };
    });
  };

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 py-7 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${containerPositionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 sm:px-6">
        <div className="mb-5 flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-orange-500/12 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Limited Time</span>
            </div>
            <h3 className="font-lato text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Offers by Category
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              Find live discounted picks from your favorite categories.
            </p>
          </div>

          <Link
            href="/shop?offers=1"
            onClick={onCloseDropdown}
            className="group/link inline-flex self-start items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/40 hover:bg-orange-50 hover:text-orange-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-orange-400 dark:hover:bg-white/[0.09] dark:hover:text-orange-300 sm:self-auto sm:text-sm"
          >
            <span>View All Offers</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryOffers.map((category) => {
            const level = fallbackLevel[category.slug] ?? 0;
            const categoryFallback = getCategoryFallback(
              category.slug,
              category.label
            );

            const resolvedSrc = ALWAYS_USE_CATEGORY_FALLBACKS
              ? level >= 2
                ? DEFAULT_FALLBACK_IMAGE
                : categoryFallback
              : level === 0
                ? resolveImageSource(category.image) || categoryFallback
                : level === 1
                  ? categoryFallback
                  : DEFAULT_FALLBACK_IMAGE;

            return (
              <Link
                key={category.slug}
                href={`/shop?offers=1&category=${category.slug}`}
                onClick={onCloseDropdown}
                className="group/category overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/80 text-slate-900 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/60 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#202028] dark:text-slate-100 dark:hover:border-orange-400/50 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#17171c]">
                  <Image
                    src={resolvedSrc}
                    alt={`${category.label} offers`}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    onError={() => handleImageError(category.slug)}
                    className="object-cover transition-transform duration-500 group-hover/category:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg shadow-orange-950/30">
                    <Sparkles className="h-3 w-3" />
                    On Sale
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-lg border border-orange-300/50 bg-black/65 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-200 backdrop-blur-sm">
                    Deals
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <span className="font-lato text-base font-extrabold text-slate-900 transition-colors group-hover/category:text-orange-600 dark:text-white dark:group-hover/category:text-orange-400">
                    {category.label}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400">
                    Shop offers
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/category:translate-x-1" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
