"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  categoryService,
  type CategoryWithSubs,
} from "../../services/categoryService";
import TopBar from "./TopBar";
import DesktopNav from "./navigation/DesktopNav";
import ExpandableSearch from "./ExpandableSearch";
import CategoriesDropdown from "./navigation/CategoriesDropdown";
import SpecializedDropdown from "./navigation/SpecializedDropdown";
import OffersDropdown from "./navigation/OffersDropdown";
import MobileMenu from "./navigation/MobileMenu";
import { getStorefrontModePalette } from "@/config/storefrontThemes";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import { useStorefrontTheme } from "./storefrontThemeContext";

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

export default function Header() {
  const theme = useStorefrontTheme();
  const { settings } = usePublicSiteSettings();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("");
  const [categories, setCategories] = useState<CategoryWithSubs[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSticky, setIsSticky] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(73);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [failedPrimaryLogo, setFailedPrimaryLogo] = useState(false);
  const [failedSecondaryLogo, setFailedSecondaryLogo] = useState(false);
  const [fallbackImageFailed, setFallbackImageFailed] = useState(false);
  const dropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const mainHeaderRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);

  const usesRouteTheme = theme.route !== "/";
  const storeHref = usesRouteTheme ? `${theme.route}/shop` : "/shop";
  const useWhiteLogo = isDarkMode;
  const modePalette = getStorefrontModePalette(theme, isDarkMode);
  const configuredLogo = (
    useWhiteLogo
      ? settings?.siteLogoWhite || settings?.siteLogo
      : settings?.siteLogoDark || settings?.siteLogo
  )?.trim();
  const defaultLogoSrc = useWhiteLogo
    ? "/images/logo-white.png"
    : "/images/logo-black.png";

  const headerText = usesRouteTheme
    ? modePalette.headerText
    : isDarkMode
      ? "#f9fafb"
      : "#111827";
  const headerSurface = usesRouteTheme
    ? modePalette.headerSurface
    : isDarkMode
      ? "#1a1a1a"
      : "#ffffff";
  const headerBorder = usesRouteTheme
    ? modePalette.headerBorder
    : isDarkMode
      ? "#2e2e34"
      : "#e5e7eb";
  const navTheme = {
    ...theme,
    accent: usesRouteTheme ? modePalette.accentText : theme.accent,
    headerText,
  };

  useEffect(() => {
    setFailedPrimaryLogo(false);
    setFailedSecondaryLogo(false);
    setFallbackImageFailed(false);
  }, [configuredLogo, defaultLogoSrc, isDarkMode, usesRouteTheme]);

  useEffect(() => {
    return () => {
      if (dropdownTimerRef.current) {
        clearTimeout(dropdownTimerRef.current);
      }
    };
  }, []);

  const primaryCandidate = configuredLogo || defaultLogoSrc;
  const secondaryCandidate =
    configuredLogo && configuredLogo !== defaultLogoSrc
      ? defaultLogoSrc
      : FALLBACK_PRODUCT_IMAGE;
  const tertiaryCandidate =
    secondaryCandidate !== FALLBACK_PRODUCT_IMAGE
      ? FALLBACK_PRODUCT_IMAGE
      : null;

  let displayLogoSrc: string | null = primaryCandidate;
  if (failedPrimaryLogo && !failedSecondaryLogo) {
    displayLogoSrc = secondaryCandidate;
  } else if (
    failedPrimaryLogo &&
    failedSecondaryLogo &&
    tertiaryCandidate &&
    !fallbackImageFailed
  ) {
    displayLogoSrc = tertiaryCandidate;
  } else if (
    failedPrimaryLogo &&
    failedSecondaryLogo &&
    (!tertiaryCandidate || fallbackImageFailed)
  ) {
    displayLogoSrc = null;
  }

  const handleLogoError = () => {
    if (!failedPrimaryLogo) {
      setFailedPrimaryLogo(true);
    } else if (!failedSecondaryLogo) {
      setFailedSecondaryLogo(true);
    } else if (tertiaryCandidate && !fallbackImageFailed) {
      setFallbackImageFailed(true);
    }
  };

  useEffect(() => {
    const checkTheme = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark");
      setIsDarkMode(isDark);
    };

    checkTheme();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.attributeName === "data-theme" ||
          mutation.attributeName === "class"
        ) {
          checkTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      setLoading(true);

      try {
        const treeData = await categoryService.getCategoryTree();
        if (!active) return;

        if (treeData && treeData.length > 0) {
          setCategories(treeData);
          setActiveCategoryTab(treeData[0].name);
        } else {
          const flatData = await categoryService.getAllCategories();
          if (!active) return;
          const tree = categoryService.buildCategoryTree(flatData);
          setCategories(tree);

          if (tree.length > 0) {
            setActiveCategoryTab(tree[0].name);
          }
        }
      } catch (err) {
        if (!active) return;
        console.error("Error in fetchCategories:", err);
        setCategories([]);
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

  useEffect(() => {
    const syncLayoutMetrics = () => {
      if (mainHeaderRef.current) {
        const measured = mainHeaderRef.current.offsetHeight;
        if (measured > 0) {
          setHeaderHeight(measured);
        }
      }

      if (mainHeaderRef.current && topBarRef.current) {
        const topBarHeight = topBarRef.current.offsetHeight;
        setIsSticky(window.scrollY > topBarHeight);
      }
    };

    window.addEventListener("scroll", syncLayoutMetrics, { passive: true });
    window.addEventListener("resize", syncLayoutMetrics);
    syncLayoutMetrics();

    return () => {
      window.removeEventListener("scroll", syncLayoutMetrics);
      window.removeEventListener("resize", syncLayoutMetrics);
    };
  }, [categories.length, isMobileMenuOpen, useWhiteLogo]);

  const specialized = [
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

  const offers = [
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setActiveDropdown(null);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeAllDropdowns = useCallback(() => {
    setActiveDropdown(null);
  }, []);

  const handleMouseEnter = useCallback(
    (dropdown: string) => {
      if (dropdownTimerRef.current) {
        clearTimeout(dropdownTimerRef.current);
      }
      setIsMobileMenuOpen(false);
      setActiveDropdown(dropdown);
      if (
        dropdown === "categories" &&
        categories.length > 0 &&
        !activeCategoryTab
      ) {
        setActiveCategoryTab(categories[0].name);
      }
    },
    [activeCategoryTab, categories],
  );

  const handleMouseLeave = useCallback(() => {
    if (dropdownTimerRef.current) {
      clearTimeout(dropdownTimerRef.current);
    }
    dropdownTimerRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  }, []);

  const handleToggleMobileMenu = () => {
    setActiveDropdown(null);
    setIsMobileMenuOpen((prev) => !prev);
  };

  const isLocalAsset =
    displayLogoSrc?.startsWith("/") &&
    !displayLogoSrc.startsWith("/api/") &&
    !displayLogoSrc.startsWith("/uploads/");

  return (
    <header
      ref={headerRef}
      className="relative"
      style={{
        ["--storefront-accent" as string]: usesRouteTheme
          ? modePalette.accentText
          : theme.accent,
      }}
    >
      <div ref={topBarRef}>
        <TopBar />
      </div>

      <div
        ref={mainHeaderRef}
        className={`border-b shadow-sm transition-all duration-300 ${
          isSticky
            ? "fixed left-0 right-0 top-0 z-[60] animate-slideDown"
            : "relative"
        }`}
        style={{
          zIndex: isSticky ? 60 : 50,
          transform: isSticky ? "translateY(0)" : "none",
          backgroundColor: headerSurface,
          borderColor: headerBorder,
        }}
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex min-h-[73px] w-full items-center justify-between gap-4 py-3">
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="btn btn-ghost cursor-pointer lg:hidden"
                style={{ color: headerText }}
                onClick={handleToggleMobileMenu}
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle menu"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h8m-8 6h16"
                  />
                </svg>
              </button>

              <Link
                href="/"
                onClick={closeAllDropdowns}
                className="flex items-center p-0 me-5"
              >
                {displayLogoSrc ? (
                  isLocalAsset ? (
                    <Image
                      src={displayLogoSrc}
                      alt={settings?.siteName || "GamersBD"}
                      width={isSticky ? 160 : 180}
                      height={isSticky ? 45 : 50}
                      onError={handleLogoError}
                      className="h-auto max-h-12 w-auto max-w-[180px] object-contain transition-all duration-300"
                      priority
                    />
                  ) : (
                    <img
                      src={displayLogoSrc}
                      alt={settings?.siteName || "GamersBD"}
                      width={isSticky ? 160 : 180}
                      height={isSticky ? 45 : 50}
                      onError={handleLogoError}
                      className="h-auto max-h-12 w-auto max-w-[180px] object-contain transition-all duration-300"
                    />
                  )
                ) : (
                  <span
                    className="text-lg font-extrabold tracking-tight"
                    style={{ color: headerText }}
                  >
                    {settings?.siteName || "GamersBD"}
                  </span>
                )}
              </Link>

              <div
                className="hidden lg:block"
                onMouseEnter={() => handleMouseEnter("categories")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveDropdown((prev) =>
                      prev === "categories" ? null : "categories",
                    )
                  }
                  className={`btn btn-ghost flex cursor-pointer items-center gap-2 p-2 ${
                    activeDropdown === "categories"
                      ? "bg-[var(--storefront-accent)]/20 p-2"
                      : ""
                  }`}
                  aria-expanded={activeDropdown === "categories"}
                  aria-current={usesRouteTheme ? "page" : undefined}
                  style={{
                    color: headerText,
                    borderBottom:
                      usesRouteTheme && !activeDropdown
                        ? `2px solid ${modePalette.accentText}`
                        : undefined,
                  }}
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                  <span className="font-lato font-medium">CATEGORIES</span>
                  {usesRouteTheme && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: modePalette.accentText }}
                    />
                  )}
                  <svg
                    className={`h-4 w-4 transition-transform duration-200 ${
                      activeDropdown === "categories" ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </div>
            </div>

            <div className="hidden flex-1 lg:block" aria-hidden="true" />

            <div className="flex shrink-0 items-center justify-end gap-2">
              <div className="hidden lg:block">
                <DesktopNav
                  storeHref={storeHref}
                  activeDropdown={activeDropdown}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  theme={navTheme}
                />
              </div>

              <ExpandableSearch />
            </div>
          </div>
        </div>
      </div>

      {isSticky && (
        <div
          className="w-full"
          style={{
            height: `${headerHeight}px`,
            backgroundColor: headerSurface,
          }}
        />
      )}

      {(activeDropdown === "categories" ||
        activeDropdown === "specialized" ||
        activeDropdown === "offers") && (
        <div
          className={`left-0 right-0 transition-all duration-300 ${
            isSticky ? "fixed z-[61]" : "absolute z-[100]"
          }`}
          style={{
            top: isSticky ? `${headerHeight}px` : "100%",
          }}
        >
          {activeDropdown === "categories" && (
            <CategoriesDropdown
              categories={categories}
              activeCategoryTab={activeCategoryTab}
              onCategoryChange={setActiveCategoryTab}
              onMouseEnter={() => handleMouseEnter("categories")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
              isLoading={loading}
            />
          )}

          {activeDropdown === "specialized" && (
            <SpecializedDropdown
              onMouseEnter={() => handleMouseEnter("specialized")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
            />
          )}

          {activeDropdown === "offers" && (
            <OffersDropdown
              onMouseEnter={() => handleMouseEnter("offers")}
              onMouseLeave={handleMouseLeave}
              onCloseDropdown={closeAllDropdowns}
              isSticky={isSticky}
            />
          )}
        </div>
      )}

      <MobileMenu
        isOpen={isMobileMenuOpen}
        categories={categories}
        specialized={specialized}
        offers={offers}
        onClose={() => setIsMobileMenuOpen(false)}
        theme={navTheme}
      />

      <style jsx>{`
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </header>
  );
}