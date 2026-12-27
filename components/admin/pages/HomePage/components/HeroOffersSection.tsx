// components/HomePage/HeroSection.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useHomePageContext } from "./HomePageContext";

interface SliderSlide {
  _id?: string;
  id?: number | string;
  url: string;
  alt?: string;
  link?: string;
  order?: number;
}

interface HeroOffer {
  _id?: string;
  id?: number | string;
  image: string;
  imageBg?: string;
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
  order?: number;
}

interface HeroSettings {
  autoplay: boolean;
  autoplaySpeed: number;
  showArrows: boolean;
  height: string;
}

interface HomeSettingsPayload {
  hero?: {
    slider?: {
      slides?: SliderSlide[];
      settings?: Partial<HeroSettings>;
    };
    offers?: HeroOffer[];
  };
}

const DEFAULT_SETTINGS: HeroSettings = {
  autoplay: true,
  autoplaySpeed: 5000,
  showArrows: true,
  height: "580px",
};

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

const FALLBACK_SLIDES: SliderSlide[] = [
  {
    id: "fallback-slide-1",
    url: "/images/fallback/gaming-banner-fallback.jpeg",
    alt: "Custom Gaming Rigs",
    link: "/specialized/gaming-pcs",
    order: 1,
  },
  {
    id: "fallback-slide-2",
    url: "/images/fallback/sports-banner-fallback.jpeg",
    alt: "Gaming & Creator Laptops",
    link: "/specialized/laptops",
    order: 2,
  },
  {
    id: "fallback-slide-3",
    url: "/images/fallback/fitness-banner-fallback.jpeg",
    alt: "Pro Gaming Peripherals",
    link: "/specialized/accessories",
    order: 3,
  },
  {
    id: "fallback-slide-4",
    url: "/images/fallback/kids-banner-fallback.jpeg",
    alt: "Latest Tech & Deals",
    link: "/offers/todays-deals",
    order: 4,
  },
];

const FALLBACK_OFFERS: HeroOffer[] = [
  {
    id: "fallback-offer-1",
    image: "/images/fallback/gaming-fallback.jpeg",
    imageBg: "bg-gray-900",
    title: "Today's Deals",
    description: "Daily hardware & gear discounts",
    linkText: "Shop deals",
    linkUrl: "/offers/todays-deals",
    order: 1,
  },
  {
    id: "fallback-offer-2",
    image: "/images/fallback/sports-fallback.jpeg",
    imageBg: "bg-gray-900",
    title: "Custom PC Builds",
    description: "Tailored rigs for gaming & work",
    linkText: "Explore PCs",
    linkUrl: "/specialized/gaming-pcs",
    order: 2,
  },
  {
    id: "fallback-offer-3",
    image: "/images/fallback/fitness-fallback.jpeg",
    imageBg: "bg-gray-900",
    title: "Bundle Offers",
    description: "Save extra on combo setups",
    linkText: "View bundles",
    linkUrl: "/offers/bundles",
    order: 3,
  },
  {
    id: "fallback-offer-4",
    image: "/images/fallback/kids-zone-fallback.jpeg",
    imageBg: "bg-gray-900",
    title: "Flash Sales",
    description: "Limited-time tech drops",
    linkText: "See flash sale",
    linkUrl: "/offers/flash-sales",
    order: 4,
  },
];

const LEGACY_CACHE_KEYS = ["heroData", "heroDataTimestamp"] as const;

const canRenderImage = (url?: string) => {
  const source = url?.trim();
  if (!source || source.toLowerCase().startsWith("data:")) {
    return false;
  }

  try {
    return (
      new URL(source, "http://localhost").hostname.toLowerCase() !==
      "images.unsplash.com"
    );
  } catch {
    return false;
  }
};

const SkeletonLoader = ({ height = "580px" }: { height?: string }) => (
  <div className="bg-white dark:bg-[#1a1a1a] min-h-[600px] transition-colors duration-300">
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-4">
          <div
            className="bg-gray-200 dark:bg-[#242429] rounded-2xl animate-pulse"
            style={{ height }}
          />
        </div>
        <div className="lg:col-span-1 flex flex-col justify-between gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-gray-200 dark:bg-[#242429] rounded-xl h-[130px] animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

const HeroOffersSection: React.FC = () => {
  const { activeSidebarTab } = useHomePageContext();

  if (activeSidebarTab !== "offers") return null;

  return <HeroOffersPreview />;
};

function HeroOffersPreview() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderImages, setSliderImages] = useState<SliderSlide[]>([]);
  const [offers, setOffers] = useState<HeroOffer[]>([]);
  const [activeOfferIndex, setActiveOfferIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_SETTINGS);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  const offerProgressBarRef = useRef<HTMLDivElement | null>(null);
  const slideRafRef = useRef<number | null>(null);
  const offerRafRef = useRef<number | null>(null);
  const slideStartRef = useRef<number>(0);
  const offerStartRef = useRef<number>(0);

  const activeSlides = sliderImages.length > 0 ? sliderImages : FALLBACK_SLIDES;
  const activeOffers = offers.length > 0 ? offers : FALLBACK_OFFERS;
  const slideCount = activeSlides.length;

  useEffect(() => {
    const syncTheme = () => {
      const dark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };

    syncTheme();

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.attributeName === "data-theme" ||
          mutation.attributeName === "class"
        ) {
          syncTheme();
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  const markImageUnavailable = (url: string) => {
    setFailedImages((previous) => {
      if (previous.has(url)) return previous;
      const next = new Set(previous);
      next.add(url);
      return next;
    });
  };

  const resolveImageSrc = (primaryUrl?: string, fallbackUrl?: string) => {
    const trimmedPrimary = primaryUrl?.trim();
    if (canRenderImage(trimmedPrimary) && !failedImages.has(trimmedPrimary!)) {
      return trimmedPrimary!;
    }
    const trimmedFallback = fallbackUrl?.trim();
    if (
      canRenderImage(trimmedFallback) &&
      !failedImages.has(trimmedFallback!)
    ) {
      return trimmedFallback!;
    }
    if (!failedImages.has(FALLBACK_PRODUCT_IMAGE)) {
      return FALLBACK_PRODUCT_IMAGE;
    }
    return null;
  };

  const stopSliderLoop = useCallback(() => {
    if (slideRafRef.current !== null) {
      cancelAnimationFrame(slideRafRef.current);
      slideRafRef.current = null;
    }
  }, []);

  const stopOfferProgressLoop = useCallback(() => {
    if (offerRafRef.current !== null) {
      cancelAnimationFrame(offerRafRef.current);
      offerRafRef.current = null;
    }
    if (offerProgressBarRef.current) {
      offerProgressBarRef.current.style.transform = "scaleX(0)";
    }
  }, []);

  const goToNextSlide = useCallback(() => {
    if (slideCount <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goToPrevSlide = useCallback(() => {
    if (slideCount <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= slideCount || index === currentSlide) return;
      setCurrentSlide(index);
    },
    [currentSlide, slideCount]
  );

  // Navigate directly to offer.linkUrl without changing the main slider slide
  const handleOfferNavigate = useCallback(
    (e: React.MouseEvent | React.KeyboardEvent, offer: HeroOffer) => {
      // Always stop the event from bubbling to any parent (slider etc.)
      e.preventDefault();
      e.stopPropagation();

      const targetUrl = offer.linkUrl?.trim();
      if (!targetUrl) return;

      if (
        targetUrl.startsWith("http://") ||
        targetUrl.startsWith("https://")
      ) {
        window.location.assign(targetUrl);
      } else {
        router.push(targetUrl);
      }
    },
    [router]
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const applyData = (data: HomeSettingsPayload) => {
      if (!active || !data) return;

      if (
        Array.isArray(data.hero?.slider?.slides) &&
        data.hero.slider.slides.length > 0
      ) {
        setSliderImages(data.hero.slider.slides.slice(0, 8));
        setSettings({
          autoplay: data.hero.slider.settings?.autoplay ?? true,
          autoplaySpeed: Math.max(
            2000,
            data.hero.slider.settings?.autoplaySpeed ?? 5000
          ),
          showArrows: data.hero.slider.settings?.showArrows ?? true,
          height: data.hero.slider.settings?.height ?? "580px",
        });
      }

      if (Array.isArray(data.hero?.offers) && data.hero.offers.length > 0) {
        setOffers(data.hero.offers.slice(0, 4));
      }
    };

    const fetchFromApi = async (signal: AbortSignal) => {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";
      const res = await fetch(`${baseUrl}/api/home-settings`, {
        signal,
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json();

      if (json?.success && json?.data && active) {
        applyData(json.data);
      }
    };

    const init = async () => {
      try {
        try {
          LEGACY_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
        } catch {
          // Storage may be unavailable in the browser.
        }

        await fetchFromApi(controller.signal);
      } catch (err: unknown) {
        if (!(err instanceof Error && err.name === "AbortError")) {
          console.error("Error loading hero section:", err);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      active = false;
      controller.abort();
      stopSliderLoop();
      stopOfferProgressLoop();
    };
  }, [stopOfferProgressLoop, stopSliderLoop]);

  useEffect(() => {
    stopSliderLoop();

    if (loading || !settings.autoplay || slideCount <= 1 || isPaused) {
      return;
    }

    slideStartRef.current = performance.now();
    const duration = settings.autoplaySpeed;

    const tick = (now: number) => {
      if (document.hidden) {
        slideStartRef.current = now;
        slideRafRef.current = requestAnimationFrame(tick);
        return;
      }

      const elapsed = now - slideStartRef.current;
      if (elapsed >= duration) {
        goToNextSlide();
        return;
      }

      slideRafRef.current = requestAnimationFrame(tick);
    };

    slideRafRef.current = requestAnimationFrame(tick);

    return () => {
      stopSliderLoop();
    };
  }, [
    currentSlide,
    loading,
    settings.autoplay,
    settings.autoplaySpeed,
    slideCount,
    isPaused,
    goToNextSlide,
    stopSliderLoop,
  ]);

  useEffect(() => {
    stopOfferProgressLoop();

    if (loading || !settings.autoplay || activeOffers.length === 0 || isPaused) {
      return;
    }

    offerStartRef.current = performance.now();
    const duration = settings.autoplaySpeed;

    const tick = (now: number) => {
      if (document.hidden) {
        offerStartRef.current = now;
        offerRafRef.current = requestAnimationFrame(tick);
        return;
      }

      const ratio = Math.min((now - offerStartRef.current) / duration, 1);
      if (offerProgressBarRef.current) {
        offerProgressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (ratio >= 1) {
        if (activeOffers.length > 1) {
          setActiveOfferIndex((previous) => (previous + 1) % activeOffers.length);
          return;
        }
        offerStartRef.current = now;
      }

      offerRafRef.current = requestAnimationFrame(tick);
    };

    offerRafRef.current = requestAnimationFrame(tick);

    return () => {
      stopOfferProgressLoop();
    };
  }, [
    activeOfferIndex,
    isPaused,
    loading,
    activeOffers.length,
    settings.autoplay,
    settings.autoplaySpeed,
    stopOfferProgressLoop,
  ]);

  const handlePrevClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToPrevSlide();
      if (activeOffers.length > 0) {
        setActiveOfferIndex((previous) =>
          (previous - 1 + activeOffers.length) % activeOffers.length
        );
      }
    },
    [goToPrevSlide, activeOffers.length]
  );

  const handleNextClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToNextSlide();
      if (activeOffers.length > 0) {
        setActiveOfferIndex((previous) => (previous + 1) % activeOffers.length);
      }
    },
    [goToNextSlide, activeOffers.length]
  );

  const handleSliderClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      // Ignore clicks on interactive elements (buttons, links, offer cards)
      if (target.closest("button, a, [role='link']")) return;

      const activeSlide = activeSlides[currentSlide];
      if (activeSlide?.link) {
        router.push(activeSlide.link);
      }
    },
    [currentSlide, activeSlides, router]
  );

  if (loading && sliderImages.length === 0) {
    return <SkeletonLoader height={settings.height} />;
  }

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="transition-colors duration-300"
      style={{
        backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
        color: isDark ? "#f9fafb" : "#111827",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Slider */}
          <div className="lg:col-span-4 relative group">
            <div
              onClick={handleSliderClick}
              className="relative rounded-2xl overflow-hidden border cursor-pointer select-none shadow-sm transition-colors duration-300"
              style={{
                height: settings.height,
                backgroundColor: isDark ? "#242429" : "#f3f4f6",
                borderColor: isDark ? "rgba(255,255,255,0.1)" : "#e5e7eb",
              }}
            >
              {activeSlides.map((slide, index) => {
                const offset = (index - currentSlide) * 100;
                const isCurrent = index === currentSlide;
                const isNear = Math.abs(index - currentSlide) <= 1;
                const fallbackSlideUrl =
                  FALLBACK_SLIDES[index % FALLBACK_SLIDES.length]?.url;
                const slideSrc = resolveImageSrc(slide.url, fallbackSlideUrl);

                return (
                  <div
                    key={slide._id ?? slide.id ?? index}
                    className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                      isCurrent ? "opacity-100" : "opacity-85"
                    }`}
                    style={{ transform: `translate3d(${offset}%, 0, 0)` }}
                  >
                    {isNear && slideSrc ? (
                      <img
                        src={slideSrc}
                        alt={slide.alt || "Hero banner"}
                        className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                          isCurrent ? "scale-100" : "scale-105"
                        }`}
                        loading={isCurrent ? "eager" : "lazy"}
                        decoding="async"
                        onError={() => markImageUnavailable(slideSrc)}
                      />
                    ) : isNear ? (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950 via-gray-900 to-black px-6 text-center">
                        <span className="text-lg font-bold uppercase tracking-widest text-orange-200">
                          {slide.alt || "Featured"}
                        </span>
                      </div>
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{ backgroundColor: isDark ? "#242429" : "#e5e7eb" }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent pointer-events-none" />
                  </div>
                );
              })}

              {settings.showArrows && slideCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevClick}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/65 hover:bg-orange-600 text-white rounded-full flex items-center justify-center border border-white/15 shadow-md transition-all duration-200 hover:scale-105 active:scale-95 opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeftIcon className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextClick}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/65 hover:bg-orange-600 text-white rounded-full flex items-center justify-center border border-white/15 shadow-md transition-all duration-200 hover:scale-105 active:scale-95 opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRightIcon className="w-5 h-5" />
                  </button>
                </>
              )}

              {slideCount > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10 bg-black/45 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/15">
                  {activeSlides.map((slide, idx) => {
                    const isDotActive = idx === currentSlide;
                    return (
                      <button
                        key={slide._id ?? slide.id ?? `dot-${idx}`}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          goToSlide(idx);
                        }}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          isDotActive
                            ? "w-6 bg-orange-500"
                            : "w-2 bg-white/55 hover:bg-white/85"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Offer Cards — Full card click navigates */}
          <div className="lg:col-span-1 flex flex-col justify-between gap-4">
            {activeOffers.map((offer, index) => {
              const isActive = index === activeOfferIndex;
              const fallbackOfferUrl =
                FALLBACK_OFFERS[index % FALLBACK_OFFERS.length]?.image;
              const offerSrc = resolveImageSrc(offer.image, fallbackOfferUrl);
              const hasLink = Boolean(offer.linkUrl && offer.linkUrl.trim() !== "");

              const cardBg = isDark
                ? isActive
                  ? "#2b2b33"
                  : "#232328"
                : isActive
                  ? "#fff7ed"
                  : "#ffffff";

              const cardBorder = isActive
                ? "#f97316"
                : isDark
                  ? "rgba(255,255,255,0.1)"
                  : "#e5e7eb";

              return (
                <div
                  key={offer._id ?? offer.id ?? index}
                  role={hasLink ? "link" : undefined}
                  tabIndex={hasLink ? 0 : undefined}
                  onMouseEnter={() => setActiveOfferIndex(index)}
                  onClick={(e) => handleOfferNavigate(e, offer)}
                  onKeyDown={(e) => {
                    if (hasLink && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      e.stopPropagation();
                      handleOfferNavigate(e, offer);
                    }
                  }}
                  className={`group/offer relative rounded-xl overflow-hidden border transition-all duration-300 select-none ${
                    hasLink ? "cursor-pointer" : "cursor-default"
                  } ${
                    isActive ? "shadow-sm translate-x-0.5" : "hover:shadow-sm"
                  }`}
                  style={{
                    backgroundColor: cardBg,
                    borderColor: cardBorder,
                  }}
                >
                  {isActive && settings.autoplay && activeOffers.length > 0 && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-1 z-10 overflow-hidden pointer-events-none"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.1)"
                          : "#ffedd5",
                      }}
                    >
                      <div
                        ref={offerProgressBarRef}
                        className="h-full w-full bg-orange-500 origin-left will-change-transform"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </div>
                  )}

                  <div className="flex items-center w-full h-full pointer-events-none">
                    <div
                      className="shrink-0 w-24 h-[130px] overflow-hidden mr-3.5"
                      style={{
                        backgroundColor: isDark ? "#18181b" : "#f3f4f6",
                      }}
                    >
                      {offerSrc ? (
                        <img
                          src={offerSrc}
                          alt={offer.title || "Offer"}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/offer:scale-105"
                          loading="lazy"
                          decoding="async"
                          onError={() => markImageUnavailable(offerSrc)}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950 via-gray-900 to-black p-2 text-center">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-200">
                            {offer.title || "Offer"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pr-3 py-2">
                      <h3
                        className="text-xs sm:text-[13px] font-extrabold uppercase tracking-wider font-lato leading-snug line-clamp-1"
                        style={{
                          color: isDark ? "#ffffff" : "#111827",
                        }}
                      >
                        {offer.title}
                      </h3>
                      <p
                        className="text-xs font-normal mt-1 line-clamp-2 leading-relaxed"
                        style={{ color: isDark ? "#d1d5db" : "#475569" }}
                      >
                        {offer.description}
                      </p>
                      <span
                        className="inline-flex items-center gap-1 mt-2 text-xs font-bold transition-colors"
                        style={{ color: isDark ? "#fb923c" : "#ea580c" }}
                      >
                        <span>{offer.linkText}</span>
                        <span className="transition-transform duration-200 group-hover/offer:translate-x-1">
                          →
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroOffersSection;