"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Gamepad2, Sparkles } from "lucide-react";
import { homeSettingsService } from "@/services/homeSettings.service";
import { PromoCard } from "@/types/homeSettings.types";

const THEMES = {
  purple: {
    pill: "border-fuchsia-400/35 bg-fuchsia-500/20 text-fuchsia-200 dark:border-fuchsia-300 dark:bg-fuchsia-100 dark:text-fuchsia-800",
    glow: "hover:border-fuchsia-400/60 hover:shadow-fuchsia-950/40 dark:hover:border-fuchsia-400 dark:hover:shadow-fuchsia-500/15",
    cta: "bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-md shadow-fuchsia-600/25 hover:from-fuchsia-500 hover:to-purple-500",
    fallbackBg: "from-purple-950 via-fuchsia-950 to-slate-950",
    accentText: "text-fuchsia-300",
  },
  blue: {
    pill: "border-cyan-400/35 bg-cyan-500/20 text-cyan-200 dark:border-sky-300 dark:bg-sky-100 dark:text-sky-800",
    glow: "hover:border-cyan-400/60 hover:shadow-cyan-950/40 dark:hover:border-sky-400 dark:hover:shadow-sky-500/15",
    cta: "bg-gradient-to-r from-cyan-600 to-sky-600 text-white shadow-md shadow-cyan-600/25 hover:from-cyan-500 hover:to-sky-500",
    fallbackBg: "from-sky-950 via-cyan-950 to-slate-950",
    accentText: "text-cyan-300",
  },
};

function PromoCardItem({
  item,
  index,
}: {
  item: PromoCard;
  index: number;
}) {
  const [imgError, setImgError] = useState(false);

  const variant: "blue" | "purple" = item.badgeColor
    ?.toLowerCase()
    .includes("blue")
    ? "blue"
    : "purple";
  const theme = THEMES[variant];
  const href = item.linkUrl || "/shop";
  const hasImage = Boolean(item.image && item.image.trim()) && !imgError;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#222227] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-200 dark:bg-[#fff] ${theme.glow}`}
    >
      {/* Visual Poster Stage */}
      <Link
        href={href}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-950"
      >
        {hasImage ? (
          <img
            src={item.image}
            alt={item.heading || item.gameTitle || "Featured offer"}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${theme.fallbackBg} p-6 text-center`}
          >
            <Gamepad2 className={`mb-2 h-10 w-10 ${theme.accentText}`} />
            <span className="text-lg font-black tracking-wide text-white">
              {item.gameTitle || "FEATURED DROP"}
            </span>
          </div>
        )}

        {/* Readability Gradient Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/55"
        />

        {/* Top Bar inside Poster */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1 text-xs font-extrabold tracking-wide text-white backdrop-blur-md">
            <span className="text-slate-400">
              #{String(index + 1).padStart(2, "0")}
            </span>
            <span>{item.gameTitle}</span>
          </span>

          {item.badge && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider backdrop-blur-md ${theme.pill}`}
            >
              <Sparkles className="h-3 w-3" />
              {item.badge}
            </span>
          )}
        </div>

        {/* Bottom Caption Overlay */}
        <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
          <h3 className="text-xl font-black leading-snug tracking-tight text-white sm:text-2xl">
            {item.heading}
          </h3>
        </div>
      </Link>

      {/* Content & CTA Footer */}
      <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-slate-300 dark:text-slate-600">
          {item.description}
        </p>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4 dark:border-slate-100">
          <Link
            href={href}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold tracking-wide transition-all duration-200 sm:text-sm ${theme.cta}`}
          >
            <span>{item.linkText || "Learn More"}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Exclusive
          </span>
        </div>
      </div>
    </article>
  );
}

export default function PromotionalSectionMinimal() {
  const [cards, setCards] = useState<PromoCard[]>([]);
  const [title, setTitle] = useState("Featured Offers");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    homeSettingsService
      .getSettings()
      .then((settings) => {
        setCards(settings.promotionalSection.cards || []);
        setTitle(settings.promotionalSection.title || "Featured Offers");
        setEnabled(settings.promotionalSection.enabled !== false);
      })
      .catch((error) => {
        console.error("Failed to load promotional section:", error);
      });
  }, []);

  if (!enabled || cards.length === 0) return null;

  return (
    <section className="bg-[#191919] px-4 py-12 transition-colors duration-200 dark:bg-[#fff] sm:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Header Row */}
        <div className="mb-8 flex flex-col gap-2 border-b border-white/10 pb-5 dark:border-slate-200 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-400 dark:bg-orange-500/10 dark:text-orange-600">
              <Flame className="h-3.5 w-3.5" />
              Spotlight Picks
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-white dark:text-slate-900 sm:text-3xl">
              {title}
            </h2>
          </div>

          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 sm:text-sm">
            Curated drops, bundles &amp; limited-time perks
          </p>
        </div>

        {/* Poster Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((item, index) => (
            <PromoCardItem
              key={item._id || `${item.gameTitle}-${index}`}
              item={item}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}