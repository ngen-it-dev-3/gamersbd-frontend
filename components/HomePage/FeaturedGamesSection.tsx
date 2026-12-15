"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, Flame, ShieldCheck } from "lucide-react";

export interface FeaturedGameItem {
  id: string;
  title: string;
  platform: string;
  tag: string;
  price: string;
  oldPrice?: string;
  image: string;
  href: string;
}

interface FeaturedGamesSectionProps {
  sectionLabel?: string;
  heading?: string;
  subheading?: string;
  items?: FeaturedGameItem[];
}

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

const DEFAULT_GAMES: FeaturedGameItem[] = [
  {
    id: "cyber-odyssey",
    title: "Cyber Odyssey: Phantom Edition",
    platform: "PC / Steam Key",
    tag: "HOT RELEASE",
    price: "$34.99",
    oldPrice: "$59.99",
    image: "/images/fallback/gaming-fallback.jpeg",
    href: "/search?q=Cyber%20Odyssey",
  },
  {
    id: "valor-points",
    title: "Valor Points (VP) Instant Pack",
    platform: "Riot / Global Code",
    tag: "INSTANT DELIVERY",
    price: "$19.99",
    oldPrice: "$24.99",
    image: "/images/fallback/sports-fallback.jpeg",
    href: "/search?q=Valor%20Points",
  },
  {
    id: "psn-wallet",
    title: "PlayStation Store $50 Gift Card",
    platform: "PS4 / PS5 Wallet",
    tag: "TOP PICK",
    price: "$48.50",
    oldPrice: "$50.00",
    image: "/images/fallback/fitness-fallback.jpeg",
    href: "/search?q=PlayStation%20Store%20Gift%20Card",
  },
  {
    id: "apex-legends-bundle",
    title: "Apex Legends Champion Pack",
    platform: "EA / Steam / Console",
    tag: "BUNDLE DEAL",
    price: "$14.99",
    oldPrice: "$29.99",
    image: "/images/fallback/kids-zone-fallback.jpeg",
    href: "/search?q=Apex%20Legends%20Champion%20Pack",
  },
];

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

export default function FeaturedGamesSection({
  sectionLabel = "DIGITAL KEYS & TOP-UPS",
  heading = "Trending Games & Gift Cards",
  subheading = "Grab official game codes, wallet cards, and in-game packs with instant delivery across Bangladesh.",
  items = DEFAULT_GAMES,
}: FeaturedGamesSectionProps) {
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  const markImageUnavailable = (url: string) => {
    setFailedImages((previous) => {
      if (previous.has(url)) return previous;
      const next = new Set(previous);
      next.add(url);
      return next;
    });
  };

  const resolveImageSrc = (primaryUrl?: string, fallbackUrl?: string) => {
    const trimmedPrimary = primaryUrl?.trim();
    if (canRenderImage(trimmedPrimary) && !failedImages.has(trimmedPrimary!)) {
      return trimmedPrimary!;
    }

    const trimmedFallback = fallbackUrl?.trim();
    if (
      canRenderImage(trimmedFallback) &&
      !failedImages.has(trimmedFallback!)
    ) {
      return trimmedFallback!;
    }

    if (!failedImages.has(FALLBACK_PRODUCT_IMAGE)) {
      return FALLBACK_PRODUCT_IMAGE;
    }

    return null;
  };

  return (
    <section className="bg-white text-[#0f172a] dark:bg-[#1a1a1a] dark:text-[#f8fafc] py-12 px-4 border-t border-gray-200 dark:border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3 transition-transform duration-200 hover:scale-[1.02]">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                {sectionLabel}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0f172a] dark:text-white tracking-tight font-lato transition-colors duration-200">
              {heading}
            </h2>
            <p className="text-sm text-[#475569] dark:text-gray-300 mt-1.5 max-w-2xl font-inter transition-colors duration-200">
              {subheading}
            </p>
          </div>

          <Link
            href="/shop"
            className="group/btn inline-flex items-center gap-1.5 self-start md:self-auto px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-orange-500 text-gray-900 hover:text-white dark:bg-[#242429] dark:hover:bg-orange-500 dark:text-white text-xs font-bold uppercase tracking-wider border border-gray-200 dark:border-white/10 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span>View All Games</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </Link>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, index) => {
            const fallbackItemUrl =
              DEFAULT_GAMES[index % DEFAULT_GAMES.length]?.image;
            const imageSrc = resolveImageSrc(item.image, fallbackItemUrl);

            return (
              <Link
                key={item.id}
                href={item.href}
                className="group relative flex flex-col rounded-2xl bg-white dark:bg-[#242429] border border-gray-200 dark:border-white/10 overflow-hidden shadow-xs hover:shadow-lg dark:hover:shadow-black/30 hover:-translate-y-1 hover:border-orange-500/60 transition-all duration-300 ease-out"
              >
                {/* Thumbnail */}
                <div className="relative h-44 w-full overflow-hidden bg-gray-100 dark:bg-[#1a1a1a]">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      onError={() => markImageUnavailable(imageSrc)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 will-change-transform"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950 via-gray-900 to-black p-4 text-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-200">
                        {item.title}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25 pointer-events-none" />

                  {/* Top Badge */}
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-xs border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-orange-400 transition-transform duration-200 group-hover:scale-105">
                    <Flame className="w-3 h-3" />
                    {item.tag}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex-1 flex flex-col justify-between p-4">
                  <div>
                    <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-300 uppercase tracking-wider">
                      {item.platform}
                    </div>
                    <h3 className="text-base font-bold text-[#0f172a] dark:text-white mt-1 line-clamp-1 group-hover:text-orange-500 dark:group-hover:text-orange-400 transition-colors duration-200">
                      {item.title}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200 dark:border-white/10 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-black text-[#0f172a] dark:text-white">
                        {item.price}
                      </span>
                      {item.oldPrice && (
                        <span className="text-xs text-gray-400 dark:text-gray-500 line-through">
                          {item.oldPrice}
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Instant
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}