// components/navigation/CategoriesDropdown.tsx
"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { getStorefrontTheme } from "@/config/storefrontThemes";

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

  // Fisher-Yates shuffle algorithm (more efficient and truly random)
  const shuffleArray = useCallback((array: Category[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  // Get unique random categories with optional exclusion
  const getUniqueRandomCategories = useCallback((
    allCategories: Category[], 
    count: number = 8,
    excludeIds: string[] = []
  ): Category[] => {
    // Filter out excluded categories if needed
    let availableCategories = allCategories;
    if (excludeIds.length > 0) {
      availableCategories = allCategories.filter(cat => !excludeIds.includes(cat._id));
    }
    
    // If not enough categories, use all available
    if (availableCategories.length <= count) {
      return shuffleArray(availableCategories);
    }
    
    // Shuffle and take first 'count' items
    const shuffled = shuffleArray(availableCategories);
    return shuffled.slice(0, count);
  }, [shuffleArray]);

  // Select random unique categories
  const refreshRandomCategories = useCallback(() => {
    if (categories.length > 0) {
      // Get 8 unique random categories
      const newRandomCats = getUniqueRandomCategories(categories, 8);
      
      setRandomCategories(newRandomCats);
      
      // Log for debugging
      console.log(`🎲 Refreshed with ${newRandomCats.length} unique categories:`, 
        newRandomCats.map(c => c.name).join(', '));
    }
  }, [categories, getUniqueRandomCategories]);

  // Initialize random categories on mount and when categories change
  useEffect(() => {
    if (categories.length > 0) {
      refreshRandomCategories();
    }
  }, [categories, refreshRandomCategories]);

  // Helper function to create slug from category name
  const createSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // Handle link click - close dropdown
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

  if (!hasCategories) {
    return (
      <div
        ref={dropdownRef}
        className={`bg-[#2a2a2a] dark:bg-[#f5f5f5] shadow-xl border-t border-[#3a3a3a] dark:border-gray-300 py-12 max-w-7xl mx-auto px-4 transition-all duration-300 ${
          isSticky ? "fixed left-0 right-0 mx-auto" : ""
        }`}
        style={{
          top: isSticky ? "73px" : "auto",
          zIndex: 100,
        }}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="mb-6 text-center">
            <p
              className="mb-2 text-[11px] font-bold tracking-[0.18em]"
              style={{ color: theme.accent }}
            >
              SHOP BY INTEREST
            </p>
            <h3 className="text-2xl font-bold font-lato text-white dark:text-[#2a2a2a]">
              Explore our storefronts
            </h3>
            <p className="mt-2 text-sm text-gray-300 dark:text-gray-600">
              {isLoading
                ? "Browse a curated collection while categories load."
                : "Find your next favorite across our curated collections."}
            </p>
          </div>
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
            {interestLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                aria-current={pathname === item.href ? "page" : undefined}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-left transition-colors hover:bg-white/10 dark:border-gray-200 dark:bg-white dark:hover:bg-gray-50"
                style={
                  pathname === item.href
                    ? {
                        borderColor: theme.accent,
                        backgroundColor: `${theme.accent}20`,
                      }
                    : undefined
                }
              >
                <span className="text-xl" aria-hidden="true">{item.icon}</span>
                <span className="mt-2 block text-sm font-bold text-white dark:text-gray-900">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-xs text-gray-400 dark:text-gray-500">
                  {item.detail}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={dropdownRef}
      className={`bg-[#2a2a2a] dark:bg-[#f5f5f5] shadow-xl border-t border-[#3a3a3a] dark:border-gray-300 py-8 max-w-7xl mx-auto px-4 transition-all duration-300 ${
        isSticky ? "fixed left-0 right-0 mx-auto" : ""
      }`}
      style={{
        top: isSticky ? "73px" : "auto",
        zIndex: 100,
        maxHeight: "calc(100vh - 100px)",
        overflowY: "auto",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="flex gap-8">
        {/* Left Sidebar - Random Unique Categories */}
        <div className="w-1/4 border-r border-[#3a3a3a] dark:border-gray-300 pr-6">
          <div className="flex items-center justify-between mb-4 px-3">
            <h3 className="font-bold font-lato text-sm tracking-wider text-gray-400 dark:text-gray-500 uppercase">
              Categories ({randomCategories.length} of {categories.length})
            </h3>
            <button
              onClick={refreshRandomCategories}
              className="p-1 text-gray-400 dark:text-gray-500 hover:text-[var(--storefront-accent)] transition-colors"
              title="Refresh to see different categories"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </div>
          
          {/* Display random unique categories */}
          <div className="space-y-1">
            {randomCategories.map((category) => (
              <button
                key={category._id}
                onClick={() => {
                  onCategoryChange(category.name);
                }}
                onMouseEnter={() => onCategoryChange(category.name)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                  activeCategoryTab === category.name
                    ? "text-white"
                    : "text-gray-300 dark:text-[#2a2a2a] hover:bg-[#333333] dark:hover:bg-gray-200"
                }`}
                style={
                    activeCategoryTab === category.name
                      ? { backgroundColor: theme.accentStrong }
                      : undefined
                }
              >
                <span className="font-medium font-lato">{category.name}</span>
                {category.subcategories.length > 0 && (
                  <svg
                    className={`w-4 h-4 float-right mt-1 transition-all ${
                      activeCategoryTab === category.name
                        ? "text-white translate-x-0.5"
                        : "text-gray-500 dark:text-gray-400 group-hover:text-gray-300 dark:group-hover:text-[#2a2a2a]"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {/* Show count information */}
          <div className="mt-4 px-3">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Showing {randomCategories.length} random categories
              {categories.length > 8 && ` out of ${categories.length} total`}
            </p>
            {categories.length > 8 && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                🔄 Click refresh to see different categories
              </p>
            )}
          </div>

          <Link
            href="/all-categories"
            onClick={handleLinkClick}
            className="flex items-center justify-between mt-4 px-3 py-2 text-sm text-gray-400 dark:text-gray-500 hover:text-blue-400 dark:hover:text-blue-600 font-medium border-t border-[#3a3a3a] dark:border-gray-300 pt-4 group"
          >
            <span>View All Categories</span>
            <svg
              className="w-4 h-4 group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>

        {/* Right Side - Subcategories */}
        <div className="w-3/4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold font-lato text-lg text-white dark:text-[#2a2a2a]">
              {activeCategoryTab}
            </h3>
            {activeCategory && (
              <Link
                href={`/category/${createSlug(activeCategory.name)}`}
                onClick={handleLinkClick}
                className="text-sm text-blue-400 dark:text-blue-600 hover:text-blue-300 dark:hover:text-blue-700 flex items-center gap-1 group"
              >
                View All
                <svg
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            )}
          </div>

          {activeCategory && (
            <>
              {activeCategory.subcategories.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {activeCategory.subcategories.map((sub) => (
                    <Link
                      key={sub._id}
                      href={`/${sub.name.toLowerCase().replace(/\s+/g, "")}/${sub._id}`}
                      onClick={handleLinkClick}
                      className="p-4 rounded-lg bg-[#333333] dark:bg-gray-100 hover:bg-[#3a3a3a] dark:hover:bg-gray-200 transition-all duration-200 border border-[#3a3a3a] dark:border-gray-300 hover:border-blue-600/50 dark:hover:border-blue-400/50 group"
                    >
                      <span className="font-medium block text-white dark:text-[#2a2a2a] group-hover:text-blue-400 dark:group-hover:text-blue-600 transition-colors">
                        {sub.name}
                      </span>

                      {sub.description && (
                        <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 block">
                          {sub.description.substring(0, 60)}
                          {sub.description.length > 60 ? "..." : ""}
                        </span>
                      )}

                      {sub.image && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span>Has image</span>
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-[#333333] dark:bg-gray-100 rounded-lg border border-dashed border-[#444444] dark:border-gray-300">
                  <div className="text-4xl mb-3">📦</div>
                  <h4 className="font-medium text-lg mb-1 text-white dark:text-[#2a2a2a]">
                    {activeCategory.name}
                  </h4>
                  <p className="text-sm text-gray-300 dark:text-gray-600 mb-2 max-w-md mx-auto">
                    {activeCategory.description || "No description available"}
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                    No subcategories found
                  </p>
                  <Link
                    href={`/category/${createSlug(activeCategory.name)}`}
                    onClick={handleLinkClick}
                    className="inline-flex items-center px-4 py-2 text-white text-sm font-medium rounded-lg transition hover:brightness-110"
                    style={{ backgroundColor: theme.accentStrong }}
                  >
                    Browse {activeCategory.name}
                  </Link>
                </div>
              )}
            </>
          )}

          <div className="mt-7 border-t border-white/10 pt-5 dark:border-gray-200">
            <p className="mb-3 text-[11px] font-bold tracking-[0.18em] text-gray-400 dark:text-gray-500">
              SHOP BY INTEREST
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {interestLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 transition-colors hover:bg-white/10 dark:border-gray-200 dark:bg-white dark:hover:bg-gray-100"
                  style={
                    pathname === item.href
                      ? {
                          borderColor: theme.accent,
                          backgroundColor: `${theme.accent}20`,
                          color: theme.accent,
                        }
                      : undefined
                  }
                >
                  <span className="text-lg" aria-hidden="true">{item.icon}</span>
                  <span className="text-sm font-semibold text-white dark:text-gray-900">
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesDropdown;