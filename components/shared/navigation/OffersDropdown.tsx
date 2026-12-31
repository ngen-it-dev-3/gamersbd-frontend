"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  getCachedStorePromotions,
  formatPromotionDiscount,
  getStorePromotions,
  type StorePromotion,
} from "@/services/promotionService";

const OFFERS_FALLBACK_IMAGE = "/images/fallback/offers-fallback.jpeg";

interface OffersDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

export default function OffersDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: OffersDropdownProps) {
  const [promotions, setPromotions] = useState<StorePromotion[]>(getCachedStorePromotions);
  const [loading, setLoading] = useState(() => getCachedStorePromotions().length === 0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let timedOut = false;
    let timeoutId = 0;
    setLoading(getCachedStorePromotions().length === 0);
    const timeout = new Promise<never>((_, reject) => {
      timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
        reject(new Error("Offers are taking too long to load"));
      }, 12_000);
    });

    Promise.race([getStorePromotions(controller.signal), timeout])
      .then((result) => {
        if (active) setPromotions(result);
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof Error && error.name === "AbortError" && !timedOut)) {
          return;
        }
        setLoadError(
          timedOut
            ? "Offers are taking too long to load"
            : error instanceof Error
              ? error.message
              : "Could not load current offers",
        );
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [retryCount]);

  const containerPositionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 py-7 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${containerPositionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 sm:px-6">
        <div className="mb-5 flex flex-col gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-orange-500/12 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Live campaigns</span>
            </div>
            <h3 className="font-lato text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Current promotions
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              Storewide offers managed by our team.
            </p>
          </div>

          <Link
            href="/promotions"
            onClick={onCloseDropdown}
            className="group/link inline-flex self-start items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-orange-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/40 hover:bg-orange-50 hover:text-orange-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-orange-400 dark:hover:bg-white/[0.09] dark:hover:text-orange-300 sm:self-auto sm:text-sm"
          >
            <span>View All Offers</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-56 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/5"
              />
            ))}
          </div>
        ) : loadError && promotions.length === 0 ? (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <p>{loadError}. You can still browse current product markdowns.</p>
            <button
              type="button"
              onClick={() => {
                setLoading(promotions.length === 0);
                setLoadError(null);
                setRetryCount((count) => count + 1);
              }}
              className="mt-3 rounded-lg border border-current/20 px-3 py-1.5 font-semibold hover:bg-black/5 dark:hover:bg-white/5"
            >
              Try again
            </button>
          </div>
        ) : promotions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center dark:border-slate-700">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              No live campaigns right now
            </p>
            <Link
              href="/shop?offers=1"
              onClick={onCloseDropdown}
              className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700 dark:text-orange-400"
            >
              Browse discounted products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div>
            {loadError && (
              <p role="status" className="mb-3 text-xs text-amber-700 dark:text-amber-300">
                Showing last loaded offers while live campaigns refresh.
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {promotions.slice(0, 4).map((promotion) => {
                const productImage = promotion.products.find(
                  (product) => product.mainImage,
                )?.mainImage;
                const primaryImage = promotion.bannerImage || productImage;
                const hasFailed = Boolean(failedImages[promotion._id]);
                const imageSrc =
                  primaryImage && !hasFailed ? primaryImage : OFFERS_FALLBACK_IMAGE;
                const category = promotion.products
                  .map((product) =>
                    typeof product.category === "object"
                      ? product.category?.name
                      : product.category,
                  )
                  .find(Boolean);

                return (
                  <Link
                    key={promotion._id}
                    href={`/promotions/${promotion.slug}`}
                    onClick={onCloseDropdown}
                    className="group/campaign overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/80 text-slate-900 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/60 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#202028] dark:text-slate-100 dark:hover:border-orange-400/50 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-orange-950 via-slate-900 to-slate-950">
                      <Image
                        src={imageSrc}
                        alt={`${promotion.title} promotion`}
                        fill
                        unoptimized
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                        onError={() => {
                          if (!hasFailed && primaryImage) {
                            setFailedImages((previous) => ({
                              ...previous,
                              [promotion._id]: true,
                            }));
                          }
                        }}
                        className="object-cover transition-transform duration-500 group-hover/campaign:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-orange-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg">
                        <Sparkles className="h-3 w-3" />
                        {formatPromotionDiscount(promotion)}
                      </span>
                      <span className="absolute bottom-3 right-3 rounded-lg border border-orange-300/50 bg-black/65 px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-200 backdrop-blur-sm">
                        {promotion.products.length} items
                      </span>
                    </div>
                    <div className="px-4 py-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="block truncate font-lato text-base font-extrabold text-slate-900 transition-colors group-hover/campaign:text-orange-600 dark:text-white dark:group-hover/campaign:text-orange-400">
                            {promotion.title}
                          </span>
                          {category && (
                            <span className="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400">
                              {category}
                            </span>
                          )}
                        </div>
                        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-orange-600 transition-transform group-hover/campaign:translate-x-1 dark:text-orange-400" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
