// components/OffersHub/PromoBannerSlider.tsx
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* ---------------------------------- types --------------------------------- */

export interface PromoBanner {
  _id?: string;
  id?: string | number;
  gradient?: string;
  /** ← আপনার ব্যানার ইমেজের পাথ এখানে দিন */
  image?: string;
  badge?: string;
  title: string;
  description?: string;
  ctaText?: string;
  ctaHref?: string;
  ctaColor?: string;
  ctaTextColor?: string;
  watermark?: string;
  accent?: string;
  chips?: Array<{ label: string; href?: string; color?: string; bg?: string }>;
}

interface PromoBannerSliderProps {
  banners?: PromoBanner[];
  autoplay?: boolean;
  autoplaySpeed?: number;
  showArrows?: boolean;
  showDots?: boolean;
  height?: number | string;
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*  👇 আপনার ৪টি ইমেজ এখানে বসান                                              */
/*  public/images/banners/ ফোল্ডারে ইমেজ রাখুন, তারপর পাথ দিন                  */
/* -------------------------------------------------------------------------- */

const FALLBACK_BANNERS: PromoBanner[] = [
  {
    id: "promo-1",
    image: "/banners/gym.jpeg", // ← আপনার ১ম ব্যানার ইমেজ
    gradient: "from-[#1c1c1c] via-[#1c1c1c] to-[#2a2410]",
    badge: "FESTIVAL OFFER",
    title: "New Year 2027 Sale",
    description:
      "Up to 30% off across all four zones. Limited time only — grab the deal before the countdown ends.",
    ctaText: "Shop the sale →",
    ctaHref: "#",
    accent: "#ffc93c",
    watermark: "2027",
    chips: [
      { label: "Sports", color: "#34d27b", bg: "#14301f", href: "#" },
      { label: "Gym", color: "#ff7a3d", bg: "#33190d", href: "#" },
      { label: "Kids", color: "#ffc93c", bg: "#332a0e", href: "#" },
      { label: "Gaming", color: "#b197fc", bg: "#241c40", href: "#" },
    ],
  },
  {
    id: "promo-2",
    image: "/banners/gaming.jpeg", // ← আপনার ২য় ব্যানার ইমেজ
    gradient: "from-[#241c40] via-[#241c40] to-[#130f22]",
    badge: "FLASH DEAL",
    title: "Gaming Week — up to 18% off",
    description:
      "Wireless controllers, headsets and mechanical keyboards. Today only, while stock lasts.",
    ctaText: "Shop Gaming →",
    ctaHref: "#",
    accent: "#b197fc",
    watermark: "18%",
    chips: [{ label: "Gaming Zone", color: "#b197fc", bg: "#130f22" }],
  },
  {
    id: "promo-3",
    image: "/banners/sports.jpeg", // ← আপনার ৩য় ব্যানার ইমেজ
    gradient: "from-[#14301f] via-[#14301f] to-[#0d1a12]",
    badge: "CLEARANCE",
    title: "Last season jerseys — up to 40% off",
    description:
      "Final sizes only. Cricket, football and outdoor gear from the Sports Zone.",
    ctaText: "Shop Sports →",
    ctaHref: "#",
    accent: "#34d27b",
    watermark: "40%",
    chips: [{ label: "Sports Zone", color: "#34d27b", bg: "#0d1a12" }],
  },
  {
    id: "promo-4",
    image: "/banners/kids-zone.jpeg", // ← আপনার ৪র্থ ব্যানার ইমেজ
    gradient: "from-[#332a0e] via-[#332a0e] to-[#1c180a]",
    badge: "COUPON OF THE DAY",
    title: "12% off your first kids order",
    description:
      "Use code PLAY12 at checkout. Valid on toys, ride-ons and learning kits.",
    ctaText: "Copy PLAY12 →",
    ctaHref: "#",
    accent: "#ffc93c",
    watermark: "PLAY12",
    chips: [{ label: "Kids Zone", color: "#ffc93c", bg: "#1c180a" }],
  },
];

/* ------------------------------- component -------------------------------- */

export default function PromoBannerSlider({
  banners,
  autoplay = true,
  autoplaySpeed = 5000,
  showArrows = true,
  showDots = true,
  height = 580,
  className = "",
}: PromoBannerSliderProps) {
  const activeBanners =
    banners && banners.length > 0 ? banners : FALLBACK_BANNERS;

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const [progress, setProgress] = useState(0);

  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const count = activeBanners.length;

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= count) return;
      setCurrent(index);
    },
    [count]
  );

  const next = useCallback(() => {
    if (count <= 1) return;
    setCurrent((p) => (p + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setCurrent((p) => (p - 1 + count) % count);
  }, [count]);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  /* autoplay + progress */
  useEffect(() => {
    stopLoop();
    setProgress(0);
    if (!autoplay || count <= 1 || paused) return;

    startRef.current = performance.now();
    const duration = Math.max(2000, autoplaySpeed);

    const tick = (now: number) => {
      if (document.hidden) {
        startRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const elapsed = now - startRef.current;
      const ratio = Math.min(elapsed / duration, 1);
      setProgress(ratio);

      if (ratio >= 1) {
        next();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return stopLoop;
  }, [autoplay, autoplaySpeed, count, paused, next, stopLoop, current]);

  const markFailed = (url: string) => {
    setFailedImages((prev) => {
      if (prev.has(url)) return prev;
      const s = new Set(prev);
      s.add(url);
      return s;
    });
  };

  const heightCss = typeof height === "number" ? `${height}px` : height;

  if (count === 0) return null;

  return (
    <section
      className={`w-full ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Promotional banners"
    >
      <div
        className="group relative w-full overflow-hidden bg-[#1c1c1c] shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
        style={{ height: heightCss }}
      >
        {activeBanners.map((banner, index) => {
          const offset = (index - current) * 100;
          const isCurrent = index === current;
          const isNear = Math.abs(index - current) <= 1;

          const hasImage =
            !!banner.image &&
            banner.image.trim() !== "" &&
            !failedImages.has(banner.image);

          const accent = banner.accent ?? "#ffc93c";

          return (
            <div
              key={banner._id ?? banner.id ?? index}
              className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                isCurrent ? "opacity-100" : "opacity-0"
              }`}
              style={{ transform: `translate3d(${offset}%,0,0)` }}
              aria-hidden={!isCurrent}
            >
              {/* background image or gradient */}
              {hasImage && isNear ? (
                <img
                  src={banner.image}
                  alt={banner.title}
                  className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out ${
                    isCurrent ? "scale-100" : "scale-105"
                  }`}
                  loading={isCurrent ? "eager" : "lazy"}
                  decoding="async"
                  onError={() => markFailed(banner.image!)}
                />
              ) : (
                <div
                  className={`h-full w-full bg-gradient-to-br ${
                    banner.gradient ?? "from-[#1c1c1c] to-[#2a2410]"
                  }`}
                />
              )}

              {/* overlays — হালকা, যাতে ইমেজের রঙ দেখা যায় কিন্তু টেক্সট রিডেবল */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

              {/* watermark */}
              {banner.watermark && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[-28px] right-2 z-[1] select-none font-['Space_Grotesk'] text-[170px] font-black leading-none tracking-tighter sm:text-[210px]"
                  style={{
                    color: `${accent}1a`,
                    WebkitTextStroke: `2px ${accent}aa`,
                    textShadow: `0 0 40px ${accent}40`,
                  }}
                >
                  {banner.watermark}
                </div>
              )}

              {/* content */}
              <div className="relative z-10 flex h-full flex-col justify-center gap-3 px-6 py-8 sm:px-10 md:px-14">
                {banner.badge && (
                  <span
                    className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#111] shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
                    style={{ backgroundColor: accent }}
                  >
                    {banner.badge}
                  </span>
                )}

                <h2 className="max-w-[620px] font-['Space_Grotesk'] text-[32px] font-bold leading-[1.05] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-[44px] md:text-[56px]">
                  {banner.title}
                </h2>

                {banner.description && (
                  <p className="max-w-[520px] text-sm leading-relaxed text-[#e8e8e8] drop-shadow-[0_1px_6px_rgba(0,0,0,0.7)] sm:text-base">
                    {banner.description}
                  </p>
                )}

                {/* chips */}
                {banner.chips && banner.chips.length > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {banner.chips.map((chip, i) => {
                      const style = {
                        backgroundColor: chip.bg ?? "rgba(255,255,255,0.12)",
                        color: chip.color ?? "#f5f5f5",
                      };
                      return chip.href ? (
                        <Link
                          key={i}
                          href={chip.href}
                          className="inline-flex h-9 items-center rounded-full px-3.5 text-xs font-semibold no-underline shadow-[0_2px_10px_rgba(0,0,0,0.35)] transition hover:brightness-110"
                          style={style}
                        >
                          {chip.label}
                        </Link>
                      ) : (
                        <span
                          key={i}
                          className="inline-flex h-9 items-center rounded-full px-3.5 text-xs font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
                          style={style}
                        >
                          {chip.label}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* CTA — উজ্জ্বল গোল্ড বাটন, কালো টেক্সট */}
                {banner.ctaText && banner.ctaHref && (
                  <Link
                    href={banner.ctaHref}
                    className="mt-2 inline-flex h-12 w-fit items-center gap-1.5 rounded-[14px] px-6 text-[15px] font-bold no-underline shadow-[0_6px_22px_rgba(0,0,0,0.55)] ring-1 ring-white/20 transition hover:brightness-110 active:scale-[0.98]"
                    style={{
                      backgroundColor: banner.ctaColor ?? accent,
                      color: banner.ctaTextColor ?? "#111111",
                    }}
                  >
                    {banner.ctaText}
                  </Link>
                )}
              </div>
            </div>
          );
        })}

        {/* autoplay progress bar */}
        {autoplay && count > 1 && (
          <div className="absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/10">
            <div
              className="h-full origin-left bg-[#ffc93c] transition-transform duration-100 ease-linear"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        )}

        {/* arrows */}
        {showArrows && count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                prev();
              }}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 hover:bg-black/80 hover:scale-105 active:scale-95 group-hover:opacity-100 md:left-4"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                next();
              }}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 hover:bg-black/80 hover:scale-105 active:scale-95 group-hover:opacity-100 md:right-4"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* dots */}
        {showDots && count > 1 && (
          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 backdrop-blur-md">
            {activeBanners.map((b, idx) => {
              const active = idx === current;
              return (
                <button
                  key={b._id ?? b.id ?? `dot-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(idx);
                  }}
                  aria-label={`Go to banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active
                      ? "w-7 bg-[#ffc93c]"
                      : "w-2 bg-white/55 hover:bg-white/85"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}