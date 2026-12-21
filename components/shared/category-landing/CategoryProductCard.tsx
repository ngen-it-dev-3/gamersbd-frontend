"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart, Star } from "lucide-react";
import type { LandingProduct } from "@/data/category-landings/types";
import type { StorefrontTheme } from "@/config/storefrontThemes";

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";
export const WISHLIST_SYNC_EVENT = "gamersbd:wishlist-updated";

interface CategoryProductCardProps {
  product: LandingProduct;
  theme: StorefrontTheme;
  isSaved: boolean;
  onToggleSaved: (productId: string) => void;
  onQuickView: (product: LandingProduct) => void;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function sanitizeImageSrc(src?: string | null): string | null {
  if (typeof src !== "string") return null;
  const trimmed = src.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export default function CategoryProductCard({
  product,
  theme,
  isSaved,
  onToggleSaved,
  onQuickView,
}: CategoryProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
    setFallbackFailed(false);
  }, [product.id, product.image]);

  const primarySrc = sanitizeImageSrc(product.image);
  const imageSrc =
    primarySrc && !imageFailed
      ? primarySrc
      : !fallbackFailed
        ? FALLBACK_PRODUCT_IMAGE
        : null;

  const handleImageError = () => {
    if (primarySrc && !imageFailed) {
      setImageFailed(true);
    } else {
      setFallbackFailed(true);
    }
  };

  const handleWishlistClick = () => {
    const nextSavedState = !isSaved;
    onToggleSaved(product.id);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(WISHLIST_SYNC_EVENT, {
          detail: {
            productId: product.id,
            product,
            saved: nextSavedState,
          },
        }),
      );
    }
  };

  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null;

  return (
    <article
      className="group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 hover:shadow-xl"
      style={{
        backgroundColor: theme.cardSurface,
        borderColor: `${theme.accent}30`,
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-black/5">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={product.imageAlt || product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 88vw, (max-width: 1024px) 42vw, 24vw"
            onError={handleImageError}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-black p-4 text-center">
            <span className="line-clamp-2 text-xs font-extrabold uppercase tracking-wider text-white/80">
              {product.name}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
        {product.badge && (
          <span
            className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-[10px] font-black tracking-[0.12em] text-white shadow-sm"
            style={{ backgroundColor: theme.accentStrong }}
          >
            {product.badge}
          </span>
        )}
        {discount !== null && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-gray-900">
            SAVE {discount}%
          </span>
        )}
        <button
          type="button"
          aria-label={isSaved ? `Unsave ${product.name}` : `Save ${product.name}`}
          aria-pressed={isSaved}
          onClick={handleWishlistClick}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:scale-105 hover:bg-black/70"
        >
          <Heart
            className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
            style={isSaved ? { color: theme.accent } : undefined}
          />
        </button>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] font-black uppercase tracking-[0.15em]"
            style={{ color: theme.accentStrong }}
          >
            {product.subcategoryName || product.subcategoryId.replace(/-/g, " ")}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold">
            <Star
              className="h-3.5 w-3.5 fill-current"
              style={{ color: theme.accent }}
            />
            {product.rating.toFixed(1)}
            <span style={{ color: theme.mutedText }}>({product.ratingCount})</span>
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-11 text-sm font-bold leading-5 sm:text-base">
          {product.name}
        </h3>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-lg font-black" style={{ color: theme.accentStrong }}>
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs line-through" style={{ color: theme.mutedText }}>
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition hover:brightness-110"
          style={{
            backgroundColor: theme.accentSoft,
            color: theme.accentStrong,
          }}
        >
          Quick preview
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}