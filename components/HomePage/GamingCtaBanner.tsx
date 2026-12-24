"use client";

import React, { useState } from "react";
import Link from "next/link";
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

  const handleCopyCode = async () => {
    if (!promoCode) return;
    try {
      await navigator.clipboard.writeText(promoCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be unavailable; ignore silently.
    }
  };

  return (
    <section className="bg-white dark:bg-[#1a1a1a] py-12 px-4 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="group/banner relative overflow-hidden rounded-3xl bg-zinc-950 text-white border border-zinc-800 dark:border-white/10 shadow-xl transition-all duration-300 hover:border-orange-500/40">
          {/* Ambient Glow Effects */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl transition-transform duration-700 ease-out group-hover/banner:scale-110" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl transition-transform duration-700 ease-out group-hover/banner:scale-110" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-purple-600/10" />

          {/* Subtle Cyber Grid Pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
            {/* Left Content */}
            <div className="space-y-5 lg:col-span-7">
              {/* Top Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/35 bg-orange-500/15 px-3.5 py-1.5 transition-transform duration-200 hover:scale-[1.02]">
                <Flame className="h-3.5 w-3.5 animate-pulse text-orange-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                  {badgeText}
                </span>
              </div>

              {/* Headline */}
              <h2 className="font-lato text-3xl font-black leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {title}{" "}
                <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 bg-clip-text text-transparent">
                  {highlightText}
                </span>
              </h2>

              {/* Description */}
              <p className="max-w-2xl font-inter text-sm leading-relaxed text-zinc-200 sm:text-base">
                {description}
              </p>

              {/* Trust Highlights */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-zinc-200">
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <Zap className="h-4 w-4 shrink-0 text-orange-400" />
                  <span>Instant Key &amp; Top-Up Delivery</span>
                </div>
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>100% Official &amp; Verified</span>
                </div>
                <div className="flex items-center gap-1.5 transition-transform duration-200 hover:translate-x-0.5">
                  <Trophy className="h-4 w-4 shrink-0 text-purple-400" />
                  <span>bKash / Nagad / Card Supported</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  href={primaryCtaHref}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-orange-400 hover:to-orange-500 active:scale-[0.98]"
                >
                  <Gamepad2 className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
                  <span>{primaryCtaText}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  href={secondaryCtaHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-500 hover:bg-zinc-800 active:scale-[0.98]"
                >
                  <span>{secondaryCtaText}</span>
                </Link>
              </div>
            </div>

            {/* Right Visual / Offer Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6 transition-all duration-300 hover:border-zinc-700">
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
                    <Gift className="h-4 w-4 text-orange-400" />
                    Weekend Loot Drop
                  </span>
                  <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-black text-emerald-300">
                    LIVE NOW
                  </span>
                </div>

                {/* Popular Categories Mini Grid */}
                <div className="mb-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/40">
                    <div className="text-xs text-zinc-400">PC &amp; Console</div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      Steam / PSN / Xbox
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-orange-400">
                      Up to 45% OFF
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-500/40">
                    <div className="text-xs text-zinc-400">Mobile &amp; Live</div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      Valorant / PUBG / FF
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-purple-400">
                      Auto Top-Up 24/7
                    </div>
                  </div>
                </div>

                {/* Promo Strip */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-orange-500/30 bg-zinc-950 px-4 py-3">
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="group/code cursor-pointer text-left focus:outline-none"
                    title="Copy promo code"
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                      <span>First Order Bonus Code</span>
                      {copiedCode ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-zinc-400 transition-colors group-hover/code:text-orange-300" />
                      )}
                    </div>
                    <div className="font-mono text-base font-black tracking-widest text-white">
                      {copiedCode ? "COPIED!" : promoCode}
                    </div>
                  </button>
                  <Link
                    href={primaryCtaHref}
                    className="shrink-0 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm transition-all duration-200 hover:scale-[1.03] hover:bg-orange-400 active:scale-[0.98]"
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
