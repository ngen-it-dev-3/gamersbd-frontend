"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { homeSettingsService } from "@/services/homeSettings.service";
import { PromoCard } from "@/types/homeSettings.types";

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

const FALLBACK_PROMO_TWO_CARDS: PromoCard[] = [
  {
    _id: "fallback-promo-two-1",
    gameTitle: "CONSOLE & PC",
    badge: "Save 20%",
    badgeColor: "purple",
    heading: "Weekend Gaming & Gear Deals",
    description:
      "Save on controllers, headsets, desk mats, and accessories for your daily setup.",
    image: FALLBACK_PRODUCT_IMAGE,
    linkText: "Shop Now",
    linkUrl: "/offers/todays-deals",
    order: 1,
  },
  {
    _id: "fallback-promo-two-2",
    gameTitle: "STRENGTH & GYM",
    badge: "Top Pick",
    badgeColor: "purple",
    heading: "Everyday Fitness & Training Gear",
    description:
      "Durable gym essentials, resistance equipment, and workout accessories at great prices.",
    image: FALLBACK_PRODUCT_IMAGE,
    linkText: "Explore Gear",
    linkUrl: "/shop",
    order: 2,
  },
  {
    _id: "fallback-promo-two-3",
    gameTitle: "KIDS & SPORTS",
    badge: "New",
    badgeColor: "purple",
    heading: "Family Games & Active Sports",
    description:
      "Fun indoor games, kids' play favorites, and sports gear for weekend matches.",
    image: FALLBACK_PRODUCT_IMAGE,
    linkText: "View Offers",
    linkUrl: "/offers/bundles",
    order: 3,
  },
];

function PromoTwoCardItem({
  card,
  index,
  fallbackImage,
}: {
  card: PromoCard;
  index: number;
  fallbackImage: string;
}) {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedSecondary, setFailedSecondary] = useState(false);
  const [failedFinalFallback, setFailedFinalFallback] = useState(false);

  const primaryImage = card.image?.trim() || "";
  const secondaryImage = fallbackImage?.trim() || "";

  useEffect(() => {
    setFailedPrimary(false);
    setFailedSecondary(false);
    setFailedFinalFallback(false);
  }, [primaryImage, secondaryImage]);

  const href = card.linkUrl || "/shop";

  let activeSrc: string | null = null;
  if (primaryImage && !failedPrimary) {
    activeSrc = primaryImage;
  } else if (
    secondaryImage &&
    secondaryImage !== primaryImage &&
    !failedSecondary
  ) {
    activeSrc = secondaryImage;
  } else if (
    FALLBACK_PRODUCT_IMAGE !== primaryImage &&
    FALLBACK_PRODUCT_IMAGE !== secondaryImage &&
    !failedFinalFallback
  ) {
    activeSrc = FALLBACK_PRODUCT_IMAGE;
  }

  const handleImageError = () => {
    if (primaryImage && !failedPrimary) {
      setFailedPrimary(true);
    } else if (
      secondaryImage &&
      secondaryImage !== primaryImage &&
      !failedSecondary
    ) {
      setFailedSecondary(true);
    } else if (!failedFinalFallback) {
      setFailedFinalFallback(true);
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white text-[#0f172a] p-5 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-purple-500/50 hover:shadow-xl dark:border-white/10 dark:bg-[#242429] dark:text-[#f8fafc] dark:hover:border-purple-400/50 dark:hover:shadow-black/35">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xl sm:text-2xl font-bold text-purple-600 transition-colors duration-200 group-hover:text-purple-500 dark:text-purple-400 dark:group-hover:text-purple-300">
            {card.gameTitle}
          </span>
          {card.badge && (
            <span className="rounded-md border border-purple-500/20 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 transition-transform duration-200 group-hover:scale-105 dark:border-purple-400/25 dark:bg-purple-500/15 dark:text-purple-300">
              {card.badge}
            </span>
          )}
        </div>

        <Link
          href={href}
          className="block overflow-hidden rounded-xl bg-gray-100 dark:bg-[#1a1a1a] border border-gray-200/80 dark:border-white/5"
        >
          {activeSrc ? (
            <img
              src={activeSrc}
              alt={card.gameTitle || card.heading}
              loading="lazy"
              decoding="async"
              onError={handleImageError}
              className="w-full aspect-video object-cover transition-transform duration-500 ease-out group-hover:scale-105 will-change-transform"
            />
          ) : (
            <div className="flex w-full aspect-video items-center justify-center bg-gradient-to-br from-purple-950 via-gray-900 to-black p-4 text-center">
              <span className="text-sm font-bold uppercase tracking-wider text-purple-200">
                {card.heading || card.gameTitle || `Offer #${index + 1}`}
              </span>
            </div>
          )}
        </Link>

        <h3 className="pt-4 text-xl sm:text-2xl font-bold text-[#0f172a] transition-colors duration-200 group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
          {card.heading}
        </h3>
        <p className="mb-4 mt-2 text-sm sm:text-base leading-relaxed text-[#475569] transition-colors duration-200 dark:text-gray-300">
          {card.description}
        </p>
      </div>

      <Link
        href={href}
        className="inline-flex items-center gap-1.5 font-semibold text-purple-600 transition-all duration-200 hover:gap-2.5 dark:text-purple-400"
      >
        <span>{card.linkText || "Learn More"}</span>
        <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </article>
  );
}

const PromotionalSectionTwo = () => {
  const [cards, setCards] = useState<PromoCard[]>([]);
  const [title, setTitle] = useState("More Offers");
  const [enabled, setEnabled] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    homeSettingsService
      .getSettings()
      .then((settings) => {
        setCards(settings.promotionalSectionTwo.cards || []);
        setTitle(settings.promotionalSectionTwo.title || "More Offers");
        setEnabled(settings.promotionalSectionTwo.enabled !== false);
      })
      .catch((error) => {
        console.error("Failed to load second promotional section:", error);
      })
      .finally(() => {
        setLoaded(true);
      });
  }, []);

  if (!enabled) return null;

  const displayCards =
    cards.length > 0 ? cards : loaded ? FALLBACK_PROMO_TWO_CARDS : [];

  if (displayCards.length === 0) return null;

  return (
    <section className="py-12 pt-8 px-4 bg-white text-[#0f172a] transition-colors duration-300 dark:bg-[#1a1a1a] dark:text-[#f8fafc]">
      <div className="max-w-7xl mx-auto">
        <h2 className="mb-6 text-2xl sm:text-3xl font-bold tracking-tight text-[#0f172a] transition-colors duration-200 dark:text-white">
          {title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCards.map((card, index) => (
            <PromoTwoCardItem
              key={card._id || `${card.gameTitle}-${index}`}
              card={card}
              index={index}
              fallbackImage={
                FALLBACK_PROMO_TWO_CARDS[
                  index % FALLBACK_PROMO_TWO_CARDS.length
                ].image
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromotionalSectionTwo;