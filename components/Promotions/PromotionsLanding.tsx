"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  formatPromotionDiscount,
  getStorePromotions,
  type StorePromotion,
} from "@/services/promotionService";

export default function PromotionsLanding() {
  const [promotions, setPromotions] = useState<StorePromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    getStorePromotions(controller.signal)
      .then(setPromotions)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Could not load offers");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-[65vh] bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-orange-50 via-white to-white px-4 py-14 dark:border-slate-800 dark:from-orange-950/30 dark:via-slate-950 dark:to-slate-950 sm:py-20">
        <div className="relative mx-auto max-w-7xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
            <Sparkles className="h-4 w-4" /> Official store promotions
          </span>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">
            Offers made for your next{" "}
            <span className="text-orange-600 dark:text-orange-400">level up.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
            Explore live campaigns and shop the products selected for each offer.
            Every listed price is the current store price.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
              Live now
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Current campaigns
            </h2>
          </div>
          {!loading && !error && (
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {promotions.length} {promotions.length === 1 ? "campaign" : "campaigns"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
            {error}
          </div>
        ) : promotions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-16 text-center dark:border-slate-700">
            <Sparkles className="mx-auto h-9 w-9 text-orange-500" />
            <h3 className="mt-4 text-xl font-bold">No live promotions at the moment</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Check back soon, or browse products with an active price discount.
            </p>
            <Link
              href="/shop?offers=1"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              Browse discounted products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {promotions.map((promotion) => {
              const image =
                promotion.bannerImage ||
                promotion.products.find((product) => product.mainImage)?.mainImage;
              return (
                <Link
                  key={promotion._id}
                  href={`/promotions/${promotion.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-orange-400/60 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-orange-950 via-slate-900 to-slate-950">
                    {image && !failedImages[promotion._id] ? (
                      <Image
                        src={image}
                        alt={`${promotion.title} offer`}
                        fill
                        unoptimized
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                        onError={() =>
                          setFailedImages((previous) => ({
                            ...previous,
                            [promotion._id]: true,
                          }))
                        }
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="h-14 w-14 text-orange-400/80" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <span className="absolute bottom-4 left-4 rounded-full bg-orange-600 px-3 py-1.5 text-xs font-extrabold text-white">
                      {formatPromotionDiscount(promotion)}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-extrabold transition-colors group-hover:text-orange-600 dark:group-hover:text-orange-400">
                        {promotion.title}
                      </h3>
                      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-orange-600 transition-transform group-hover:translate-x-1 dark:text-orange-400" />
                    </div>
                    {promotion.summary && (
                      <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                        {promotion.summary}
                      </p>
                    )}
                    <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {promotion.products.length} selected products
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
