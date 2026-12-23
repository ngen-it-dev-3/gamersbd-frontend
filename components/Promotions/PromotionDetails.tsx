"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Package, Sparkles } from "lucide-react";
import {
  formatPromotionDiscount,
  formatTaka,
  getStorePromotion,
  type StorePromotion,
} from "@/services/promotionService";

export default function PromotionDetails() {
  const params = useParams<{ slug: string }>();
  const [promotion, setPromotion] = useState<StorePromotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!params.slug) return;
    const controller = new AbortController();
    getStorePromotion(params.slug, controller.signal)
      .then(setPromotion)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Could not load this offer");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [params.slug]);

  if (loading) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl animate-pulse px-4 py-12">
        <div className="h-72 rounded-3xl bg-slate-100 dark:bg-slate-900" />
        <div className="mt-8 h-8 w-1/3 rounded bg-slate-100 dark:bg-slate-900" />
      </main>
    );
  }

  if (error || !promotion) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-start justify-center px-4 py-12">
        <p role="alert" className="text-lg font-bold">
          {error || "Promotion not found"}
        </p>
        <Link
          href="/promotions"
          className="mt-4 inline-flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400"
        >
          <ArrowLeft className="h-4 w-4" /> Back to all offers
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      <section className="relative isolate min-h-[340px] overflow-hidden bg-slate-950 sm:min-h-[460px]">
        {promotion.bannerImage && !failedImages.banner ? (
          <Image
            src={promotion.bannerImage}
            alt={`${promotion.title} campaign banner`}
            fill
            unoptimized
            priority
            sizes="100vw"
            onError={() =>
              setFailedImages((previous) => ({ ...previous, banner: true }))
            }
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-orange-950 via-slate-900 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" />
        <div className="relative mx-auto flex min-h-[340px] max-w-7xl flex-col justify-center px-4 py-12 sm:min-h-[460px] sm:px-6 lg:px-8">
          <Link
            href="/promotions"
            className="mb-8 inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> All promotions
          </Link>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-orange-600 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white">
            <Sparkles className="h-4 w-4" />
            {formatPromotionDiscount(promotion)}
          </span>
          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-white sm:text-6xl">
            {promotion.title}
          </h1>
          {promotion.summary && (
            <p className="mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
              {promotion.summary}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {promotion.description && (
          <p className="mb-8 max-w-3xl whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
            {promotion.description}
          </p>
        )}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
              Selected for this offer
            </p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Shop campaign products
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Package className="h-4 w-4" />
            {promotion.products.length} products
          </span>
        </div>

        {promotion.products.length === 0 ? (
          <p className="rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            Products in this offer are currently unavailable.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {promotion.products.map((product) => {
              const image = product.mainImage || product.images?.[0];
              const salePrice =
                product.discountPrice && product.discountPrice < product.price
                  ? product.discountPrice
                  : product.price;
              const savings = Math.max(0, product.price - salePrice);
              const inStock = Number(product.stock || 0) > 0;
              return (
                <article
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-orange-400/60 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  <Link
                    href={`/product/${product._id}`}
                    className="group block"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {image && !failedImages[product._id] ? (
                        <Image
                          src={image}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                          onError={() =>
                            setFailedImages((previous) => ({
                              ...previous,
                              [product._id]: true,
                            }))
                          }
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Package className="h-10 w-10 text-slate-400" />
                        </div>
                      )}
                      <span className="absolute left-2 top-2 rounded-full bg-orange-600 px-2 py-1 text-[10px] font-extrabold text-white">
                        {formatPromotionDiscount(promotion)}
                      </span>
                    </div>
                    <div className="p-3 sm:p-4">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-bold group-hover:text-orange-600 dark:group-hover:text-orange-400">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-extrabold text-orange-700 dark:text-orange-300">
                          {formatTaka(salePrice)}
                        </span>
                        {salePrice < product.price && (
                          <span className="text-xs text-slate-500 line-through">
                            {formatTaka(product.price)}
                          </span>
                        )}
                      </div>
                      {savings > 0 && (
                        <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Save {formatTaka(savings)}
                        </p>
                      )}
                      <p className={`mt-2 text-xs font-semibold ${inStock ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                        {inStock ? "In stock" : "Out of stock"}
                      </p>
                    </div>
                  </Link>
                  <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                    <Link
                      href={`/product/${product._id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
                    >
                      View product <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
