"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getCouponOfTheDay,
  getStorePromotions,
  type StorePromotion,
} from "@/services/promotionService";
import {
  Gamepad2,
  Zap,
  ShieldCheck,
  Gift,
  ArrowRight,
  Flame,
  Trophy,
  Check,
  Copy,
} from "lucide-react";

interface GamingCtaBannerProps {
  badgeText?: string;
  title?: string;
  highlightText?: string;
  description?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  promoCode?: string;
}

export default function GamingCtaBanner({
  badgeText = "GAMERS BD EXCLUSIVE PASS",
  title = "Level Up Your",
  highlightText = "Gaming Arsenal",
  description = "Instant digital game keys, wallet top-ups, and pro gaming gear at unbeatable BD prices. Join 50,000+ Bangladeshi gamers getting instant delivery 24/7.",
  primaryCtaText = "Explore Top Deals",
  primaryCtaHref = "/shop",
  secondaryCtaText = "Instant Top-Up",
  secondaryCtaHref = "/contact",
  promoCode = "GAMERSBD20",
}: GamingCtaBannerProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [campaign, setCampaign] = useState<StorePromotion | null>(null);
  const [activeCouponCode, setActiveCouponCode] = useState(promoCode);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getStorePromotions(controller.signal),
      getCouponOfTheDay(controller.signal).catch(() => null),
    ])
      .then(([promotions, coupon]) => {
        const gamingCampaign =
          promotions.find(
            (promotion) =>
              promotion.isActive &&
              promotion.zone === "Gaming" &&
              (promotion.isFlashDeal || promotion.featured),
          ) ||
          promotions.find(
            (promotion) =>
              promotion.isActive && promotion.zone === "Gaming",
          );
        setCampaign(gamingCampaign || null);
        setActiveCouponCode(coupon?.code || promoCode);
      })
      .catch(() => {
        setCampaign(null);
        setActiveCouponCode(promoCode);
      });
    return () => controller.abort();
  }, [promoCode]);

  const dynamicContent = useMemo(() => {
    if (!campaign) {
      return {
        badgeText,
        title,
        highlightText,
        description,
        primaryCtaText,
        primaryCtaHref,
        secondaryCtaText,
        secondaryCtaHref,
        promoCode: activeCouponCode,
      };
    }

    const words = campaign.title.trim().split(/\s+/);
    const splitAt = Math.max(1, Math.ceil(words.length / 2));
    return {
      badgeText: campaign.bigBadge || campaign.offerType,
      title: words.slice(0, splitAt).join(" "),
      highlightText: words.slice(splitAt).join(" ") || campaign.offerType,
      description: campaign.summary || campaign.description || description,
      primaryCtaText: "Explore Campaign",
      primaryCtaHref: `/promotions/${campaign.slug}`,
      secondaryCtaText,
      secondaryCtaHref,
      promoCode: campaign.couponCode || activeCouponCode,
    };
  }, [
    activeCouponCode,
    badgeText,
    campaign,
    description,
    highlightText,
    primaryCtaHref,
    primaryCtaText,
    secondaryCtaHref,
    secondaryCtaText,
    title,
  ]);

  const handleCopyCode = async () => {
    if (!dynamicContent.promoCode) return;
    try {
      await navigator.clipboard.writeText(dynamicContent.promoCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be unavailable; ignore silently.
    }
  };

  return (
    <section className="bg-slate-50 py-12 transition-colors duration-300 dark:bg-[#1a1a1a]">
      <div className="px-5 mx-auto max-w-7xl">
        <div className="group/banner relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-orange-50/40 to-purple-50/50 text-slate-900 shadow-lg transition-all duration-300 hover:border-orange-400/70 dark:border-white/10 dark:bg-zinc-950 dark:bg-none dark:text-white dark:shadow-xl dark:hover:border-orange-500/40">
          {/* Ambient Glow Effects */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-orange-400/20 blur-3xl transition-transform duration-700 ease-out group-hover/banner:scale-110 dark:bg-orange-500/20" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl transition-transform duration-700 ease-out group-hover/banner:scale-110 dark:bg-purple-600/20" />
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-br from-orange-500/10 via-transparent to-purple-600/10 dark:block" />

          {/* Subtle Cyber Grid Pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
            {/* Left Content */}
            <div className="space-y-5 lg:col-span-7">
              {/* Top Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1.5 transition-transform duration-200 hover:scale-[1.02] dark:border-orange-500/35 dark:bg-orange-500/15">
                <Flame className="h-3.5 w-3.5 animate-pulse text-orange-600 dark:text-orange-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
                  {dynamicContent.badgeText}
                </span>
              </div>

              {/* Headline */}
              <h2 className="font-lato text-3xl font-black leading-[1.15] tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                {dynamicContent.title}{" "}
                <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-purple-600 bg-clip-text text-transparent dark:from-orange-400 dark:via-amber-300 dark:to-purple-400">
                  {dynamicContent.highlightText}
                </span>
              </h2>

              {/* Description */}
              <p className="max-w-2xl font-inter text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-200">
                {dynamicContent.description}
              </p>

              {/* Trust Highlights */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-slate-700 dark:text-zinc-200">
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <Zap className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" />
                  <span>Instant Key &amp; Top-Up Delivery</span>
                </div>
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>100% Official &amp; Verified</span>
                </div>
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <Trophy className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-400" />
                  <span>bKash / Nagad / Card Supported</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  href={dynamicContent.primaryCtaHref}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-orange-400 hover:to-orange-500 active:scale-[0.98]"
                >
                  <Gamepad2 className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
                  <span>{dynamicContent.primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  href={dynamicContent.secondaryCtaHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:shadow-none dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
                >
                  <span>{dynamicContent.secondaryCtaText}</span>
                </Link>
              </div>
            </div>

            {/* Right Visual / Offer Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-xs transition-all duration-300 hover:border-slate-300 dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-none dark:backdrop-blur-none dark:hover:border-zinc-700">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
                    <Gift className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    {campaign?.offerType || "Weekend Loot Drop"}
                  </span>
                  <span className="rounded-full border border-emerald-600/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-black text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300">
                    LIVE NOW
                  </span>
                </div>

                {/* Popular Categories Mini Grid */}
                <div className="mb-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/70 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-orange-500/40">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {campaign?.zone || "PC & Console"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                      {campaign?.title || "Steam / PSN / Xbox"}
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                      {campaign?.bigBadge || "Up to 45% OFF"}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400/70 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-purple-500/40">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {campaign?.zone || "Mobile & Live"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                      {campaign?.summary || "Valorant / PUBG / FF"}
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-purple-700 dark:text-purple-400">
                      {campaign?.couponCode ? `Code ${campaign.couponCode}` : "Auto Top-Up 24/7"}
                    </div>
                  </div>
                </div>

                {/* Promo Strip */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-orange-500/25 bg-gradient-to-r from-orange-500/10 to-purple-500/10 px-4 py-3 dark:border-orange-500/30 dark:bg-zinc-950 dark:bg-none">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="group/code cursor-pointer text-left focus:outline-none"
                    title="Copy promo code"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                      <span>{campaign ? "Campaign Bonus Code" : "First Order Bonus Code"}</span>
                      {copiedCode ? (
                        <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-500 transition-colors group-hover/code:text-orange-600 dark:text-zinc-400 dark:group-hover/code:text-orange-300" />
                      )}
                    </div>
                    <div className="font-mono text-base font-black tracking-widest text-slate-900 dark:text-white">
                      {copiedCode ? "COPIED!" : dynamicContent.promoCode}
                    </div>
                  </button>
                  <Link
                    href={dynamicContent.primaryCtaHref}
                    className="shrink-0 rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm transition-all duration-200 hover:scale-[1.03] hover:bg-orange-500 active:scale-[0.98] dark:bg-orange-500 dark:hover:bg-orange-400"
                  >
                    Claim Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
