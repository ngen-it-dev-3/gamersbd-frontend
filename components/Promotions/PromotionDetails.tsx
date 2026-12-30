"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Package,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  formatPromotionDiscount,
  formatTaka,
  getStorePromotion,
  type StorePromotion,
} from "@/services/promotionService";
import { getZonePalette, type Zone } from "./types";
import { NO_IMAGE_FALLBACK } from "@/services/imageFallback";

export default function PromotionDetails() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const [promotion, setPromotion] = useState<StorePromotion | null>(null);
  const [apiProducts, setApiProducts] = useState<StorePromotion["products"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark") ||
        document.documentElement.classList.contains("dark-theme");
      setDark(isDark);
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getStorePromotion(slug, controller.signal)
      .then((data) => {
        setPromotion(data);
        setApiProducts(Array.isArray(data.products) ? data.products : []);
      })
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Could not load this offer");
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  const activeZone: Zone =
    promotion?.zone && promotion.zone !== "All"
      ? promotion.zone
      : "Gym";

  const palette = getZonePalette(activeZone, dark);

  const heroTitle =
    promotion?.title ||
    slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ||
    "Special Offer";

  const discountLabel = promotion
    ? formatPromotionDiscount(promotion)
    : "SPECIAL DEAL";

  const heroSummary =
    promotion?.summary ||
    "Handpicked deals available for a limited time.";

  if (loading) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-8">
          <div className="h-72 rounded-3xl bg-slate-100 dark:bg-slate-900 sm:h-96" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[3/4] rounded-2xl border border-slate-200/70 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-4 py-14 sm:px-6">
        <div className="w-full rounded-3xl border border-slate-200 bg-slate-50/80 p-8 dark:border-slate-800 dark:bg-slate-900/60">
          <p role="alert" className="text-xl font-extrabold text-slate-900 dark:text-white">
            {error}
          </p>
          <Link
            href="/promotions"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to all promotions</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[75vh] bg-white text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      {/* Hero Section */}
      <section
        className={`relative isolate min-h-[340px] overflow-hidden bg-slate-950 sm:min-h-[430px] ${
          promotion?.template === "minimal" ? "sm:min-h-[300px]" : ""
        }`}
      >
        {promotion?.bannerImage && !failedImages.banner ? (
          <Image
            src={promotion.bannerImage}
            alt={`${heroTitle} campaign banner`}
            fill
            unoptimized
            priority
            sizes="100vw"
            onError={() => setFailedImages((prev) => ({ ...prev, banner: true }))}
            className="object-cover"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 82% 20%, ${palette.accent}38, transparent 45%), linear-gradient(135deg, #111827 0%, #090d16 100%)`,
            }}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/25" />

        <div className="relative mx-auto flex min-h-[340px] max-w-7xl flex-col justify-between px-4 py-8 sm:min-h-[430px] sm:px-6 sm:py-12 lg:px-8">
          <Link
            href="/promotions"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition hover:bg-white/20 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All promotions</span>
          </Link>

          <div className="my-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              {promotion?.template === "countdown" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950">
                  <Clock className="h-3.5 w-3.5" />
                  Limited time
                </span>
              )}
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm"
                style={{ backgroundColor: palette.accent, color: palette.chipText }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {discountLabel}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
                <Tag className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                {activeZone} Zone
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs font-semibold text-white/85 backdrop-blur-sm">
                <Package className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                {apiProducts.length} {apiProducts.length === 1 ? "product" : "products"}
              </span>
            </div>

            <h1
              className={`mt-4 font-['Space_Grotesk'] font-bold tracking-tight text-white ${
                promotion?.template === "hero"
                  ? "text-5xl sm:text-7xl"
                  : "text-4xl sm:text-6xl"
              }`}
            >
              {heroTitle}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-lg">
              {heroSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-white/75">
            {promotion && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                Active store promotion
              </span>
            )}
            {promotion?.couponCode && (
              <span className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 font-['Space_Grotesk'] text-xs font-bold tracking-wider text-white">
                CODE: {promotion.couponCode}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {promotion?.description && (
          <div className="mb-8 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50 sm:p-6">
            <p className="max-w-4xl whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
              {promotion.description}
            </p>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: palette.accent }}
            >
              Eligible items
            </p>
            <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold tracking-tight sm:text-3xl">
              Shop campaign products
            </h2>
          </div>

          <span className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {apiProducts.length} {apiProducts.length === 1 ? "item" : "items"}
          </span>
        </div>

        {apiProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold">No products found for this offer</h3>
            <Link
              href="/promotions"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white transition hover:opacity-90 dark:bg-white dark:text-slate-950"
            >
              <span>Browse all promotions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {apiProducts.map((product) => {
              const image = product.mainImage || product.images?.[0];
              const salePrice =
                product.discountPrice && product.discountPrice < product.price
                  ? product.discountPrice
                  : product.price;
              const savings = Math.max(0, product.price - salePrice);
              const inStock = Number(product.stock ?? 10) > 0;

              return (
                <article
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <Link href={`/product/${product._id}`} className="flex flex-1 flex-col">
                    <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800/80">
                      {image && !failedImages[product._id] ? (
                        <Image
                          src={image}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [product._id]: true }))
                          }
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <Image
                          src={NO_IMAGE_FALLBACK}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                          className="object-cover"
                        />
                      )}

                      <span
                        className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide shadow-sm"
                        style={{ backgroundColor: palette.accent, color: palette.chipText }}
                      >
                        {discountLabel}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-snug text-slate-900 transition-colors dark:text-white">
                        {product.name}
                      </h3>

                      <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2">
                        <span
                          className="font-['Space_Grotesk'] text-base font-bold sm:text-lg"
                          style={{ color: palette.accent }}
                        >
                          {formatTaka(salePrice)}
                        </span>
                        {salePrice < product.price && (
                          <span className="text-xs text-slate-400 line-through">
                            {formatTaka(product.price)}
                          </span>
                        )}
                      </div>

                      {savings > 0 && (
                        <p className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          Save {formatTaka(savings)}
                        </p>
                      )}

                      <div className="mt-auto pt-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            inStock
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              inStock ? "bg-emerald-500" : "bg-red-500"
                            }`}
                          />
                          {inStock ? "In stock" : "Out of stock"}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4">
                    <Link
                      href={`/product/${product._id}`}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold no-underline transition hover:brightness-110"
                      style={{ backgroundColor: palette.accent, color: palette.chipText }}
                    >
                      <span>View product</span>
                      <ArrowRight className="h-3.5 w-3.5" />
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
