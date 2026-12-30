"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { copyText, type PageTheme } from "./types";
import type { StoreCoupon } from "@/services/promotionService";

interface PromotionsEditorialBlocksProps {
  dark: boolean;
  theme: PageTheme;
  coupon?: StoreCoupon | null;
}

export function PromotionsEditorialBlocks({ dark, theme: T, coupon }: PromotionsEditorialBlocksProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const bonusCode = coupon?.code || "";

  const handleCopyCode = async () => {
    if (!bonusCode) return;
    const ok = await copyText(bonusCode);
    if (ok) {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  return (
    <div className="flex flex-col gap-9">
      {/* 1. Left Side Image + Right Side Content */}
      <section
        className="grid overflow-hidden rounded-[28px] border lg:grid-cols-12"
        style={{
          backgroundColor: T.cardBg,
          borderColor: T.cardBorder,
        }}
      >
        <div className="relative min-h-[280px] lg:col-span-6 lg:min-h-[380px]">
          <img
            src="/banners/sports.jpeg"
            alt="Sports and active gear lineup"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,12,16,0.08) 0%, rgba(10,12,16,0.55) 100%)",
            }}
          />
          <span
            className="absolute bottom-4 left-4 rounded-full px-3 py-1 text-xs font-bold tracking-wider"
            style={{
              backgroundColor: dark ? "#14301f" : "#ffffff",
              color: dark ? "#34d27b" : "#15803d",
            }}
          >
            CURATED PICKS
          </span>
        </div>

        <div className="flex flex-col justify-center gap-4 p-7 sm:p-10 lg:col-span-6">
          <div
            className="text-xs font-bold tracking-[0.14em]"
            style={{ color: dark ? "#34d27b" : "#15803d" }}
          >
            SEASONAL SPOTLIGHT
          </div>

          <h2
            className="font-['Space_Grotesk'] text-3xl font-bold leading-[1.1] sm:text-[40px]"
            style={{ color: T.pageText }}
          >
            Built for match day, training &amp; weekend play.
          </h2>

          <p className="text-sm leading-relaxed sm:text-base" style={{ color: T.muted }}>
            Pair clearance jerseys, training accessories, and bundle kits without paying full
            retail. Every deal is grouped by zone so you can grab what fits your setup fast.
          </p>

          <ul className="my-1 flex flex-col gap-2 text-sm" style={{ color: T.pageText }}>
            <li className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: dark ? "#34d27b" : "#15803d" }}
              />
              Up to 40% off last-season clearance stock
            </li>
            <li className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: dark ? "#ffc93c" : "#b45309" }}
              />
              Instant promo codes &amp; buy-get-free bundles
            </li>
          </ul>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/promotions"
              className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold no-underline transition hover:brightness-110 active:scale-[0.98]"
              style={{
                backgroundColor: dark ? "#f5f5f5" : "#111827",
                color: dark ? "#111111" : "#ffffff",
              }}
            >
              <span>Explore zone deals</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Call To Action Banner */}
      <section
        className="relative overflow-hidden rounded-[28px] border p-7 sm:p-10"
        style={{
          background: dark
            ? "linear-gradient(125deg, #1b1630 0%, #121216 55%, #241b12 100%)"
            : "linear-gradient(125deg, #fffbeb 0%, #f8fafc 55%, #f5f3ff 100%)",
          borderColor: T.cardBorder,
        }}
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wider"
              style={{
                backgroundColor: dark ? "rgba(255,201,60,0.14)" : "rgba(180,83,9,0.1)",
                color: dark ? "#ffc93c" : "#b45309",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              LIMITED MEMBER BONUS
            </div>
            <h2
              className="mt-3 font-['Space_Grotesk'] text-2xl font-bold leading-tight sm:text-[32px]"
              style={{ color: T.pageText }}
            >
              Stack your cart with extra savings before stock runs out.
            </h2>
            <p className="mt-2 text-sm sm:text-base" style={{ color: T.muted }}>
              Use code <strong style={{ color: T.pageText }}>{bonusCode || "—"}</strong> on eligible
              promo items during checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed px-4 font-['Space_Grotesk'] text-sm font-bold tracking-wider transition hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: T.inputBg,
                borderColor: dark ? "#ffc93c" : "#b45309",
                color: T.pageText,
              }}
            >
              {copiedCode ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{bonusCode || "NO ACTIVE COUPON"}</span>
                </>
              )}
            </button>

            <Link
              href="/promotions"
              className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold no-underline transition hover:brightness-110 active:scale-[0.98]"
              style={{
                backgroundColor: dark ? "#ffc93c" : "#111827",
                color: dark ? "#111111" : "#ffffff",
              }}
            >
              <span>Browse all offers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Static Highlights Row */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Sparkles,
            title: "Verified Daily Offers",
            desc: "Flash deals, bundles, and festival drops updated across all zones.",
          },
          {
            icon: Truck,
            title: "Fast Zone Dispatch",
            desc: "Quick order processing so time-sensitive deals reach you on schedule.",
          },
          {
            icon: ShieldCheck,
            title: "Genuine Gear & Codes",
            desc: "Authentic products and clear discount terms with zero hidden catches.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex flex-col gap-2.5 rounded-2xl border p-6"
            style={{
              backgroundColor: T.subBg,
              borderColor: T.cardBorder,
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: dark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)",
                color: dark ? "#ffc93c" : "#111827",
              }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h3
              className="font-['Space_Grotesk'] text-lg font-bold"
              style={{ color: T.pageText }}
            >
              {title}
            </h3>
            <p className="text-xs leading-relaxed sm:text-sm" style={{ color: T.muted }}>
              {desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
