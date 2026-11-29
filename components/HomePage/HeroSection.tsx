// components/HomePage/HeroSection.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface SliderSlide {
  _id?: string;
  id?: number;
  url: string;
  alt: string;
  link?: string;
  order: number;
}

interface HeroOffer {
  _id?: string;
  id?: number;
  image: string;
  imageBg: string;
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
  order: number;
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

const CACHE_KEY = "heroData";
const CACHE_TIME_KEY = "heroDataTimestamp";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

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
        <div className="lg:col-span-1 space-y-4">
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

const HeroSection = () => {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderImages, setSliderImages] = useState<SliderSlide[]>([]);
  const [offers, setOffers] = useState<HeroOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<HeroSettings>(DEFAULT_SETTINGS);

  // Update progress bar width directly via ref to avoid 60fps React re-renders
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const slideStartRef = useRef<number>(0);

  const slideCount = sliderImages.length;

  const stopProgressLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.width = "0%";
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

  // Fetch hero data with cache-first strategy
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const applyData = (data: any) => {
      if (!active || !data) return;

      if (Array.isArray(data.hero?.slider?.slides) && data.hero.slider.slides.length > 0) {
        setSliderImages(data.hero.slider.slides.slice(0, 8));
        setSettings({
          autoplay: data.hero.slider.settings?.autoplay ?? true,
          autoplaySpeed: Math.max(1500, data.hero.slider.settings?.autoplaySpeed ?? 5000),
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
        process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-server.ngengroup.org";
      const res = await fetch(`${baseUrl}/api/home-settings`, { signal });
      const json = await res.json();

      if (json?.success && json?.data && active) {
        applyData(json.data);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(json.data));
          localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
        } catch {
          // Ignore storage quota / privacy errors
        }
      }
    };

    const init = async () => {
      try {
        let hasValidCache = false;
        try {
          const cachedRaw = localStorage.getItem(CACHE_KEY);
          const cachedTimeRaw = localStorage.getItem(CACHE_TIME_KEY);
          if (cachedRaw && cachedTimeRaw) {
            const age = Date.now() - parseInt(cachedTimeRaw, 10);
            if (!Number.isNaN(age) && age < CACHE_TTL_MS) {
              const parsed = JSON.parse(cachedRaw);
              applyData(parsed);
              hasValidCache = true;
              setLoading(false);
            }
          }
        } catch {
          // Ignore storage errors
        }

        if (!hasValidCache) {
          await fetchFromApi(controller.signal);
        }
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
      stopProgressLoop();
    };
  }, [stopProgressLoop]);

  // Smooth rAF progress & autoplay for currentSlide
  useEffect(() => {
    stopProgressLoop();

    if (loading || !settings.autoplay || slideCount <= 1) {
      return;
    }

    slideStartRef.current = performance.now();
    const duration = settings.autoplaySpeed;

    const tick = (now: number) => {
      const elapsed = now - slideStartRef.current;
      const pct = Math.min((elapsed / duration) * 100, 100);

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${pct}%`;
      }

      if (pct >= 100) {
        goToNextSlide();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      stopProgressLoop();
    };
  }, [currentSlide, loading, settings.autoplay, settings.autoplaySpeed, slideCount, goToNextSlide, stopProgressLoop]);

  // Preload next slide image once per slide change
  useEffect(() => {
    if (slideCount <= 1) return;
    const nextSlideData = sliderImages[(currentSlide + 1) % slideCount];
    if (nextSlideData?.url) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = nextSlideData.url;
    }
  }, [currentSlide, sliderImages, slideCount]);

  const handlePrevClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToPrevSlide();
    },
    [goToPrevSlide]
  );

  const handleNextClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      goToNextSlide();
    },
    [goToNextSlide]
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
    <section className="bg-[#191919] dark:bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Slider */}
          <div className="lg:col-span-4 relative group">
            <div
              onClick={handleSliderClick}
              className="relative rounded-2xl overflow-hidden shadow-xl cursor-pointer select-none"
              style={{ height: settings.height }}
            >
              {sliderImages.map((slide, index) => {
                const offset = (index - currentSlide) * 100;
                const isNear = Math.abs(index - currentSlide) <= 1;

                return (
                  <div
                    key={slide._id ?? slide.id ?? index}
                    className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform"
                    style={{ transform: `translate3d(${offset}%, 0, 0)` }}
                  >
                    {isNear ? (
                      <img
                        src={slide.url}
                        alt={slide.alt || "Hero banner"}
                        className="w-full h-full object-cover"
                        loading={index === currentSlide ? "eager" : "lazy"}
                        decoding={index === currentSlide ? "sync" : "async"}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                  </div>
                );
              })}

              {settings.showArrows && slideCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevClick}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/85 dark:bg-gray-800/85 rounded-full flex items-center justify-center text-gray-900 dark:text-gray-100 hover:bg-white dark:hover:bg-gray-700 transition-opacity opacity-0 group-hover:opacity-100 z-10"
                    aria-label="Previous slide"
                  >
                    <ChevronLeftIcon className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextClick}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/85 dark:bg-gray-800/85 rounded-full flex items-center justify-center text-gray-900 dark:text-gray-100 hover:bg-white dark:hover:bg-gray-700 transition-opacity opacity-0 group-hover:opacity-100 z-10"
                    aria-label="Next slide"
                  >
                    <ChevronRightIcon className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Offer Cards */}
          <div className="lg:col-span-1 flex flex-col justify-between gap-4">
            {offers.map((offer, index) => {
              const isActive = index === currentSlide;

              return (
                <div
                  key={offer._id ?? offer.id ?? index}
                  onClick={() => goToSlide(index)}
                  className={`relative bg-[#28282c] dark:bg-white rounded-xl overflow-hidden transition-shadow duration-200 group cursor-pointer ${isActive
                      ? "ring-2 ring-orange-500 shadow-lg"
                      : "hover:ring-1 hover:ring-white/20"
                    }`}
                >
                  {isActive && settings.autoplay && slideCount > 1 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-600/30 z-10">
                      <div
                        ref={progressBarRef}
                        className="h-full bg-orange-500 w-0"
                      />
                    </div>
                  )}

                  <div className="flex items-center">
                    <div
                      className={`shrink-0 w-24 h-[130px] ${offer.imageBg || ""} rounded-lg overflow-hidden mr-3.5`}
                    >
                      <img
                        src={offer.image}
                        alt={offer.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>

                    <div className="flex-1 min-w-0 pr-3 py-2">
                      <h3 className="text-xs font-semibold text-white dark:text-gray-700 uppercase tracking-wider font-lato truncate">
                        {offer.title}
                      </h3>
                      <p className="text-sm font-light text-gray-300 dark:text-gray-500 mt-1 truncate">
                        {offer.description}
                      </p>
                      <Link
                        href={offer.linkUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-block mt-2 text-xs text-orange-500 hover:text-orange-400 font-medium"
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
};

export default HeroSection;