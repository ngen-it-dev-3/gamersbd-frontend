"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

interface PromoCardItem {
  id: string;
  brandPrimary: string;
  brandSecondary?: string;
  badgeText?: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  href: string;
  accent: "purple" | "blue";
}

const PROMO_ITEMS: PromoCardItem[] = [
  {
    id: "fortnite-among-us",
    brandPrimary: "FORTNITE",
    badgeText: "EPIC PACK",
    title: "Among Us x Fortnite",
    description:
      "Get an Among Us-themed Fortnite Back Bling and Emote with select bundle unlocks.",
    imageUrl:
      "/images/images-22.jpg",
    imageAlt: "Among Us x Fortnite promotional crossover banner",
    href: "/shop",
    accent: "purple",
  },
  {
    id: "rogue-company",
    brandPrimary: "ROGUE",
    brandSecondary: "COMPANY",
    title: "Free Unlock",
    description:
      "Receive a Rogue (Phantom), weapon wrap, and 20,000 XP for free on eligible packs.",
    imageUrl:
      "/images/images545544.jpg",
    imageAlt: "Rogue Company free unlock promotional banner",
    href: "/shop",
    accent: "blue",
  },
];

const ACCENT_STYLES = {
  purple: {
    brand: "text-purple-400 dark:text-purple-600",
    badge:
      "bg-purple-500/15 text-purple-300 border-purple-500/30 dark:bg-purple-100 dark:text-purple-700 dark:border-purple-200",
    link: "text-purple-400 hover:text-purple-300 dark:text-purple-600 dark:hover:text-purple-700",
    borderHover: "hover:border-purple-500/40 dark:hover:border-purple-300",
  },
  blue: {
    brand: "text-sky-400 dark:text-sky-600",
    badge:
      "bg-sky-500/15 text-sky-300 border-sky-500/30 dark:bg-sky-100 dark:text-sky-700 dark:border-sky-200",
    link: "text-sky-400 hover:text-sky-300 dark:text-sky-600 dark:hover:text-sky-700",
    borderHover: "hover:border-sky-500/40 dark:hover:border-sky-300",
  },
};

export default function PromotionalSectionMinimal() {
  return (
    <section className="py-12 px-4 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {PROMO_ITEMS.map((item) => {
            const styles = ACCENT_STYLES[item.accent];

            return (
              <article
                key={item.id}
                className={`group flex flex-col justify-between rounded-2xl bg-[#222226] dark:bg-gray-50 border border-white/10 dark:border-gray-200 ${styles.borderHover} p-5 sm:p-6 shadow-lg transition-colors duration-200`}
              >
                <div>
                  {/* Brand Header */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-2xl sm:text-3xl font-black tracking-tight font-lato ${styles.brand}`}
                      >
                        {item.brandPrimary}
                      </span>
                      {item.brandSecondary && (
                        <span className="text-base sm:text-lg font-semibold tracking-wider text-gray-400 dark:text-gray-600 uppercase">
                          {item.brandSecondary}
                        </span>
                      )}
                    </div>

                    {item.badgeText && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${styles.badge}`}
                      >
                        <Sparkles className="w-3 h-3" />
                        {item.badgeText}
                      </span>
                    )}
                  </div>

                  {/* Banner Image */}
                  <Link
                    href={item.href}
                    className="block relative aspect-video w-full rounded-xl overflow-hidden bg-gray-900 border border-white/5 dark:border-gray-200"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
                    />
                  </Link>

                  {/* Title & Description */}
                  <h3 className="text-xl sm:text-2xl font-bold font-inter text-white dark:text-gray-900 mt-5 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 dark:text-gray-600 leading-relaxed mb-5">
                    {item.description}
                  </p>
                </div>

                {/* Action Link */}
                <div>
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-all duration-200 group-hover:gap-2.5 ${styles.link}`}
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}