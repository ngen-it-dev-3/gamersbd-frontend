"use client";

import React from "react";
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

const DEFAULT_GAMES: FeaturedGameItem[] = [
  {
    id: "cyber-odyssey",
    title: "Cyber Odyssey: Phantom Edition",
    platform: "PC / Steam Key",
    tag: "HOT RELEASE",
    price: "$34.99",
    oldPrice: "$59.99",
    image: "https://picsum.photos/seed/gamersbd-1/640/400",
    href: "/search?q=Cyber%20Odyssey",
  },
  {
    id: "valor-points",
    title: "Valor Points (VP) Instant Pack",
    platform: "Riot / Global Code",
    tag: "INSTANT DELIVERY",
    price: "$19.99",
    oldPrice: "$24.99",
    image: "https://picsum.photos/seed/gamersbd-2/640/400",
    href: "/search?q=Valor%20Points",
  },
  {
    id: "psn-wallet",
    title: "PlayStation Store $50 Gift Card",
    platform: "PS4 / PS5 Wallet",
    tag: "TOP PICK",
    price: "$48.50",
    oldPrice: "$50.00",
    image: "https://picsum.photos/seed/gamersbd-3/640/400",
    href: "/search?q=PlayStation%20Store%20Gift%20Card",
  },
  {
    id: "apex-legends-bundle",
    title: "Apex Legends Champion Pack",
    platform: "EA / Steam / Console",
    tag: "BUNDLE DEAL",
    price: "$14.99",
    oldPrice: "$29.99",
    image: "https://picsum.photos/seed/gamersbd-4/640/400",
    href: "/search?q=Apex%20Legends%20Champion%20Pack",
  },
];

export default function FeaturedGamesSection({
  sectionLabel = "DIGITAL KEYS & TOP-UPS",
  heading = "Trending Games & Gift Cards",
  subheading = "Grab official game codes, wallet cards, and in-game packs with instant delivery across Bangladesh.",
  items = DEFAULT_GAMES,
}: FeaturedGamesSectionProps) {
  return (
    <section className="bg-[#191919] dark:bg-white py-12 px-4 border-t border-white/5 dark:border-gray-200">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                {sectionLabel}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white dark:text-gray-900 tracking-tight font-lato">
              {heading}
            </h2>
            <p className="text-sm text-gray-400 dark:text-gray-600 mt-1.5 max-w-2xl font-inter">
              {subheading}
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-orange-500 text-white hover:text-white dark:bg-gray-900 text-xs font-bold uppercase tracking-wider border border-white/10 transition-colors"
          >
            <span>View All Games</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group relative flex flex-col rounded-2xl bg-[#222227] dark:bg-gray-50 border border-white/10 dark:border-gray-200 overflow-hidden hover:border-orange-500/60 transition-colors duration-200"
            >
              {/* Thumbnail */}
              <div className="relative h-44 w-full overflow-hidden bg-gray-900">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#222227] via-transparent to-black/30 pointer-events-none" />

                {/* Top Badge */}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/75 border border-white/15 text-[10px] font-extrabold uppercase tracking-wider text-orange-400">
                  <Flame className="w-3 h-3" />
                  {item.tag}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex-1 flex flex-col justify-between p-4">
                <div>
                  <div className="text-[11px] font-semibold text-purple-300 dark:text-purple-700 uppercase tracking-wider">
                    {item.platform}
                  </div>
                  <h3 className="text-base font-bold text-white dark:text-gray-900 mt-1 line-clamp-1 group-hover:text-orange-400 transition-colors">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 dark:border-gray-200 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-white dark:text-gray-900">
                      {item.price}
                    </span>
                    {item.oldPrice && (
                      <span className="text-xs text-gray-500 line-through">
                        {item.oldPrice}
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Instant
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}