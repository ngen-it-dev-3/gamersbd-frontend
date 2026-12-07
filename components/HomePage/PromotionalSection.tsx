"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { homeSettingsService } from "@/services/homeSettings.service";
import { PromoCard } from "@/types/homeSettings.types";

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
  const [cards, setCards] = useState<PromoCard[]>([]);
  const [title, setTitle] = useState("Featured Offers");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    homeSettingsService.getSettings().then((settings) => {
      setCards(settings.promotionalSection.cards || []);
      setTitle(settings.promotionalSection.title || "Featured Offers");
      setEnabled(settings.promotionalSection.enabled !== false);
    }).catch((error) => {
      console.error("Failed to load promotional section:", error);
    });
  }, []);

  if (!enabled || cards.length === 0) return null;

  return (
    <section className="py-12 px-4 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        <h2 className="mb-6 text-3xl font-bold text-white dark:text-gray-900">
          {title}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {cards.map((item, index) => {
            const accent: "blue" | "purple" = item.badgeColor?.toLowerCase().includes("blue") ? "blue" : "purple";
            const styles = ACCENT_STYLES[accent];

            return (
              <article
                key={item._id || `${item.gameTitle}-${index}`}
                className={`group flex flex-col justify-between rounded-2xl bg-[#222226] dark:bg-gray-50 border border-white/10 dark:border-gray-200 ${styles.borderHover} p-5 sm:p-6 shadow-lg transition-colors duration-200`}
              >
                <div>
                  {/* Brand Header */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-2xl sm:text-3xl font-black tracking-tight font-lato ${styles.brand}`}
                      >
                        {item.gameTitle}
                      </span>
                    </div>

                    {item.badge && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${styles.badge}`}
                      >
                        <Sparkles className="w-3 h-3" />
                        {item.badge}
                      </span>
                    )}
                  </div>

                  {/* Banner Image */}
                  <Link
                    href={item.linkUrl || "/shop"}
                    className="block relative aspect-video w-full rounded-xl overflow-hidden bg-gray-900 border border-white/5 dark:border-gray-200"
                  >
                    <img
                      src={item.image}
                      alt={item.gameTitle || item.heading}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 will-change-transform"
                    />
                  </Link>

                  {/* Title & Description */}
                  <h3 className="text-xl sm:text-2xl font-bold font-inter text-white dark:text-gray-900 mt-5 mb-2">
                    {item.heading}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-300 dark:text-gray-600 leading-relaxed mb-5">
                    {item.description}
                  </p>
                </div>

                {/* Action Link */}
                <div>
                  <Link
                    href={item.linkUrl || "/shop"}
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-all duration-200 group-hover:gap-2.5 ${styles.link}`}
                  >
                    <span>{item.linkText || "Learn More"}</span>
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