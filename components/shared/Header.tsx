// components/Header.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, ChevronDown } from "lucide-react";
import { categoryService } from "../../services/categoryService";
import TopBar from "./TopBar";
import DesktopNav from "./navigation/DesktopNav";
import ExpandableSearch from "./ExpandableSearch";
import CategoriesDropdown from "./navigation/CategoriesDropdown";
import SpecializedDropdown from "./navigation/SpecializedDropdown";
import OffersDropdown from "./navigation/OffersDropdown";
import MobileMenu from "./navigation/MobileMenu";

interface CategoryItem {
  _id?: string;
  id?: string | number;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  icon?: string | null;
  level?: number;
  order?: number;
  parent?: CategoryItem | string | null;
  subcategories?: CategoryItem[];
  children?: CategoryItem[];
  [key: string]: unknown;
}

const SPECIALIZED_ITEMS = [
  {
    name: "Gaming PCs",
    href: "/specialized/gaming-pcs",
    icon: "🎮",
    description: "Custom built gaming rigs",
  },
  {
    name: "Laptops",
    href: "/specialized/laptops",
    icon: "💻",
    description: "Gaming & productivity laptops",
  },
  {
    name: "Smartphones",
    href: "/specialized/smartphones",
    icon: "📱",
    description: "Latest mobile tech",
  },
  {
    name: "Cameras",
    href: "/specialized/cameras",
    icon: "📷",
    description: "DSLR & mirrorless cameras",
  },
  {
    name: "Audio",
    href: "/specialized/audio",
    icon: "🎧",
    description: "Headphones & speakers",
  },
  {
    name: "Wearables",
    href: "/specialized/wearables",
    icon: "⌚",
    description: "Smart watches & fitness trackers",
  },
  {
    name: "Drones",
    href: "/specialized/drones",
    icon: "🚁",
    description: "Aerial photography drones",
  },
  {
    name: "Accessories",
    href: "/specialized/accessories",
    icon: "🔌",
    description: "Gaming peripherals",
  },
];

const OFFER_ITEMS = [
  {
    name: "Today's Deals",
    href: "/offers/todays-deals",
    badge: "🔥 Hot",
    description: "24-hour exclusive deals",
    discount: "Up to 70% off",
  },
  {
    name: "Clearance",
    href: "/offers/clearance",
    badge: "50% Off",
    description: "End of line products",
    discount: "Min 50% off",
  },
  {
    name: "Flash Sales",
    href: "/offers/flash-sales",
    badge: "Limited",
    description: "Limited time offers",
    discount: "Extra 20% off",
  },
  {
    name: "Bundle Offers",
    href: "/offers/bundles",
    badge: "Save More",
    description: "Combo deals",
    discount: "Save up to 30%",
  },
  {
    name: "Student Discount",
    href: "/offers/students",
    badge: "10% Off",
    description: "For verified students",
    discount: "Extra 10% off",
  },
  {
    name: "First Order",
    href: "/offers/first-order",
    badge: "15% Off",
    description: "New customer special",
    discount: "15% off",
  },
  {
    name: "Gift Cards",
    href: "/offers/gift-cards",
    badge: "Bonus",
    description: "Digital gift cards",
    discount: "Free $5 bonus",
  },
  {
    name: "Seasonal Sale",
    href: "/offers/seasonal",
    badge: "Up to 70%",
    description: "Season specials",
    discount: "Up to 70% off",
  },
];

export default function Header() {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("");
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSticky, setIsSticky] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const dropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);

  const clearDropdownTimer = useCallback(() => {
    if (dropdownTimerRef.current) {
      clearTimeout(dropdownTimerRef.current);
      dropdownTimerRef.current = null;
    }
  }, []);

  // Watch for theme changes (data-theme or .dark class)
  useEffect(() => {
    const checkTheme = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark");
      setIsDarkMode(isDark);
    };

    checkTheme();

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.attributeName === "data-theme" ||
          mutation.attributeName === "class"
        ) {
          checkTheme();
          break;
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Fetch category tree on mount
  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      setLoading(true);
      try {
        const treeData = await categoryService.getCategoryTree();
        if (!active) return;

        if (Array.isArray(treeData) && treeData.length > 0) {
          setCategories(treeData);
          setActiveCategoryTab((prev) => prev || treeData[0].name);
          return;
        }

        const flatData = await categoryService.getAllCategories();
        if (!active) return;

        const builtTree = categoryService.buildCategoryTree(flatData || []);
        setCategories(builtTree);
        if (builtTree.length > 0) {
          setActiveCategoryTab((prev) => prev || builtTree[0].name);
        }
      } catch (err) {
        if (active) {
          console.error("Error loading header categories:", err);
          setCategories([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCategories();
    return () => {
      active = false;
    };
  }, []);

  // Sticky header scroll listener
  useEffect(() => {
    const handleScroll = () => {
      const topBarHeight = topBarRef.current?.clientHeight ?? 0;
      setIsSticky(window.scrollY > topBarHeight);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        clearDropdownTimer();
        setActiveDropdown(null);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearDropdownTimer();
    };
  }, [clearDropdownTimer]);

  const closeAllDropdowns = useCallback(() => {
    clearDropdownTimer();
    setActiveDropdown(null);
  }, [clearDropdownTimer]);

  const handleMouseEnter = useCallback(
    (dropdown: string) => {
      clearDropdownTimer();
      setActiveDropdown(dropdown);
      if (dropdown === "categories" && categories.length > 0) {
        setActiveCategoryTab((prev) => prev || categories[0].name);
      }
    },
    [clearDropdownTimer, categories]
  );

  const handleMouseLeave = useCallback(() => {
    clearDropdownTimer();
    dropdownTimerRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  }, [clearDropdownTimer]);

  const handleToggleDropdown = useCallback(
    (dropdown: string) => {
      clearDropdownTimer();
      setActiveDropdown((prev) => {
        const next = prev === dropdown ? null : dropdown;
        if (next === "categories" && categories.length > 0) {
          setActiveCategoryTab((tab) => tab || categories[0].name);
        }
        return next;
      });
    },
    [clearDropdownTimer, categories]
  );

  const isCategoriesOpen = activeDropdown === "categories";
  const isSpecializedOpen = activeDropdown === "specialized";
  const isOffersOpen = activeDropdown === "offers";
  const hasOpenDropdown = isCategoriesOpen || isSpecializedOpen || isOffersOpen;

  return (
    <header ref={headerRef} className="relative">
      {/* Top Bar */}
      <div ref={topBarRef}>
        <TopBar />
      </div>

      {/* Main Header */}
      <div
        className={`bg-[#191919] dark:bg-white border-b border-gray-800 dark:border-gray-200 transition-colors duration-200 ${isSticky
            ? "fixed top-0 left-0 right-0 z-[60] shadow-lg"
            : "relative z-[50]"
          }`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 min-h-[73px]">
            {/* Left: Mobile Trigger, Logo & Categories */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg text-white dark:text-gray-900 hover:bg-white/10 dark:hover:bg-gray-100 transition-colors"
                onClick={() => {
                  closeAllDropdowns();
                  setIsMobileMenuOpen((prev) => !prev);
                }}
                aria-label="Toggle mobile menu"
                aria-expanded={isMobileMenuOpen}
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link
                href="/"
                onClick={closeAllDropdowns}
                className="flex items-center shrink-0"
              >
                <Image
                  src={
                    isDarkMode
                      ? "/images/logo-black.png"
                      : "/images/logo-white.png"
                  }
                  alt="GamersBD"
                  width={isSticky ? 156 : 176}
                  height={isSticky ? 42 : 48}
                  className="h-auto w-auto transition-all duration-200"
                  priority
                />
              </Link>

              {/* Categories Dropdown Button (Desktop) */}
              <div
                className="hidden lg:block relative"
                onMouseEnter={() => handleMouseEnter("categories")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  aria-expanded={isCategoriesOpen}
                  onClick={() => handleToggleDropdown("categories")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium font-lato transition-colors cursor-pointer ${isCategoriesOpen
                      ? "bg-orange-600 text-white"
                      : "text-white dark:text-gray-900 hover:bg-white/10 dark:hover:bg-gray-100"
                    }`}
                >
                  <Menu className="w-4 h-4" />
                  <span>CATEGORIES</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${isCategoriesOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>
              </div>
            </div>

            {/* Right: Desktop Nav & Expandable Search */}
            <div className="flex items-center gap-2 lg:gap-4">
              <div className="hidden lg:block">
                <DesktopNav
                  activeDropdown={activeDropdown}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  onToggleDropdown={handleToggleDropdown}
                />
              </div>

              <ExpandableSearch />
            </div>
          </div>
        </div>
      </div>

      {/* Spacer when sticky so page content doesn't jump */}
      {isSticky && (
        <div className="h-[73px] w-full bg-[#191919] dark:bg-white" />
      )}

      {/* Mega / Nav Dropdowns */}
      {hasOpenDropdown && (
        <div
          className={`left-0 right-0 ${isSticky ? "fixed z-[61] top-[73px]" : "absolute z-[100] top-full"
            }`}
        >
          {isCategoriesOpen && !loading && (
            <CategoriesDropdown
              categories={categories}
              activeCategoryTab={activeCategoryTab}
              onCategoryChange={setActiveCategoryTab}
              onMouseEnter={() => handleMouseEnter("categories")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
            />
          )}

          {isSpecializedOpen && (
            <SpecializedDropdown
              onMouseEnter={() => handleMouseEnter("specialized")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
            />
          )}

          {isOffersOpen && (
            <OffersDropdown
              onMouseEnter={() => handleMouseEnter("offers")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
            />
          )}
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        categories={categories}
        specialized={SPECIALIZED_ITEMS}
        offers={OFFER_ITEMS}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  );
}