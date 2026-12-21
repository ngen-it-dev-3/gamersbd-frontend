"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SpecializedDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

const DEFAULT_FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

const CATEGORY_FALLBACKS: Record<string, string> = {
  fitness: "/menu-images/service-fitness.jpeg",
  gaming: "/menu-images/service-gaming.jpeg",
  "kids-zone": "/menu-images/service-kids.jpeg",
  kids: "/menu-images/service-kids.jpeg",
  sports: "/menu-images/service-sports.jpeg",
};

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

const landingPreviews = [
  {
    label: "Fitness",
    href: "/fitness",
    image: "/menu-images/service-fitness.jpeg",
  },
  {
    label: "Gaming",
    href: "/gaming",
    image: "/menu-images/service-gaming.jpeg",
  },
  {
    label: "Kids-Zone",
    href: "/kids-zone",
    image: "/menu-images/service-kids.jpeg",
  },
  {
    label: "Sports",
    href: "/sports",
    image: "/menu-images/service-sports.jpeg",
  },
];

export default function SpecializedDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: SpecializedDropdownProps) {
  // 0 = primary image, 1 = category fallback, 2 = default fallback
  const [fallbackLevel, setFallbackLevel] = useState<Record<string, number>>({});

  const positionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  const handleImageError = (href: string) => {
    setFallbackLevel((prev) => {
      const current = prev[href] ?? 0;
      if (current >= 2) return prev;
      return { ...prev, [href]: current + 1 };
    });
  };

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${positionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {landingPreviews.map((preview) => {
            const level = fallbackLevel[preview.href] ?? 0;
            const categoryFallback = getCategoryFallbackImage(
              preview.href,
              preview.label
            );

            const resolvedSrc =
              level === 0
                ? preview.image
                : level === 1
                  ? categoryFallback
                  : DEFAULT_FALLBACK_IMAGE;

            return (
              <Link
                key={preview.href}
                href={preview.href}
                onClick={onCloseDropdown}
                className="group/preview overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/80 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/60 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#202028] dark:hover:border-orange-400/50 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#17171c]">
                  <Image
                    src={resolvedSrc}
                    alt={`${preview.label} landing page preview`}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    onError={() => handleImageError(preview.href)}
                    className="object-cover transition-transform duration-500 group-hover/preview:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <span className="font-lato text-base font-extrabold text-slate-900 transition-colors group-hover/preview:text-orange-600 dark:text-white dark:group-hover/preview:text-orange-400">
                    {preview.label}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-orange-600 transition-transform duration-200 group-hover/preview:translate-x-1 dark:text-orange-400" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
