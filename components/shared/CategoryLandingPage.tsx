"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { storefrontThemes } from "@/config/storefrontThemes";
import {
  categoryLandingPages,
  type LandingVariant,
} from "@/data/category-landings";
import type { LandingProduct } from "@/data/category-landings/types";
import CategoryProductCard from "./category-landing/CategoryProductCard";
import ProductQuickView from "./category-landing/ProductQuickView";

const SAVED_PICKS_KEY = "gamersbd-category-landing-saved";
const allLandingProductIds = Object.values(categoryLandingPages).flatMap(
  (landing) => landing.products.map((product) => product.id),
);

const kidsAgeGroups = [
  { id: "2-4", label: "2–4 yrs", min: 2, max: 4 },
  { id: "5-7", label: "5–7 yrs", min: 5, max: 7 },
  { id: "8-10", label: "8–10 yrs", min: 8, max: 10 },
  { id: "11+", label: "11+ yrs", min: 11, max: 99 },
];

const valueProps = [
  {
    icon: Truck,
    title: "Delivery made easy",
    description: "Clear delivery options from checkout to your door.",
  },
  {
    icon: ShieldCheck,
    title: "Shop with confidence",
    description: "Helpful product details and support when you need it.",
  },
  {
    icon: PackageCheck,
    title: "Picks for every day",
    description: "Explore gear, gifts, and ideas across the store.",
  },
  {
    icon: Headphones,
    title: "A real team to ask",
    description: "Our team is here to help you choose with confidence.",
  },
];

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CategoryLandingPage({
  variant,
}: {
  variant: LandingVariant;
}) {
  const data = categoryLandingPages[variant];
  const theme = storefrontThemes[data.route];
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [search, setSearch] = useState("");
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<LandingProduct | null>(
    null,
  );

  useEffect(() => {
    setActiveHeroIndex(0);
    setSelectedSubcategory("all");
    setSelectedAgeGroup("all");
    setSortBy("featured");
    setSearch("");
    setQuickViewProduct(null);
  }, [variant]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVED_PICKS_KEY);
      if (!saved) return;
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setSavedProductIds(
          parsed.filter((productId): productId is string =>
            allLandingProductIds.includes(productId),
          ),
        );
      }
    } catch (error) {
      console.error("Could not load saved category picks:", error);
      toast.error("Saved picks could not be loaded on this device.");
    }
  }, []);

  const productById = useMemo(
    () => new Map(data.products.map((product) => [product.id, product])),
    [data.products],
  );
  const heroProducts = data.heroProductIds
    .map((id) => productById.get(id))
    .filter((product): product is LandingProduct => Boolean(product));
  const trendingProducts = data.trendingProductIds
    .map((id) => productById.get(id))
    .filter((product): product is LandingProduct => Boolean(product));
  const topPicks = data.topPickProductIds
    .map((id) => productById.get(id))
    .filter((product): product is LandingProduct => Boolean(product));
  const activeHeroProduct = heroProducts[activeHeroIndex] || heroProducts[0];
  const isKids = variant === "kids";

  const visibleProducts = useMemo(() => {
    let filtered = data.products.filter((product) => {
      const matchesSubcategory =
        selectedSubcategory === "all" ||
        product.subcategoryId === selectedSubcategory;
      const selectedAge = kidsAgeGroups.find(
        (group) => group.id === selectedAgeGroup,
      );
      const matchesAge =
        !isKids ||
        !selectedAge ||
        selectedAgeGroup === "all" ||
        (product.ageRange !== undefined &&
          product.ageRange.min <= selectedAge.max &&
          product.ageRange.max >= selectedAge.min);
      const searchableText = [
        product.name,
        product.description,
        ...product.tags,
        product.subcategoryId,
      ]
        .join(" ")
        .toLowerCase();
      return (
        matchesSubcategory &&
        matchesAge &&
        searchableText.includes(search.trim().toLowerCase())
      );
    });

    if (sortBy === "price-low") {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      filtered = [...filtered].sort(
        (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
      );
    }

    return filtered;
  }, [
    data.products,
    isKids,
    search,
    selectedAgeGroup,
    selectedSubcategory,
    sortBy,
  ]);

  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const toggleSaved = useCallback(
    (productId: string) => {
      const nextSaved = savedProductIds.includes(productId)
        ? savedProductIds.filter((id) => id !== productId)
        : [...savedProductIds, productId];
      try {
        window.localStorage.setItem(SAVED_PICKS_KEY, JSON.stringify(nextSaved));
        setSavedProductIds(nextSaved);
        toast.success(
          nextSaved.includes(productId) ? "Saved to your picks" : "Removed from saved picks",
        );
      } catch (error) {
        console.error("Could not update saved category picks:", error);
        toast.error("This pick could not be saved on this device.");
      }
    },
    [savedProductIds],
  );

  const scrollToProducts = () => {
    document
      .getElementById("landing-products")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectSubcategory = (subcategoryId: string) => {
    setSelectedSubcategory(subcategoryId);
    setSelectedAgeGroup("all");
    scrollToProducts();
  };

  const clearFilters = () => {
    setSelectedSubcategory("all");
    setSelectedAgeGroup("all");
    setSearch("");
    setSortBy("featured");
  };

  return (
    <main
      className="min-h-screen transition-colors duration-500"
      style={{ backgroundColor: theme.pageSurface, color: theme.pageText }}
    >
      {/* 1. Hero spotlight */}
      <section
        className="relative isolate overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at 75% 15%, ${theme.accent}40, transparent 34%), linear-gradient(120deg, ${theme.heroStart}, ${theme.heroEnd})`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-[30rem] w-[30rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-16 h-96 w-96 rounded-full border border-white/10"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white/65 transition hover:text-white"
            >
              GamersBD <span className="text-white/35">/</span> {data.eyebrow}
            </Link>
            <p
              className="mt-8 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black tracking-[0.2em] text-white"
              style={{
                borderColor: `${theme.accent}80`,
                backgroundColor: `${theme.accent}24`,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              CURATED FOR YOUR NEXT {data.eyebrow.replace("THE ", "")}
            </p>
            <h1 className="mt-5 text-5xl font-black leading-[0.96] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
              {data.title}{" "}
              <span style={{ color: theme.accent }}>{data.highlight}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
              {data.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#landing-products"
                className="group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 hover:brightness-110"
                style={{ backgroundColor: theme.accent, color: "#111" }}
              >
                Explore the edit
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              {activeHeroProduct && (
                <button
                  type="button"
                  onClick={() => setQuickViewProduct(activeHeroProduct)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Preview spotlight
                </button>
              )}
            </div>
            <div className="mt-10 flex items-center gap-3">
              <span
                className="h-px w-8"
                style={{ backgroundColor: theme.accent }}
              />
              <span className="text-xs font-semibold tracking-wide text-white/60">
                {data.heroNote}
              </span>
              <span className="text-xs text-white/40">
                {String(activeHeroIndex + 1).padStart(2, "0")} /{" "}
                {String(heroProducts.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {activeHeroProduct && (
            <div className="relative mx-auto w-full max-w-[620px]">
              <div className="relative aspect-[1.16/1] overflow-hidden rounded-[2rem] border border-white/15 bg-black/20 shadow-2xl">
                <Image
                  key={activeHeroProduct.id}
                  src={activeHeroProduct.image}
                  alt={activeHeroProduct.imageAlt}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/5" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <div className="flex items-end justify-between gap-5">
                    <div className="min-w-0">
                      <p
                        className="text-[10px] font-black tracking-[0.2em]"
                        style={{ color: theme.accent }}
                      >
                        FEATURED PICK
                      </p>
                      <h2 className="mt-2 line-clamp-2 text-2xl font-black text-white sm:text-3xl">
                        {activeHeroProduct.name}
                      </h2>
                      <p className="mt-2 text-sm font-bold text-white/80">
                        {formatPrice(activeHeroProduct.price)}
                        {activeHeroProduct.compareAtPrice && (
                          <span className="ml-2 font-medium text-white/50 line-through">
                            {formatPrice(activeHeroProduct.compareAtPrice)}
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(activeHeroProduct)}
                      className="hidden shrink-0 rounded-full bg-white px-4 py-3 text-xs font-black text-gray-950 transition hover:scale-105 sm:inline-flex"
                    >
                      Quick look
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {heroProducts.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    aria-pressed={activeHeroIndex === index}
                    onClick={() => setActiveHeroIndex(index)}
                    className="group flex items-center gap-2 overflow-hidden rounded-xl border p-2 text-left transition sm:gap-3 sm:p-3"
                    style={{
                      borderColor:
                        activeHeroIndex === index
                          ? theme.accent
                          : "rgba(255,255,255,.16)",
                      backgroundColor:
                        activeHeroIndex === index
                          ? `${theme.accent}24`
                          : "rgba(0,0,0,.2)",
                    }}
                  >
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:h-12 sm:w-12">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        unoptimized
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[10px] font-bold text-white sm:text-xs">
                        {product.name}
                      </span>
                      <span
                        className="mt-1 block text-[10px] font-semibold"
                        style={{ color: theme.accent }}
                      >
                        {formatPrice(product.price)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Trending storefront strip */}
      <section className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[10px] font-black tracking-[0.2em]"
                style={{ color: theme.accentStrong }}
              >
                TRENDING IN {theme.label.toUpperCase()}
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                The spotlight picks
              </h2>
            </div>
            <span
              className="rounded-full px-3 py-1.5 text-xs font-bold"
              style={{ backgroundColor: theme.accentSoft, color: theme.accentStrong }}
            >
              {trendingProducts.length} editor picks
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trendingProducts.map((product) => (
              <CategoryProductCard
                key={product.id}
                product={product}
                theme={theme}
                isSaved={savedProductIds.includes(product.id)}
                onToggleSaved={toggleSaved}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Shop by subcategory */}
      <section
        className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10"
        style={{ backgroundColor: theme.panelSurface }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-2xl">
            <p
              className="text-[10px] font-black tracking-[0.2em]"
              style={{ color: theme.accentStrong }}
            >
              FIND YOUR LANE
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Shop by subcategory
            </h2>
            <p className="mt-3 text-sm leading-6" style={{ color: theme.mutedText }}>
              Start with what you are into. We’ll narrow the picks to match.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.subcategories.map((subcategory, index) => {
              const count = data.products.filter(
                (product) => product.subcategoryId === subcategory.id,
              ).length;
              return (
                <button
                  key={subcategory.id}
                  type="button"
                  onClick={() => selectSubcategory(subcategory.id)}
                  className="group relative flex min-h-64 items-end overflow-hidden rounded-2xl border border-white/10 text-left text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:min-h-72"
                >
                  <Image
                    src={subcategory.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                  <span
                    className="absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-black tracking-[0.15em] text-white"
                    style={{ backgroundColor: `${theme.accentStrong}e8` }}
                  >
                    0{index + 1} / {count} PICKS
                  </span>
                  <span className="relative z-10 p-5">
                    <span className="block text-xl font-black sm:text-2xl">
                      {subcategory.name}
                    </span>
                    <span className="mt-2 block text-sm leading-5 text-white/75">
                      {subcategory.description}
                    </span>
                    <span
                      className="mt-4 inline-flex items-center gap-2 text-xs font-bold"
                      style={{ color: theme.accent }}
                    >
                      Explore collection
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive product catalog, including kids' age groups */}
      <section
        id="landing-products"
        className="scroll-mt-24 px-5 py-14 sm:px-8 sm:py-16 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 border-b pb-6 sm:flex-row sm:items-end"
            style={{ borderColor: `${theme.accent}35` }}
          >
            <div>
              <p
                className="text-[10px] font-black tracking-[0.2em]"
                style={{ color: theme.accentStrong }}
              >
                THE FULL EDIT
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Explore the collection
              </h2>
              <p className="mt-2 max-w-2xl text-sm" style={{ color: theme.mutedText }}>
                Curated product previews with category filters, ratings, and clear pricing.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex w-fit items-center gap-2 text-sm font-bold transition hover:opacity-70"
              style={{ color: theme.accentStrong }}
            >
              Visit the full store <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2" aria-label="Filter by subcategory">
              <span className="mr-1 text-xs font-bold" style={{ color: theme.mutedText }}>
                Category
              </span>
              {[
                { id: "all", name: "All picks" },
                ...data.subcategories.map(({ id, name }) => ({ id, name })),
              ].map((subcategory) => (
                <button
                  key={subcategory.id}
                  type="button"
                  aria-pressed={selectedSubcategory === subcategory.id}
                  onClick={() => setSelectedSubcategory(subcategory.id)}
                  className="rounded-full border px-3.5 py-2 text-xs font-bold transition"
                  style={
                    selectedSubcategory === subcategory.id
                      ? {
                          color: "#fff",
                          backgroundColor: theme.accentStrong,
                          borderColor: theme.accentStrong,
                        }
                      : {
                          color: theme.pageText,
                          backgroundColor: theme.cardSurface,
                          borderColor: `${theme.accent}40`,
                        }
                  }
                >
                  {subcategory.name}
                </button>
              ))}
            </div>

            {isKids && (
              <div className="flex flex-wrap items-center gap-2" aria-label="Filter toys by age">
                <span className="mr-1 text-xs font-bold" style={{ color: theme.mutedText }}>
                  Age range
                </span>
                {[
                  { id: "all", label: "All ages" },
                  ...kidsAgeGroups.map(({ id, label }) => ({ id, label })),
                ].map((ageGroup) => (
                  <button
                    key={ageGroup.id}
                    type="button"
                    aria-pressed={selectedAgeGroup === ageGroup.id}
                    onClick={() => setSelectedAgeGroup(ageGroup.id)}
                    className="rounded-full border px-3.5 py-2 text-xs font-bold transition"
                    style={
                      selectedAgeGroup === ageGroup.id
                        ? {
                            color: "#fff",
                            backgroundColor: theme.accentStrong,
                            borderColor: theme.accentStrong,
                          }
                        : {
                            color: theme.pageText,
                            backgroundColor: theme.cardSurface,
                            borderColor: `${theme.accent}40`,
                          }
                    }
                  >
                    {ageGroup.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block w-full sm:max-w-xs">
                <span className="sr-only">Search this collection</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search this collection"
                  className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
                  style={{
                    color: theme.pageText,
                    backgroundColor: theme.cardSurface,
                    borderColor: `${theme.accent}40`,
                    ["--tw-ring-color" as string]: theme.accent,
                  }}
                />
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold" style={{ color: theme.mutedText }}>
                  Showing {visibleProducts.length} of {data.products.length}
                  {savedProductIds.length > 0
                    ? ` · ${savedProductIds.length} saved on this device`
                    : ""}
                </span>
                <label
                  className="inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold"
                  style={{
                    color: theme.pageText,
                    backgroundColor: theme.cardSurface,
                    borderColor: `${theme.accent}40`,
                  }}
                >
                  <ArrowDownWideNarrow className="h-4 w-4" style={{ color: theme.accentStrong }} />
                  <span className="sr-only">Sort products</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="bg-transparent outline-none"
                    style={{ color: theme.pageText }}
                    aria-label="Sort products"
                  >
                    <option value="featured">Featured</option>
                    <option value="rating">Top rated</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {visibleProducts.length > 0 ? (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <CategoryProductCard
                  key={product.id}
                  product={product}
                  theme={theme}
                  isSaved={savedProductIds.includes(product.id)}
                  onToggleSaved={toggleSaved}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div
              className="mt-7 rounded-2xl border p-10 text-center"
              style={{
                backgroundColor: theme.cardSurface,
                borderColor: `${theme.accent}40`,
              }}
            >
              <h3 className="text-xl font-black">No picks match those filters</h3>
              <p className="mt-2 text-sm" style={{ color: theme.mutedText }}>
                Try another category, age group, or search term.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full px-5 py-2.5 text-sm font-bold text-white"
                style={{ backgroundColor: theme.accentStrong }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. Curated collections */}
      <section
        className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10"
        style={{ backgroundColor: theme.panelSurface }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[10px] font-black tracking-[0.2em]"
                style={{ color: theme.accentStrong }}
              >
                MADE FOR YOUR MOMENT
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Curated collections
              </h2>
            </div>
            <span className="text-sm" style={{ color: theme.mutedText }}>
              Find a place to start
            </span>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {data.collections.map((collection) => (
              <button
                key={collection.id}
                type="button"
                onClick={() => selectSubcategory(collection.subcategoryId)}
                className="group relative flex min-h-72 items-end overflow-hidden rounded-2xl text-left text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:min-h-80"
              >
                <Image
                  src={collection.image}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <span className="relative z-10 p-6 sm:p-7">
                  <span
                    className="text-[10px] font-black tracking-[0.2em]"
                    style={{ color: theme.accent }}
                  >
                    {collection.eyebrow}
                  </span>
                  <span className="mt-2 block text-2xl font-black sm:text-3xl">
                    {collection.title}
                  </span>
                  <span className="mt-2 block max-w-sm text-sm leading-5 text-white/75">
                    {collection.description}
                  </span>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold">
                    Explore this collection
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Top-rated spotlight */}
      <section className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p
              className="text-[10px] font-black tracking-[0.2em]"
              style={{ color: theme.accentStrong }}
            >
              COMMUNITY FAVORITES
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Top-rated picks
            </h2>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {topPicks.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => setQuickViewProduct(product)}
                className="group flex items-center gap-4 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-lg sm:p-4"
                style={{
                  backgroundColor: theme.cardSurface,
                  borderColor: `${theme.accent}35`,
                }}
              >
                <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                  <span
                    className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black text-white"
                    style={{ backgroundColor: theme.accentStrong }}
                  >
                    {index + 1}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-black tracking-[0.16em]" style={{ color: theme.accentStrong }}>
                    TOP {index + 1} · {product.rating.toFixed(1)} RATING
                  </span>
                  <span className="mt-2 block line-clamp-2 text-base font-bold">
                    {product.name}
                  </span>
                  <span className="mt-2 flex items-center gap-1 text-xs" style={{ color: theme.mutedText }}>
                    <Star className="h-3.5 w-3.5 fill-current" style={{ color: theme.accent }} />
                    {product.rating.toFixed(1)} · {product.ratingCount} reviews
                  </span>
                  <span className="mt-2 block text-sm font-black" style={{ color: theme.accentStrong }}>
                    {formatPrice(product.price)}
                  </span>
                </span>
                <ArrowRight className="mr-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" style={{ color: theme.accentStrong }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Editorial guide banner */}
      <section className="px-5 py-5 sm:px-8 lg:px-10">
        <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] text-white lg:grid-cols-[1fr_0.85fr]">
          <div
            className="relative z-10 flex flex-col items-start justify-center p-7 sm:p-10 lg:p-14"
            style={{
              background: `linear-gradient(125deg, ${theme.heroStart}, ${theme.heroEnd})`,
            }}
          >
            <p className="text-[10px] font-black tracking-[0.2em]" style={{ color: theme.accent }}>
              {data.guideEyebrow}
            </p>
            <h2 className="mt-4 max-w-xl text-3xl font-black leading-tight sm:text-4xl">
              {data.guideTitle}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/70">
              {data.guideDescription}
            </p>
            <button
              type="button"
              onClick={() => selectSubcategory(data.subcategories[0].id)}
              className="mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition hover:brightness-110"
              style={{ backgroundColor: theme.accent, color: "#111" }}
            >
              Explore the guide <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="relative min-h-64 lg:min-h-[390px]">
            <Image
              src={data.guideImage}
              alt={`${theme.label} collection guide`}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent lg:from-black/5" />
            <div className="absolute bottom-5 right-5 rounded-xl border border-white/20 bg-black/35 px-4 py-3 text-white backdrop-blur-md">
              <p className="text-[10px] font-black tracking-[0.18em]">GAMERSBD EDIT</p>
              <p className="mt-1 text-sm font-semibold">Discover your next favorite</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Store value and service strip */}
      <section className="px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div
          className="mx-auto max-w-7xl rounded-[2rem] border p-6 sm:p-9 lg:p-10"
          style={{
            backgroundColor: theme.panelSurface,
            borderColor: `${theme.accent}35`,
          }}
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-[10px] font-black tracking-[0.2em]"
                style={{ color: theme.accentStrong }}
              >
                GOOD TO KNOW
              </p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                A better way to find your next pick
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-sm font-bold"
              style={{ color: theme.accentStrong }}
            >
              Talk to our team <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {valueProps.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accentStrong }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">{title}</h3>
                  <p className="mt-1 text-xs leading-5" style={{ color: theme.mutedText }}>
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div
            className="mt-8 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center"
            style={{ borderColor: `${theme.accent}35` }}
          >
            <p className="text-sm font-semibold">
              Your next favorite is just around the corner.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
              style={{ backgroundColor: theme.accentStrong }}
            >
              Browse the full store <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <ProductQuickView
        product={quickViewProduct}
        theme={theme}
        isSaved={
          quickViewProduct
            ? savedProductIds.includes(quickViewProduct.id)
            : false
        }
        onClose={closeQuickView}
        onToggleSaved={toggleSaved}
      />
    </main>
  );
}
