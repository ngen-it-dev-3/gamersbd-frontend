"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { homeSettingsService } from "@/services/homeSettings.service";
import { PromoCard } from "@/types/homeSettings.types";

const PromotionalSectionTwo = () => {
  const [cards, setCards] = useState<PromoCard[]>([]);
  const [title, setTitle] = useState("More Offers");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    homeSettingsService.getSettings().then((settings) => {
      setCards(settings.promotionalSectionTwo.cards || []);
      setTitle(settings.promotionalSectionTwo.title || "More Offers");
      setEnabled(settings.promotionalSectionTwo.enabled !== false);
    }).catch((error) => {
      console.error("Failed to load second promotional section:", error);
    });
  }, []);

  if (!enabled || cards.length === 0) return null;

  return (
    <section className="py-12 pt-8 bg-[#1a1a1a] dark:bg-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <h2 className="mb-6 text-3xl font-bold text-white dark:text-gray-900">
          {title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <article
              key={card._id || `${card.gameTitle}-${index}`}
              className="rounded-2xl border border-white/10 bg-[#222226] p-5 shadow-lg dark:border-gray-200 dark:bg-gray-50"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-2xl font-bold text-purple-400 dark:text-purple-600">
                  {card.gameTitle}
                </span>
                {card.badge && (
                  <span className="rounded bg-purple-500/15 px-2 py-1 text-xs text-purple-300 dark:bg-purple-100 dark:text-purple-700">
                    {card.badge}
                  </span>
                )}
              </div>
              <Link href={card.linkUrl || "/shop"} className="block overflow-hidden rounded-xl">
                <img
                  src={card.image || "/placeholder.png"}
                  alt={card.gameTitle || card.heading}
                  loading="lazy"
                  className="w-full aspect-video object-cover transition-transform duration-300 hover:scale-105"
                />
              </Link>
              <h3 className="pt-4 text-2xl font-bold text-white dark:text-gray-900">
                {card.heading}
              </h3>
              <p className="mb-4 mt-2 text-gray-300 dark:text-gray-600">
                {card.description}
              </p>
              <Link
                href={card.linkUrl || "/shop"}
                className="flex items-center gap-1 font-medium text-purple-400 transition-all hover:gap-2 dark:text-purple-600"
              >
                {card.linkText || "Learn More"}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromotionalSectionTwo;
