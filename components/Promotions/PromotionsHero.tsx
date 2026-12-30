"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Flame, Ticket } from "lucide-react";
import { copyText, OFFERS, type PageTheme } from "./types";
import type { StoreCoupon } from "@/services/promotionService";
import type { Offer } from "./types";

interface PromotionsHeroProps {
  dark: boolean;
  theme: PageTheme;
  offers?: Offer[];
  coupon?: StoreCoupon | null;
}

const FESTIVAL_SLIDES = [
  {
    slug: "sports",
    label: "Sports",
    image: "/banners/sports.jpeg",
    pillBg: "#14301f",
    pillColor: "#34d27b",
  },
  {
    slug: "gym",
    label: "Gym",
    image: "/banners/gym.jpeg",
    pillBg: "#33190d",
    pillColor: "#ff7a3d",
  },
  {
    slug: "kids",
    label: "Kids",
    image: "/banners/kids-zone.jpeg",
    pillBg: "#332a0e",
    pillColor: "#ffc93c",
  },
  {
    slug: "gaming",
    label: "Gaming",
    image: "/banners/gaming.jpeg",
    pillBg: "#241c40",
    pillColor: "#b197fc",
  },
] as const;

const pad2 = (n: number) => String(Math.max(0, n)).padStart(2, "0");

export function PromotionsHero({ dark, theme: T, offers = OFFERS, coupon }: PromotionsHeroProps) {
  const [couponCopied, setCouponCopied] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 10);
  const flashDeal = offers.find((offer) => offer.type === "Flash deal");
  const couponCode = coupon?.code || "";
  const couponTitle = coupon?.title || "12% off your first kids order";
  const couponZone = coupon?.zone || "Kids";

  useEffect(() => {
    if (!flashDeal?.endsIn) return;
    const match = flashDeal.endsIn.match(/(\d+)h/i);
    if (match) setSecondsLeft(Number(match[1]) * 3600);
  }, [flashDeal?.endsIn]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % FESTIVAL_SLIDES.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const hours = pad2(Math.floor(secondsLeft / 3600));
  const minutes = pad2(Math.floor((secondsLeft % 3600) / 60));
  const seconds = pad2(secondsLeft % 60);

  const copyCoupon = async () => {
    if (couponCode && (await copyText(couponCode))) {
      setCouponCopied(true);
      window.setTimeout(() => setCouponCopied(false), 1800);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-[720px]">
          <div
            className="text-[13px] font-bold tracking-[0.16em]"
            style={{ color: dark ? "#ffc93c" : "#b45309" }}
          >
            OFFERS HUB
          </div>
          <h1 className="mt-2 font-['Space_Grotesk'] text-[56px] font-bold leading-[1.02]">
            Every deal, every zone.
          </h1>
          <p className="mt-3 text-[17px] leading-normal" style={{ color: T.muted }}>
            Promos, coupons, buy-and-get-free, stock clearance and festival offers from Sports, Gym,
            Kids and Gaming — in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div
            className="rounded-2xl border px-[18px] py-3"
            style={{ backgroundColor: T.cardBg, borderColor: T.cardBorder }}
          >
            <div className="font-['Space_Grotesk'] text-[28px] font-bold">{offers.length}</div>
            <div className="text-xs" style={{ color: T.muted }}>
              live offers
            </div>
          </div>
          <div
            className="rounded-2xl border px-[18px] py-3"
            style={{ backgroundColor: T.cardBg, borderColor: T.cardBorder }}
          >
            <div className="font-['Space_Grotesk'] text-[28px] font-bold">{offers.filter((offer) => offer.featured).length}</div>
            <div className="text-xs" style={{ color: T.muted }}>
              ending in 48h
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-5">
        {/* FESTIVAL OFFER with auto-sliding background images */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative box-border flex min-h-[440px] flex-[7_1_520px] flex-col gap-4 overflow-hidden rounded-[28px] p-10 text-white"
          style={{
            backgroundColor: "#0e1015",
            border: `1px solid ${T.cardBorder}`,
          }}
        >
          {FESTIVAL_SLIDES.map((slide, index) => {
            const isActive = index === activeSlide;
            return (
              <img
                key={slide.slug}
                src={slide.image}
                alt={`${slide.label} sale banner`}
                aria-hidden={!isActive}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${isActive ? "scale-100 opacity-75" : "scale-105 opacity-0"
                  }`}
              />
            );
          })}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg, rgba(9,11,16,0.88) 0%, rgba(9,11,16,0.62) 55%, rgba(9,11,16,0.38) 100%)",
            }}
          />

          <span className="relative z-10 self-start rounded-full bg-white px-3 py-1.5 text-xs font-bold tracking-[0.08em] text-[#111827]">
            FESTIVAL OFFER
          </span>

          <h2 className="relative z-10 m-0 max-w-[560px] font-['Space_Grotesk'] text-[64px] font-bold leading-none text-white">
            New Year 2027 Sale
          </h2>

          <p className="relative z-10 m-0 max-w-[480px] text-lg leading-normal text-white/85">
            Up to 30% off across all four zones. [Start date – End date]
          </p>

          <div className="flex-1" />

          <div className="relative z-10 flex flex-wrap items-center gap-2.5">
            {FESTIVAL_SLIDES.map((slide, index) => {
              const isCurrent = index === activeSlide;
              return (
                <button
                  key={slide.slug}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  className={`inline-flex h-11 cursor-pointer items-center rounded-full px-4 text-sm font-semibold transition hover:brightness-110 ${isCurrent ? "ring-2 ring-white/80" : "opacity-85 hover:opacity-100"
                    }`}
                  style={{ backgroundColor: slide.pillBg, color: slide.pillColor }}
                >
                  {slide.label}
                </button>
              );
            })}

            <div className="ml-1 hidden items-center gap-1.5 sm:flex">
              {FESTIVAL_SLIDES.map((slide, index) => (
                <button
                  key={slide.slug}
                  type="button"
                  aria-label={`Show ${slide.label} banner`}
                  onClick={() => setActiveSlide(index)}
                  className={`h-2 cursor-pointer rounded-full border-0 transition-all ${index === activeSlide ? "w-6 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                />
              ))}
            </div>

            <Link
              href="/shop?offers=1"
              className="ml-auto inline-flex h-12 items-center rounded-[14px] px-[22px] text-[15px] font-bold text-[#111111] no-underline shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: dark ? "#f5f5f5" : "#ffc93c" }}
            >
              Shop the sale →
            </Link>
          </div>
        </div>

        {/* Right column: modern Flash Deal + Coupon of the Day */}
        <div className="flex flex-[5_1_360px] flex-col gap-5">
          {/* Flash deal */}
          <div
            className="relative box-border flex flex-1 flex-col justify-between gap-4 overflow-hidden rounded-3xl p-6 transition-all duration-200"
            style={{
              background: dark
                ? "linear-gradient(145deg, rgba(44,32,82,0.95) 0%, rgba(22,16,44,0.98) 100%)"
                : "linear-gradient(145deg, #f8f6ff 0%, #ede9fe 100%)",
              border: `1px solid ${dark ? "rgba(177,151,252,0.45)" : "rgba(109,40,217,0.22)"}`,
              boxShadow: dark
                ? "0 14px 32px -14px rgba(0,0,0,0.75)"
                : "0 14px 28px -16px rgba(109,40,217,0.28)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.08em]"
                style={{
                  backgroundColor: dark ? "#b197fc" : "#6d28d9",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                FLASH DEAL
              </span>
              <span
                className="rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: dark ? "rgba(177,151,252,0.14)" : "rgba(109,40,217,0.08)",
                  color: dark ? "#cbb8ff" : "#5b21b6",
                }}
              >
                {flashDeal?.zone || "All zones"}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div
                className="font-['Space_Grotesk'] text-[28px] font-bold leading-[1.12] tracking-tight"
                style={{ color: dark ? "#f5f5f5" : "#0f172a" }}
              >
                {flashDeal?.title || "Live flash deal"}
              </div>
              <span
                className="shrink-0 rounded-xl px-2.5 py-1 font-['Space_Grotesk'] text-lg font-bold"
                style={{
                  backgroundColor: dark ? "rgba(177,151,252,0.18)" : "#ddd6fe",
                  color: dark ? "#c4b0ff" : "#5b21b6",
                }}
              >
                {flashDeal?.big || "Live"}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span
                className="text-xs font-medium uppercase tracking-[0.08em]"
                style={{ color: dark ? "#cfc6f2" : "#5b21b6" }}
              >
                Ends in
              </span>

              <div className="flex items-center gap-1.5">
                {[
                  { val: hours, unit: "HRS" },
                  { val: minutes, unit: "MIN" },
                  { val: seconds, unit: "SEC" },
                ].map((item, idx) => (
                  <div key={item.unit} className="flex items-center gap-1.5">
                    <div
                      className="flex flex-col items-center rounded-xl px-2.5 py-1.5"
                      style={{
                        backgroundColor: dark ? "rgba(15,11,30,0.82)" : "#ffffff",
                        border: `1px solid ${dark ? "rgba(177,151,252,0.25)" : "rgba(109,40,217,0.14)"
                          }`,
                      }}
                    >
                      <span
                        className="font-['Space_Grotesk'] text-lg font-bold leading-none"
                        style={{ color: dark ? "#f5f5f5" : "#4c1d95" }}
                      >
                        {item.val}
                      </span>
                      <span
                        className="mt-0.5 text-[9px] font-bold tracking-[0.08em]"
                        style={{ color: dark ? "#a999df" : "#7c3aed" }}
                      >
                        {item.unit}
                      </span>
                    </div>
                    {idx < 2 && (
                      <span
                        aria-hidden="true"
                        className="font-['Space_Grotesk'] text-base font-bold"
                        style={{ color: dark ? "#b197fc" : "#7c3aed" }}
                      >
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Coupon of the day */}
          <div
            className="relative box-border flex flex-1 flex-col justify-between gap-3.5 rounded-3xl p-6 transition-all duration-200"
            style={{
              background: dark
                ? "linear-gradient(145deg, rgba(61,48,14,0.95) 0%, rgba(33,26,8,0.98) 100%)"
                : "linear-gradient(145deg, #fffbeb 0%, #fef3c7 100%)",
              border: `1px solid ${dark ? "rgba(255,201,60,0.4)" : "rgba(180,83,9,0.22)"}`,
              boxShadow: dark
                ? "0 14px 32px -14px rgba(0,0,0,0.75)"
                : "0 14px 28px -16px rgba(180,83,9,0.22)",
            }}
          >
            {/* Coupon side notches */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-3 top-1/2 -mt-3 h-6 w-6 rounded-full"
              style={{
                backgroundColor: T.pageBg,
                borderRight: `1px solid ${dark ? "rgba(255,201,60,0.35)" : "rgba(180,83,9,0.2)"}`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 top-1/2 -mt-3 h-6 w-6 rounded-full"
              style={{
                backgroundColor: T.pageBg,
                borderLeft: `1px solid ${dark ? "rgba(255,201,60,0.35)" : "rgba(180,83,9,0.2)"}`,
              }}
            />

            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.08em]"
                style={{
                  backgroundColor: dark ? "#ffc93c" : "#b45309",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                <Ticket className="h-3.5 w-3.5" />
                COUPON OF THE DAY
              </span>
              <span
                className="rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: dark ? "rgba(255,201,60,0.14)" : "rgba(180,83,9,0.1)",
                  color: dark ? "#ffd970" : "#92400e",
                }}
              >
                {couponZone} Zone
              </span>
            </div>

            <div
              className="font-['Space_Grotesk'] text-[24px] font-bold leading-[1.18] tracking-tight"
              style={{ color: dark ? "#f5f5f5" : "#0f172a" }}
            >
              {couponTitle}
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className="flex flex-1 items-center justify-between rounded-xl border border-dashed px-3.5 py-2.5 font-['Space_Grotesk'] text-base font-bold tracking-[0.12em]"
                style={{
                  borderColor: dark ? "rgba(255,201,60,0.65)" : "#d97706",
                  color: dark ? "#fff3c4" : "#111827",
                  backgroundColor: dark ? "rgba(18,15,6,0.55)" : "#ffffff",
                }}
              >
                <span>{couponCode || "—"}</span>
                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.08em] opacity-75"
                  style={{ color: dark ? "#ffc93c" : "#b45309" }}
                >
                  CODE
                </span>
              </div>

              <button
                type="button"
                onClick={copyCoupon}
                className="inline-flex h-11 min-w-[88px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold shadow-sm transition hover:brightness-105 active:scale-95"
                style={{
                  backgroundColor: dark ? "#ffc93c" : "#b45309",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                {couponCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied</span>
                  </>
                ) : (
                  "Copy"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
