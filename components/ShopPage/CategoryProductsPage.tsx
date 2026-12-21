"use client";

import Link from "next/link";
import AllProducts from "./AllProducts";
import { categoryOffers } from "@/config/categoryOffers";
import { useStorefrontTheme } from "@/components/shared/storefrontThemeContext";

export default function CategoryProductsPage({
  categorySlug,
}: {
  categorySlug: string;
}) {
  const category = categoryOffers.find((item) => item.slug === categorySlug);
  const theme = useStorefrontTheme();

  if (!category) {
    throw new Error(`Unknown category product page: ${categorySlug}`);
  }

  return (
    <>
      <section
        className="relative overflow-hidden border-b px-4 py-12 sm:py-14"
        style={{
          background: `radial-gradient(ellipse at 75% 15%, ${theme.accent}40, transparent 34%), linear-gradient(120deg, ${theme.heroStart}, ${theme.heroEnd})`,
          borderColor: `${theme.accent}55`,
          color: theme.pageText,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full blur-3xl"
          style={{ backgroundColor: `${theme.accent}20` }}
        />
        <div className="relative mx-auto max-w-7xl">
          <p
            className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em] text-white dark:text-white/80 sm:text-sm"
          >
            {category.label} collection
          </p>
          <h1 className="font-lato text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
            {category.label} Products
          </h1>
          <p
            className="mt-3 max-w-2xl text-sm sm:text-base"
            style={{ color: theme.mutedText }}
          >
            Explore all products from the {category.label} collection.
          </p>
          <Link
            href={category.route}
            className="mt-5 inline-flex rounded-full border px-4 py-2 text-sm font-bold transition-opacity hover:opacity-80 text-white dark:text-white"
          >
            Back to {category.label}
          </Link>
        </div>
      </section>
      <AllProducts
        initialCategorySlug={category.slug}
        initialThemeColor={theme.accent}
      />
    </>
  );
}
