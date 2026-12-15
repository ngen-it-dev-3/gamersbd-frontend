// components/navigation/CategoriesDropdown.tsx
"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import {
  ArrowRight,
  ChevronRight,
  Compass,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  RefreshCw,
  Sparkles,
} from "lucide-react";

interface Category {
  _id: string;
  name: string;
  description: string;
  image: string | null;
  subcategories: Category[];
}

interface CategoriesDropdownProps {
  categories: Category[];
  activeCategoryTab: string;
  onCategoryChange: (category: string) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
  isLoading?: boolean;
}

const interestLinks = [
  { label: "Gaming", href: "/gaming", icon: "🎮", detail: "Games & gear" },
  { label: "Sports", href: "/sports", icon: "🏆", detail: "Play & compete" },
  { label: "Kids Zone", href: "/kids-zone", icon: "🧸", detail: "Toys & play" },
  { label: "Fitness", href: "/fitness", icon: "💪", detail: "Train your way" },
];

const CategoriesDropdown = ({
  categories,
  activeCategoryTab,
  onCategoryChange,
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
  isLoading = false,
}: CategoriesDropdownProps) => {
  const pathname = usePathname();
  const theme = getStorefrontTheme(pathname);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [randomCategories, setRandomCategories] = useState<Category[]>([]);

  const shuffleArray = useCallback((array: Category[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  const getUniqueRandomCategories = useCallback(
    (
      allCategories: Category[],
      count: number = 8,
      excludeIds: string[] = []
    ): Category[] => {
      let availableCategories = allCategories;
      if (excludeIds.length > 0) {
        availableCategories = allCategories.filter(
          (cat) => !excludeIds.includes(cat._id)
        );
      }

      if (availableCategories.length <= count) {
        return shuffleArray(availableCategories);
      }

      const shuffled = shuffleArray(availableCategories);
      return shuffled.slice(0, count);
    },
    [shuffleArray]
  );

  const refreshRandomCategories = useCallback(() => {
    if (categories.length > 0) {
      const newRandomCats = getUniqueRandomCategories(categories, 8);
      setRandomCategories(newRandomCats);
    }
  }, [categories, getUniqueRandomCategories]);

  useEffect(() => {
    if (categories.length > 0) {
      refreshRandomCategories();
    }
  }, [categories, refreshRandomCategories]);

  const createSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleLinkClick = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (onCloseDropdown) {
      onCloseDropdown();
    }
  };

  const hasCategories = categories.length > 0;
  const activeCategory = hasCategories
    ? categories.find((cat) => cat.name === activeCategoryTab) || categories[0]
    : null;

  const panelStyle: React.CSSProperties = {
    ["--storefront-accent" as string]: theme.accent,
    top: isSticky ? "73px" : "auto",
    zIndex: 100,
    maxHeight: "calc(100vh - 96px)",
    overflowY: "auto",
  };

  if (!hasCategories) {
    return (
      <div
        ref={dropdownRef}
        className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 px-5 py-8 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-200 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${
          isSticky ? "fixed left-0 right-0 mx-auto" : ""
        }`}
        style={panelStyle}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-6 sm:p-8 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="mb-6 text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]"
              style={{
                color: theme.accent,
                backgroundColor: `${theme.accent}15`,
              }}
            >
              <Compass className="h-3.5 w-3.5" />
              Shop by Interest
            </span>
            <h3 className="font-lato mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Explore our storefronts
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {isLoading
                ? "Browse a curated collection while categories load."
                : "Find your next favorite across our curated collections."}
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3.5 sm:grid-cols-4">
            {interestLinks.map((item) => {
              const isCurrent = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  aria-current={isCurrent ? "page" : undefined}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-[#202028] dark:hover:border-white/20 dark:hover:bg-[#272731]"
                  style={
                    isCurrent
                      ? {
                          borderColor: theme.accent,
                          backgroundColor: `${theme.accent}14`,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-700 dark:group-hover:text-white" />
                  </div>
                  <span className="mt-3 block text-sm font-bold text-slate-900 dark:text-white">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    {item.detail}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={dropdownRef}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 px-5 py-7 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-200 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${
        isSticky ? "fixed left-0 right-0 mx-auto" : ""
      }`}
      style={panelStyle}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="flex flex-col gap-7 lg:flex-row">
        {/* Left Sidebar - Curated / Random Categories */}
        <aside className="w-full border-b border-slate-200/80 pb-6 dark:border-white/10 lg:w-[28%] lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
          <div className="mb-3.5 flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <Layers
                className="h-3.5 w-3.5"
                style={{ color: theme.accent }}
              />
              <h3 className="font-lato text-xs font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Categories
              </h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                {randomCategories.length}/{categories.length}
              </span>
            </div>

            <button
              type="button"
              onClick={refreshRandomCategories}
              className="group flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.09] dark:hover:text-white"
              title="Shuffle categories"
              aria-label="Shuffle categories"
            >
              <RefreshCw className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
              <span>Shuffle</span>
            </button>
          </div>

          <div className="space-y-1">
            {randomCategories.map((category) => {
              const isActive = activeCategory?.name === category.name;
              const subCount = category.subcategories?.length ?? 0;

              return (
                <button
                  type="button"
                  key={category._id}
                  onClick={() => onCategoryChange(category.name)}
                  onMouseEnter={() => onCategoryChange(category.name)}
                  className={`group flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-all duration-150 ${
                    isActive
                      ? "font-semibold text-white shadow-sm"
                      : "font-medium text-slate-700 hover:bg-slate-100/90 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: theme.accentStrong }
                      : undefined
                  }
                >
                  <span className="font-lato truncate pr-2">
                    {category.name}
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {subCount > 0 && (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400"
                        }`}
                      >
                        {subCount}
                      </span>
                    )}
                    <ChevronRight
                      className={`h-4 w-4 transition-transform duration-150 ${
                        isActive
                          ? "translate-x-0.5 text-white"
                          : "text-slate-400 group-hover:translate-x-0.5 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
            <Link
              href="/all-categories"
              onClick={handleLinkClick}
              className="group flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.07] dark:hover:text-white"
            >
              <span>View All Categories</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </aside>

        {/* Right Side - Active Category & Subcategories */}
        <div className="flex w-full flex-col justify-between lg:w-[72%]">
          <div>
            {/* Active Category Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5 dark:border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-lato text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {activeCategory?.name || activeCategoryTab}
                  </h3>
                  {activeCategory && activeCategory.subcategories.length > 0 && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                      {activeCategory.subcategories.length} subcategories
                    </span>
                  )}
                </div>
                {activeCategory?.description && (
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {activeCategory.description}
                  </p>
                )}
              </div>

              {activeCategory && (
                <Link
                  href={`/category/${createSlug(activeCategory.name)}`}
                  onClick={handleLinkClick}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-bold transition-all duration-200 hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.1]"
                  style={{ color: theme.accent }}
                >
                  <span>Browse All</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>

            {/* Subcategories Grid or Empty State */}
            {activeCategory && (
              <>
                {activeCategory.subcategories.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {activeCategory.subcategories.map((sub) => (
                      <Link
                        key={sub._id}
                        href={`/${sub.name.toLowerCase().replace(/\s+/g, "")}/${sub._id}`}
                        onClick={handleLinkClick}
                        className="group flex flex-col justify-between rounded-xl border border-slate-200/85 bg-slate-50/75 p-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-[#202028] dark:hover:border-white/20 dark:hover:bg-[#282832]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-lato line-clamp-1 text-sm font-bold text-slate-900 transition-colors group-hover:text-[var(--storefront-accent)] dark:text-white">
                              {sub.name}
                            </span>
                            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--storefront-accent)]" />
                          </div>

                          {sub.description && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                              {sub.description}
                            </p>
                          )}
                        </div>

                        {sub.image && (
                          <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                            <ImageIcon className="h-3 w-3" />
                            <span>Featured visual</span>
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center dark:border-white/15 dark:bg-white/[0.02]">
                    <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-200/70 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                      <FolderOpen className="h-5 w-5" />
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {activeCategory.name}
                    </h4>
                    <p className="mt-1 max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {activeCategory.description ||
                        "Explore all items available under this category."}
                    </p>
                    <Link
                      href={`/category/${createSlug(activeCategory.name)}`}
                      onClick={handleLinkClick}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
                      style={{ backgroundColor: theme.accentStrong }}
                    >
                      <span>Browse {activeCategory.name}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Storefront Quick Switcher */}
          <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-white/10">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
              <Sparkles
                className="h-3.5 w-3.5"
                style={{ color: theme.accent }}
              />
              <span>Shop by Interest</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {interestLinks.map((item) => {
                const isCurrent = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    aria-current={isCurrent ? "page" : undefined}
                    className="group flex items-center gap-2.5 rounded-xl border border-slate-200/85 bg-slate-50/80 px-3 py-2.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
                    style={
                      isCurrent
                        ? {
                            borderColor: theme.accent,
                            backgroundColor: `${theme.accent}18`,
                          }
                        : undefined
                    }
                  >
                    <span className="text-base" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {item.label}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {item.detail}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesDropdown;