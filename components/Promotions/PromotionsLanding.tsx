"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import GamingCtaBanner from "../HomePage/GamingCtaBanner";
import {
  getCouponOfTheDay,
  getStorePromotions,
  type StoreCoupon,
  type StorePromotion,
} from "@/services/promotionService";
import { OfferCard } from "./OfferCard";
import { OfferFilterBar } from "./OfferFilterBar";
import { PromotionsEditorialBlocks } from "./PromotionsEditorialBlocks";
import { PromotionsHero } from "./PromotionsHero";
import { PromotionSection } from "./PromotionSection";
import {
  OFFER_TYPE_LABELS,
  ZONE_SECTIONS,
  getZonePalette,
  resolveCardVariant,
  type OfferTypeFilter,
  type PageTheme,
  type SortOption,
  type ZoneFilter,
} from "./types";

const toOffer = (promotion: StorePromotion) => ({
  id: promotion.slug,
  type: promotion.offerType,
  zone: promotion.zone === "All" ? "Sports" : promotion.zone,
  big: promotion.bigBadge || (
    promotion.discountType === "percentage"
      ? `${promotion.discountValue}%`
      : promotion.discountType === "fixed"
        ? `৳${promotion.discountValue}`
        : promotion.discountType === "bogo"
          ? "2+1"
          : "Bundle"
  ),
  title: promotion.title,
  description: promotion.summary || promotion.description,
  code: promotion.couponCode || undefined,
  endsIn: promotion.endsAt
    ? `${Math.max(0, Math.ceil((new Date(promotion.endsAt).getTime() - Date.now()) / 3600000))}h`
    : undefined,
  endsAt: promotion.endsAt,
  stockLeft: promotion.stockLeft ?? undefined,
  featured: promotion.featured,
});

export default function PromotionsLanding({
  initialZone = "All zones",
  initialView = "all",
}: {
  initialZone?: ZoneFilter;
  initialView?: "all" | "ending-soon";
} = {}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const [offerType, setOfferType] = useState<OfferTypeFilter>("All");
  const [zone, setZone] = useState<ZoneFilter>(initialZone);
  const [view] = useState<"all" | "ending-soon">(initialView);
  const [dark, setDark] = useState(false);
  const [promotions, setPromotions] = useState<StorePromotion[]>([]);
  const [couponOfTheDay, setCouponOfTheDay] = useState<StoreCoupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const loadingToastId = "promotions-page-loading";
    setLoading(true);
    toast.loading("Loading live offers…", { id: loadingToastId });
    Promise.all([
      getStorePromotions(controller.signal),
      getCouponOfTheDay(controller.signal).catch((error: unknown) => {
        console.error("Could not load coupon of the day:", error);
        return null;
      }),
    ])
      .then(([items, coupon]) => {
        if (!active) return;
        setPromotions(items);
        setCouponOfTheDay(coupon);
        setLoadError(null);
        toast.dismiss(loadingToastId);
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof Error && error.name === "AbortError")) return;
        const message = error instanceof Error ? error.message : "Could not load offers";
        setLoadError(message);
        toast.error(message, { id: loadingToastId });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
      toast.dismiss(loadingToastId);
    };
  }, []);

  const offers = useMemo(() => promotions.map(toOffer), [promotions]);

  useEffect(() => {
    const syncTheme = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark") ||
        document.documentElement.classList.contains("dark-theme");
      setDark(isDark);
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: offers.length };
    for (const { key } of OFFER_TYPE_LABELS) {
      if (key !== "All") result[key] = offers.filter((offer) => offer.type === key).length;
    }
    return result;
  }, [offers]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let result = offers.filter((offer) => {
      const matchesView = view !== "ending-soon" || offer.featured === true;
      const matchesType = offerType === "All" || offer.type === offerType;
      const matchesZone = zone === "All zones" || offer.zone === zone;
      const matchesQuery =
        normalizedQuery === "" ||
        offer.title.toLowerCase().includes(normalizedQuery) ||
        offer.description.toLowerCase().includes(normalizedQuery) ||
        (offer.code ?? "").toLowerCase().includes(normalizedQuery) ||
        offer.zone.toLowerCase().includes(normalizedQuery);
      return matchesView && matchesType && matchesZone && matchesQuery;
    });

    if (sort === "featured") {
      result = [...result].sort(
        (left, right) => Number(Boolean(right.featured)) - Number(Boolean(left.featured)),
      );
    } else if (sort === "discount") {
      result = [...result].sort((left, right) => parseInt(right.big, 10) - parseInt(left.big, 10));
    } else if (sort === "ending") {
      const now = Date.now();
      const getEndTime = (value?: string) => {
        const endTime = value ? Date.parse(value) : Number.NaN;
        return Number.isFinite(endTime) && endTime >= now
          ? endTime
          : Number.POSITIVE_INFINITY;
      };
      result = [...result].sort((left, right) => {
        const difference = getEndTime(left.endsAt) - getEndTime(right.endsAt);
        return difference || left.title.localeCompare(right.title);
      });
    }
    return result;
  }, [offerType, offers, query, sort, view, zone]);

  const endingSoon = useMemo(() => offers.filter((offer) => offer.featured), [offers]);
  const isFiltering =
    view === "ending-soon" ||
    offerType !== "All" ||
    zone !== "All zones" ||
    query.trim() !== "" ||
    sort !== "featured";

  const theme: PageTheme = {
    pageBg: dark ? "#0a0a0b" : "#ffffff",
    pageText: dark ? "#f5f5f5" : "#111827",
    cardBg: dark ? "#1c1c1c" : "#ffffff",
    cardBorder: dark ? "#2e2e2e" : "#e5e7eb",
    subBg: dark ? "#1a1a1a" : "#f8fafc",
    chipBg: dark ? "#1c1c1c" : "#ffffff",
    chipBorder: dark ? "#333333" : "#d1d5db",
    chipText: dark ? "#e6e6e6" : "#1f2937",
    chipActiveBg: dark ? "#f5f5f5" : "#111827",
    chipActiveText: dark ? "#111111" : "#ffffff",
    inputBg: dark ? "#1c1c1c" : "#ffffff",
    inputBorder: dark ? "#333333" : "#d1d5db",
    inputText: dark ? "#f5f5f5" : "#111827",
    muted: dark ? "#bdbdbd" : "#4b5563",
    subtle: dark ? "#8f8f8f" : "#6b7280",
    filterBorder: dark ? "#262626" : "#e5e7eb",
  };

  return (
    <main
      data-dc-tpl="25"
      className="flex w-full flex-col gap-9 pb-20 pt-9 transition-colors duration-300"
      style={{ backgroundColor: theme.pageBg, color: theme.pageText }}
    >
      {/* Hero */}
      <div className="mx-auto w-full max-w-7xl px-6">
        <PromotionsHero
          dark={dark}
          theme={theme}
          offers={offers}
          coupon={couponOfTheDay}
        />
      </div>

      {/* CTA Banner */}
      <div className="mx-auto w-full">
        <GamingCtaBanner />
      </div>

      {/* Filter Bar */}
      <div className="mx-auto w-full max-w-7xl px-6">
        <OfferFilterBar
          dark={dark}
          theme={theme}
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          offerType={offerType}
          onOfferTypeChange={(value) => setOfferType(value as OfferTypeFilter)}
          offerTypeLabels={OFFER_TYPE_LABELS}
          counts={counts}
          zone={zone}
          onZoneChange={setZone}
          filteredCount={filtered.length}
          totalCount={offers.length}
        />
      </div>

      {loading && (
        <div
          className="mx-auto w-full max-w-7xl px-6"
          aria-live="polite"
          aria-label="Loading live offers"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-[20px]"
                style={{
                  backgroundColor: dark ? "#1c1c1c" : "#f1f5f9",
                }}
              />
            ))}
          </div>
          <p className="mt-4 text-sm" style={{ color: theme.muted }}>
            Loading live offers…
          </p>
        </div>
      )}
      {loadError && (
        <div className="mx-auto w-full max-w-7xl px-6 text-sm text-red-500">{loadError}</div>
      )}

      {!isFiltering && (
        <div className="mx-auto w-full max-w-7xl px-6">
          <PromotionSection
            title="Ending soon"
            eyebrow="HURRY"
            description="Flash deals and clearance that close within 48 hours."
            actionLabel={`See all ${endingSoon.length} →`}
            actionHref="/promotions/ending-soon"
            dark={dark}
            background={theme.subBg}
          >
            {endingSoon.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                variant={offer.stockLeft != null ? "clearance" : "default"}
                dark={dark}
              />
            ))}
          </PromotionSection>
        </div>
      )}

      {!isFiltering &&
        ZONE_SECTIONS.map(({ zone: sectionZone, code, description }, index) => {
          const palette = getZonePalette(sectionZone, dark);
          const zoneOffers = offers.filter((offer) => offer.zone === sectionZone && !offer.featured);
          if (zoneOffers.length === 0) return null;

          const widthClass = index % 2 === 0 ? "max-w-7xl" : "max-w-7xl";

          return (
            <div key={sectionZone} className="contents">
              <div className={`mx-auto w-full px-6 ${widthClass}`}>
                <PromotionSection
                  title={`${sectionZone} Zone`}
                  eyebrow={code}
                  description={description}
                  actionLabel={`See all ${zoneOffers.length} in ${sectionZone} →`}
                  actionHref={`/promotions/zone/${encodeURIComponent(sectionZone)}`}
                  dark={dark}
                  background={palette.sectionBg}
                  accent={palette.accent}
                >
                  {zoneOffers.map((offer) => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      variant={resolveCardVariant(offer)}
                      dark={dark}
                    />
                  ))}
                </PromotionSection>
              </div>

              {/* 2nd zone-er por static CTA, left-image/right-content & perks blocks */}
              {index === 1 && (
                <div className="mx-auto w-full max-w-7xl px-6">
                  <PromotionsEditorialBlocks
                    dark={dark}
                    theme={theme}
                    coupon={couponOfTheDay}
                  />
                </div>
              )}
            </div>
          );
        })}

      {isFiltering && (
        <section className="mx-auto flex w-full max-w-7xl flex-wrap gap-4 px-6">
          {filtered.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              variant={resolveCardVariant(offer)}
              dark={dark}
            />
          ))}
          {filtered.length === 0 && (
            <div className="text-sm" style={{ color: theme.muted }}>
              No offers match your filters.
            </div>
          )}
        </section>
      )}
    </main>
  );
}
