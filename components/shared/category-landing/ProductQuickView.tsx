"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Heart, Star, X } from "lucide-react";
import type { LandingProduct } from "@/data/category-landings/types";
import type { StorefrontTheme } from "@/config/storefrontThemes";

interface ProductQuickViewProps {
  product: LandingProduct | null;
  theme: StorefrontTheme;
  isSaved: boolean;
  onClose: () => void;
  onToggleSaved: (productId: string) => void;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ProductQuickView({
  product,
  theme,
  isSaved,
  onClose,
  onToggleSaved,
}: ProductQuickViewProps) {
  useEffect(() => {
    if (!product) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-preview-title"
        className="relative my-auto grid w-full max-w-4xl overflow-hidden rounded-3xl shadow-2xl md:grid-cols-2"
        style={{ backgroundColor: theme.pageSurface, color: theme.pageText }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product preview"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="relative min-h-72 bg-black/10 sm:min-h-96">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col p-6 sm:p-9">
          <p
            className="text-[11px] font-black uppercase tracking-[0.2em]"
            style={{ color: theme.accent }}
          >
            CURATED PREVIEW
          </p>
          <h2
            id="product-preview-title"
            className="mt-3 text-2xl font-black leading-tight sm:text-3xl"
          >
            {product.name}
          </h2>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <Star className="h-4 w-4 fill-current" style={{ color: theme.accent }} />
            <span className="font-bold">{product.rating.toFixed(1)}</span>
            <span style={{ color: theme.mutedText }}>
              ({product.ratingCount} reviews)
            </span>
          </div>
          <p className="mt-5 text-sm leading-6" style={{ color: theme.mutedText }}>
            {product.description}
          </p>
          {product.ageRange && (
            <p className="mt-4 text-sm font-semibold">
              Suggested age: {product.ageRange.min}–{product.ageRange.max} years
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full px-3 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentStrong }}
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-2xl font-black" style={{ color: theme.accent }}>
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm line-through" style={{ color: theme.mutedText }}>
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          <div className="mt-auto flex flex-wrap gap-3 pt-7">
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={() => onToggleSaved(product.id)}
              className="inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-bold transition hover:brightness-110"
              style={{ borderColor: theme.accent, color: theme.accent }}
            >
              <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
              {isSaved ? "Saved" : "Save pick"}
            </button>
            <Link
              href={`/product/${product.id}`}
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
              style={{ backgroundColor: theme.accentStrong }}
            >
              View product <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-4 text-[11px]" style={{ color: theme.mutedText }}>
            Price and stock are loaded from the live product catalog.
          </p>
        </div>
      </section>
    </div>
  );
}
