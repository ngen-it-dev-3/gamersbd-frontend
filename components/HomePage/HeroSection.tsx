// components/HomePage/HeroSection.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

const DEFAULT_SETTINGS: HeroSettings = {
  autoplay: true,
  autoplaySpeed: 5000,
  showArrows: true,
  height: "568px",
};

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

const SkeletonLoader = ({ height = "568px" }: { height?: string }) => (
  <div className="bg-[#191919] dark:bg-white min-h-[600px]">
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-4">
          <div
            className="bg-gray-800 dark:bg-gray-200 rounded-2xl animate-pulse"
            style={{ height }}
          />
        </div>
        <div className="lg:col-span-1 flex flex-col justify-between gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-gray-800 dark:bg-gray-200 rounded-xl h-[130px] animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default function HeroSection() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderImages, setSliderImages] = useState<SliderSlide[]>([]);
  const [offers, setOffers] = useState<HeroOffer[]>([]);
  const [activeOfferIndex, setActiveOfferIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_SETTINGS);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  const offerProgressBarRef = useRef<HTMLDivElement | null>(null);
  const slideRafRef = useRef<number | null>(null);
  const offerRafRef = useRef<number | null>(null);
  const slideStartRef = useRef<number>(0);
  const offerStartRef = useRef<number>(0);

  const slideCount = sliderImages.length;

  const markImageUnavailable = (url: string) => {
    setFailedImages((previous) => {
      if (previous.has(url)) return previous;
      const next = new Set(previous);
      next.add(url);
      return next;
    });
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

  const goToOffer = useCallback(
    (index: number) => {
      if (index < 0 || index >= offers.length) return;
      setActiveOfferIndex(index);
      if (index < slideCount) goToSlide(index);
    },
    [goToSlide, offers.length, slideCount]
  );

  // Fetch current hero data on each mount; remove values from the previous cache-first behavior.
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const applyData = (data: any) => {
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
          height: data.hero.slider.settings?.height ?? "568px",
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
      } catch (err: any) {
        if (err?.name !== "AbortError") {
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

  // Autoplay the main banner.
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

  // Advance the active offer with its own progress bar, even when there is only one banner slide.
  useEffect(() => {
    stopOfferProgressLoop();

    if (loading || !settings.autoplay || offers.length === 0 || isPaused) {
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
        if (offers.length > 1) {
          setActiveOfferIndex((previous) => (previous + 1) % offers.length);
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
    offers.length,
    settings.autoplay,
    settings.autoplaySpeed,
    stopOfferProgressLoop,
  ]);

  const handlePrevClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToPrevSlide();
      if (offers.length > 0) {
        setActiveOfferIndex((previous) =>
          (previous - 1 + offers.length) % offers.length
        );
      }
    },
    [goToPrevSlide, offers.length]
  );

  const handleNextClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToNextSlide();
      if (offers.length > 0) {
        setActiveOfferIndex((previous) => (previous + 1) % offers.length);
      }
    },
    [goToNextSlide, offers.length]
  );

  const handleSliderClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest("button, a")) return;

      const activeSlide = sliderImages[currentSlide];
      if (activeSlide?.link) {
        router.push(activeSlide.link);
      }
    },
    [currentSlide, sliderImages, router]
  );

  if (loading && slideCount === 0) {
    return <SkeletonLoader height={settings.height} />;
  }

  if (slideCount === 0) {
    return null;
  }

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="bg-[#191919] dark:bg-white transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Slider */}
          <div className="lg:col-span-4 relative group">
            <div
              onClick={handleSliderClick}
              className="relative rounded-2xl overflow-hidden border border-white/10 dark:border-gray-200 cursor-pointer select-none bg-gray-900"
              style={{ height: settings.height }}
            >
              {sliderImages.map((slide, index) => {
                const offset = (index - currentSlide) * 100;
                const isCurrent = index === currentSlide;
                const isNear = Math.abs(index - currentSlide) <= 1;
                const hasImage =
                  canRenderImage(slide.url) && !failedImages.has(slide.url);

                return (
                  <div
                    key={slide._id ?? slide.id ?? index}
                    className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
                    style={{ transform: `translate3d(${offset}%, 0, 0)` }}
                  >
                    {isNear && hasImage ? (
                      <img
                        src={slide.url}
                        alt={slide.alt || "Hero banner"}
                        className="w-full h-full object-cover"
                        loading={isCurrent ? "eager" : "lazy"}
                        decoding="async"
                        onError={() => markImageUnavailable(slide.url)}
                      />
                    ) : isNear ? (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-950 via-gray-900 to-black px-6 text-center">
                        <span className="text-lg font-bold uppercase tracking-widest text-orange-200">
                          {slide.alt || "Featured"}
                        </span>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gray-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                  </div>
                );
              })}

              {settings.showArrows && slideCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevClick}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/65 hover:bg-orange-600 text-white rounded-full flex items-center justify-center border border-white/15 transition-colors opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                    aria-label="Previous slide"
                  >
                    <ChevronLeftIcon className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextClick}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/65 hover:bg-orange-600 text-white rounded-full flex items-center justify-center border border-white/15 transition-colors opacity-0 group-hover:opacity-100 z-10 cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRightIcon className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Offer Cards */}
          <div className="lg:col-span-1 flex flex-col justify-between gap-4">
            {offers.map((offer, index) => {
              const isActive = index === activeOfferIndex;
              const hasImage =
                canRenderImage(offer.image) && !failedImages.has(offer.image);

              return (
                <div
                  key={offer._id ?? offer.id ?? index}
                  onClick={() => goToOffer(index)}
                  className={`relative bg-[#242429] dark:bg-gray-50 rounded-xl overflow-hidden border transition-colors duration-200 cursor-pointer ${isActive
                      ? "border-orange-500 bg-[#2a2a31] dark:bg-orange-50/40"
                      : "border-white/10 dark:border-gray-200 hover:border-white/25 dark:hover:border-gray-300"
                    }`}
                >
                  {isActive && settings.autoplay && offers.length > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 dark:bg-gray-200 z-10 overflow-hidden">
                      <div
                        ref={offerProgressBarRef}
                        className="h-full w-full bg-orange-500 origin-left will-change-transform"
                        style={{ transform: "scaleX(0)" }}
                      />
                    </div>
                  )}

                  <div className="flex items-center">
                    <div
                      className={`shrink-0 w-24 h-[130px] ${offer.imageBg || "bg-gray-900"
                        } overflow-hidden mr-3.5`}
                    >
                      {hasImage ? (
                        <img
                          src={offer.image}
                          alt={offer.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={() => markImageUnavailable(offer.image)}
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
                      <h3 className="text-xs font-bold text-white dark:text-gray-900 uppercase tracking-wider font-lato truncate">
                        {offer.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-normal text-gray-300 dark:text-gray-600 mt-1 line-clamp-2">
                        {offer.description}
                      </p>
                      <Link
                        href={offer.linkUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-block mt-2 text-xs text-orange-400 hover:text-orange-300 dark:text-orange-600 dark:hover:text-orange-700 font-semibold"
                      >
                        {offer.linkText} →
                      </Link>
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