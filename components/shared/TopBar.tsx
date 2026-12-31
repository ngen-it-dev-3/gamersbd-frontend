"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { User, Heart, ShoppingCart, ChevronDown } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Link from "next/link";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { useCart } from "../../app/contexts/CartContext";
import { useWishlist } from "../../app/contexts/WishlistContext";
import { CartDrawer } from "../Cart/CartDrawer";
import PwaManager from "./PwaManager";
import { useTheme as useNextTheme } from "next-themes";
import { getStorefrontModePalette } from "@/config/storefrontThemes";
import { useStorefrontTheme } from "./storefrontThemeContext";
import { useLanguage } from "../../app/contexts/languageContext";

const FALLBACK_AVATAR_IMAGE = "/images/fallback/fallback-product.jpeg";
const SAVED_PICKS_KEY = "gamersbd-category-landing-saved";
const SOURCE_LANG = "en";


function readLocalSavedCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(SAVED_PICKS_KEY);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function getGoogTransLang(): string {
  if (typeof document === "undefined") return SOURCE_LANG;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return SOURCE_LANG;
  const parts = decodeURIComponent(match[1]).split("/");
  return parts[2] || SOURCE_LANG;
}

function setGoogTransCookie(targetLang: string) {
  const value = `/${SOURCE_LANG}/${targetLang}`;
  document.cookie = `googtrans=${value}; path=/; max-age=31536000; SameSite=Lax`;
  if (
    typeof window !== "undefined" &&
    window.location.hostname &&
    window.location.hostname !== "localhost"
  ) {
    document.cookie = `googtrans=${value}; path=/; domain=.${window.location.hostname}; max-age=31536000; SameSite=Lax`;
  }
}

const TopBar = () => {
  const { setLanguage } = useLanguage();
  const theme = useStorefrontTheme();
  const { resolvedTheme } = useNextTheme();
  const [themeMounted, setThemeMounted] = useState(false);
  const modePalette = getStorefrontModePalette(
    theme,
    themeMounted && resolvedTheme === "dark",
  );
  const { user } = useUserAuth();
  const { totalItems, isLoading } = useCart();
  const {
    wishlist,
    refreshWishlist,
    isLoading: wishlistLoading,
  } = useWishlist();

  const [currentLang, setCurrentLang] = useState<string>(SOURCE_LANG);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [infoMenuOpen, setInfoMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [avatarFallbackFailed, setAvatarFallbackFailed] = useState(false);

  const infoMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const initialLang = getGoogTransLang();
    setCurrentLang(initialLang);
    setLanguage(initialLang === "bn" ? "bn" : "en");
  }, [setLanguage]);

  useEffect(() => {
    setThemeMounted(true);
  }, []);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLang = e.target.value;
    setCurrentLang(nextLang);
    setLanguage(nextLang === "bn" ? "bn" : "en");
    setGoogTransCookie(nextLang);

    const googleSelect =
      document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (googleSelect) {
      googleSelect.value = nextLang;
      googleSelect.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
  };

  useEffect(() => {
    if (!infoMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        infoMenuRef.current &&
        !infoMenuRef.current.contains(event.target as Node)
      ) {
        setInfoMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInfoMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [infoMenuOpen]);

  useEffect(() => {
    setAvatarError(false);
    setAvatarFallbackFailed(false);
  }, [user?.avatar]);

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  useEffect(() => {
    setCartCount(totalItems);
  }, [totalItems]);

  const syncWishlistCount = useCallback(() => {
    const contextCount =
      wishlist && Array.isArray(wishlist.items)
        ? wishlist.totalItems || wishlist.items.length || 0
        : 0;

    if (user) {
      setWishlistCount(contextCount);
    } else {
      setWishlistCount(contextCount > 0 ? contextCount : readLocalSavedCount());
    }
  }, [wishlist, user]);

  useEffect(() => {
    syncWishlistCount();
  }, [syncWishlistCount]);

  useEffect(() => {
    if (user) {
      void refreshWishlist();
    }
  }, [user, refreshWishlist]);

  useEffect(() => {
    const handleWishlistUpdate = () => {
      syncWishlistCount();
      if (user) {
        void refreshWishlist();
      }
    };

    window.addEventListener("wishlist-updated", handleWishlistUpdate);
    window.addEventListener("gamersbd:wishlist-updated", handleWishlistUpdate);
    window.addEventListener("storage", handleWishlistUpdate);

    return () => {
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
      window.removeEventListener(
        "gamersbd:wishlist-updated",
        handleWishlistUpdate,
      );
      window.removeEventListener("storage", handleWishlistUpdate);
    };
  }, [user, refreshWishlist, syncWishlistCount]);

  const handleCartClick = () => {
    setIsCartDrawerOpen(!isCartDrawerOpen);
  };

  const trimmedAvatar = user?.avatar?.trim();
  const activeAvatarSrc =
    trimmedAvatar && !avatarError ? trimmedAvatar : FALLBACK_AVATAR_IMAGE;
  const showAvatarImage =
    Boolean(trimmedAvatar || !avatarFallbackFailed) && !avatarFallbackFailed;

  const handleAvatarError = () => {
    if (
      trimmedAvatar &&
      !avatarError &&
      trimmedAvatar !== FALLBACK_AVATAR_IMAGE
    ) {
      setAvatarError(true);
    } else {
      setAvatarFallbackFailed(true);
    }
  };

  const showCartIcon = isLoading || cartCount > 0;
  const isHomeRoute = theme.route === "/";

  return (
    <>
      <div
        className={`relative z-[70] border-b transition-colors duration-200 ${isHomeRoute
            ? "border-gray-200 bg-white text-gray-900 dark:border-white/10 dark:bg-[#1a1a1a] dark:text-[#f3f4f6]"
            : ""
          }`}
        style={
          isHomeRoute
            ? undefined
            : ({
              backgroundColor: modePalette.topBarSurface,
              color: modePalette.topBarText,
              borderColor: modePalette.headerBorder,
              "--storefront-accent": modePalette.accentText,
            } as React.CSSProperties)
        }
      >
        <div className="max-w-7xl mx-auto py-1 px-4 flex flex-wrap items-center justify-between font-sans text-[11px] tracking-wide">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap font-lato">
            <Link href="/free-games" className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium" >
              Free Games
            </Link>
            <span aria-hidden="true" className="opacity-40">
              |
            </span>
            <Link
              href="/track-order"
              className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium"
            >
              Track Order
            </Link>

            <span aria-hidden="true" className="opacity-40">
              |
            </span>

            <div ref={infoMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setInfoMenuOpen((prev) => !prev)}
                aria-expanded={infoMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1 hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium cursor-pointer"
              >
                <span>Help</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${infoMenuOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {infoMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-44 rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl dark:border-white/10 dark:bg-[#222222] z-[80]"
                >
                  <Link
                    href="/about"
                    role="menuitem"
                    onClick={() => setInfoMenuOpen(false)}
                    className="block px-4 py-2 text-xs uppercase font-medium text-gray-800 hover:bg-gray-100 hover:text-[var(--storefront-accent)] dark:text-gray-200 dark:hover:bg-white/10 transition-colors"
                  >
                    About GB
                  </Link>
                  <Link
                    href="/contact"
                    role="menuitem"
                    onClick={() => setInfoMenuOpen(false)}
                    className="block px-4 py-2 text-xs uppercase font-medium text-gray-800 hover:bg-gray-100 hover:text-[var(--storefront-accent)] dark:text-gray-200 dark:hover:bg-white/10 transition-colors"
                  >
                    Contact
                  </Link>
                </div>
              )}
            </div>

            <PwaManager />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-0">
            <div className="ml-1 notranslate">
              <div
                role="group"
                aria-label="Select site language"
                className="inline-flex overflow-hidden rounded-full border border-gray-300 text-[11px] font-bold dark:border-gray-600"
              >
                {[
                  { code: "en", label: "EN" },
                  { code: "bn", label: "বাং" },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() =>
                      handleLanguageChange({
                        target: { value: lang.code },
                      } as React.ChangeEvent<HTMLSelectElement>)
                    }
                    aria-pressed={currentLang === lang.code}
                    className={`px-2.5 py-1 transition ${currentLang === lang.code
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                      }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <span aria-hidden="true" className="opacity-40">
              |
            </span>

            <div className="ml-1">
              <ThemeToggle />
            </div>

            {wishlistCount > 0 && (
              <>
                <span aria-hidden="true" className="opacity-40">
                  |
                </span>
                <Link
                  href="/wishlist"
                  aria-label={`Wishlist, ${wishlistCount} items`}
                  className="flex items-center gap-1 pr-2 sm:pr-3 relative group"
                  onClick={() => {
                    if (user) {
                      void refreshWishlist();
                    }
                  }}
                >
                  <Heart
                    size={18}
                    strokeWidth={1.5}
                    className="text-gray-700 dark:text-gray-300 group-hover:text-[var(--storefront-accent)] transition-colors"
                  />
                  <span className="bg-red-600 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center absolute -top-1 -right-1">
                    {wishlistLoading
                      ? "..."
                      : wishlistCount > 99
                        ? "99+"
                        : wishlistCount}
                  </span>
                </Link>
              </>
            )}

            <span aria-hidden="true" className="opacity-40">
              |
            </span>

            {!user ? (
              <div className="flex items-center gap-1 sm:gap-2 pr-2 sm:pr-3">
                <User size={16} className="text-gray-600 dark:text-gray-400" />
                <Link
                  href="/auth"
                  className="hover:text-[var(--storefront-accent)] whitespace-nowrap"
                >
                  Log in
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2 pr-2 sm:pr-3">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 group"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center overflow-hidden">
                    {showAvatarImage ? (
                      <img
                        src={activeAvatarSrc}
                        alt={user.name}
                        onError={handleAvatarError}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-xs font-semibold">
                        {getUserInitials()}
                      </span>
                    )}
                  </div>
                  <span className="hidden sm:inline text-sm hover:text-[var(--storefront-accent)] transition-colors">
                    {user.name}
                  </span>
                </Link>
              </div>
            )}

            {showCartIcon && (
              <>
                <span aria-hidden="true" className="opacity-40">
                  |
                </span>
                <button
                  type="button"
                  onClick={handleCartClick}
                  aria-label={`Open cart, ${cartCount} items`}
                  aria-expanded={isCartDrawerOpen}
                  className="flex items-center gap-1 pr-2 sm:pr-3 relative group cursor-pointer"
                >
                  <ShoppingCart
                    size={18}
                    strokeWidth={1.5}
                    className="text-gray-700 dark:text-gray-300 group-hover:text-[var(--storefront-accent)] transition-colors"
                  />
                  <span className="bg-red-600 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center absolute -top-1 -right-1">
                    {isLoading ? "..." : cartCount > 99 ? "99+" : cartCount}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
      />
    </>
  );
};

export default TopBar;
