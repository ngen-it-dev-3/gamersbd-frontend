"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { Loader2, RefreshCw, ArrowRight, Sparkles } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string | null;
  image?: unknown;
  parent?: { _id: string; name: string } | string | null;
  level?: number;
  isActive?: boolean;
}

interface OffersDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

const FALLBACK_OFFER_IMAGE = "/images/sale.jfif";

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  return "image/png";
};

const normalizeImage = (input: unknown, apiUrl: string): string => {
  if (!input) return FALLBACK_OFFER_IMAGE;

  if (typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;
    return normalizeImage(
      obj.dataUrl ??
      obj.base64 ??
      obj.url ??
      obj.secure_url ??
      obj.src ??
      obj.path,
      apiUrl
    );
  }

  if (typeof input !== "string") return FALLBACK_OFFER_IMAGE;
  const trimmed = input.trim();
  if (!trimmed) return FALLBACK_OFFER_IMAGE;

  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return `data:${detectBase64Mime(compact)};base64,${compact}`;
  }

  return `${apiUrl.replace(/\/+$/, "")}/${trimmed.replace(/^\/+/, "")}`;
};

const isOfferCategory = (cat: Category): boolean => {
  const slug = (cat.slug || "").toLowerCase();
  const name = (cat.name || "").toLowerCase();

  return (
    slug.includes("today") ||
    slug.includes("deal") ||
    slug.includes("flash") ||
    slug.includes("bundle") ||
    slug.includes("gift") ||
    slug.includes("offer") ||
    name.includes("today") ||
    name.includes("deal") ||
    name.includes("flash") ||
    name.includes("bundle") ||
    name.includes("gift")
  );
};

const getOfferTheme = (offerName: string) => {
  const name = offerName.toLowerCase();
  if (name.includes("today") || name.includes("deal")) {
    return {
      icon: "⭐",
      badgeClass: "bg-sky-600 text-white",
      badge: "Daily Deal",
      discount: "Up to 70% OFF",
    };
  }
  if (name.includes("flash")) {
    return {
      icon: "⚡",
      badgeClass: "bg-orange-600 text-white",
      badge: "Limited Time",
      discount: "Up to 50% OFF",
    };
  }
  if (name.includes("bundle")) {
    return {
      icon: "🎁",
      badgeClass: "bg-purple-600 text-white",
      badge: "Save More",
      discount: "Combo Savings",
    };
  }
  if (name.includes("gift")) {
    return {
      icon: "💝",
      badgeClass: "bg-rose-600 text-white",
      badge: "Instant Code",
      discount: "Gift Cards",
    };
  }
  return {
    icon: "🏷️",
    badgeClass: "bg-amber-500 text-gray-950",
    badge: "Special Offer",
    discount: "Hot Deal",
  };
};

export default function OffersDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: OffersDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [offers, setOffers] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-server.ngengroup.org";

  const fetchOffers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${apiUrl}/api/categories`, { signal });
        if (!response.ok) {
          throw new Error(`Failed to fetch categories (${response.status})`);
        }

        const result = await response.json();
        const rawList: Category[] = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];

        const activeCategories = rawList.filter((cat) => cat.isActive !== false);
        const matchedOffers = activeCategories.filter(isOfferCategory);

        // Fallback to active categories if no offer-specific slug/name exists yet
        const finalList = (
          matchedOffers.length > 0 ? matchedOffers : activeCategories
        ).slice(0, 4);

        setOffers(finalList);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        console.error("Error loading offers dropdown:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load special offers"
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchOffers(controller.signal);
    return () => controller.abort();
  }, [fetchOffers]);

  const handleLinkClick = useCallback(() => {
    onCloseDropdown?.();
  }, [onCloseDropdown]);

  const containerPositionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  return (
    <div
      ref={dropdownRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`bg-[#1a1a1a] dark:bg-white max-w-7xl mx-auto shadow-2xl border-t border-white/10 dark:border-gray-200 py-8 ${containerPositionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-7 pb-4 border-b border-white/10 dark:border-gray-200">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-400 dark:text-orange-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Limited Time</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white dark:text-gray-900">
              Special Offers &amp; Deals
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-600 mt-0.5">
              Explore seasonal discounts, bundles, and gift cards
            </p>
          </div>

          <Link
            href="/shop"
            onClick={handleLinkClick}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-400 hover:text-orange-300 dark:text-orange-600 dark:hover:text-orange-700 transition-colors self-start sm:self-auto"
          >
            <span>Browse All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="text-center">
              <Loader2 className="w-9 h-9 text-orange-500 animate-spin mx-auto mb-2.5" />
              <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-600">
                Loading special offers...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="text-center py-12 rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-sm font-semibold text-red-400 mb-1">
              Failed to load offers
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-600 mb-4">
              {error}
            </p>
            <button
              type="button"
              onClick={() => fetchOffers()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && offers.length === 0 && (
          <div className="text-center py-12 rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-sm text-gray-400 dark:text-gray-600">
              No special offer categories available right now.
            </p>
          </div>
        )}

        {/* Offers Grid */}
        {!loading && !error && offers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {offers.map((offer) => {
              const theme = getOfferTheme(offer.name);
              const imgSrc = brokenImages[offer._id]
                ? FALLBACK_OFFER_IMAGE
                : normalizeImage(offer.image, apiUrl);

              return (
                <Link
                  key={offer._id}
                  href={`/categories/${offer._id}`}
                  onClick={handleLinkClick}
                  className="group flex flex-col justify-between rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200 hover:border-orange-500/50 overflow-hidden transition-all duration-200"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden bg-gray-900">
                      <img
                        src={imgSrc}
                        alt={offer.name}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [offer._id]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full shadow ${theme.badgeClass}`}
                      >
                        <span>{theme.icon}</span>
                        <span>{theme.badge}</span>
                      </span>

                      <span className="absolute bottom-3 right-3 bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                        {theme.discount}
                      </span>
                    </div>

                    <div className="p-4">
                      <h4 className="text-base font-bold text-white dark:text-gray-900 group-hover:text-orange-400 dark:group-hover:text-orange-600 transition-colors line-clamp-1">
                        {offer.name}
                      </h4>
                      <p className="text-xs text-gray-400 dark:text-gray-600 mt-1 line-clamp-2 min-h-[2rem]">
                        {offer.description ||
                          "Explore curated items and exclusive deals in this collection."}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between text-xs font-semibold text-orange-400 dark:text-orange-600">
                    <span>Shop Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}