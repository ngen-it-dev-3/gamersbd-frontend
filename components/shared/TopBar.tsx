// components/TopBar.tsx
"use client";
import { User, Heart, ShoppingCart } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useUserAuth } from "../../app/contexts/UserAuthContext";
import { useCart } from "../../app/contexts/CartContext";
import { useWishlist } from "../../app/contexts/WishlistContext";
import { CartDrawer } from "../Cart/CartDrawer";
import PwaManager from "./PwaManager";
import { usePathname } from "next/navigation";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { useLanguage } from "../../app/contexts/languageContext";

const TopBar = () => {
  const { language, setLanguage, t } = useLanguage();
  const theme = getStorefrontTheme(usePathname());
  const routeThemeStyle =
    theme.route === "/"
      ? undefined
      : {
          backgroundColor: theme.topBarSurface,
          color: theme.topBarText,
          ["--storefront-accent" as string]: theme.accent,
        };
  const { user } = useUserAuth();
  const { totalItems, isLoading } = useCart();
  const {
    wishlist,
    refreshWishlist,
    isLoading: wishlistLoading,
  } = useWishlist();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Update cart count
  useEffect(() => {
    setCartCount(totalItems);
  }, [totalItems]);

  // Update wishlist count - FIXED: Properly track wishlist items
  useEffect(() => {
    if (wishlist && wishlist.items) {
      setWishlistCount(wishlist.totalItems || wishlist.items.length || 0);
    } else {
      setWishlistCount(0);
    }
  }, [wishlist]);

  // Refresh wishlist when user logs in or when component mounts
  useEffect(() => {
    if (user) {
      refreshWishlist();
    }
  }, [user, refreshWishlist]);

  // Listen for wishlist update events (for real-time updates)
  useEffect(() => {
    const handleWishlistUpdate = () => {
      if (user) {
        refreshWishlist();
      }
    };

    // Listen for custom event when wishlist is updated from other components
    window.addEventListener("wishlist-updated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("wishlist-updated", handleWishlistUpdate);
    };
  }, [user, refreshWishlist]);

  const handleCartClick = () => {
    setIsCartDrawerOpen(!isCartDrawerOpen);
  };

  return (
    <>
      <div
        className={`relative z-10 ${
          theme.route === "/"
            ? "bg-[#2a2a2a] dark:bg-gray-100 text-gray-100 dark:text-gray-900"
            : ""
        }`}
        style={routeThemeStyle}
      >
        <div className="max-w-7xl mx-auto py-2 flex flex-wrap items-center justify-between font-sans text-[13px] tracking-wide">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap font-lato">
            <Link
              href="/shop"
              className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium"
            >
              {t("Store")}
            </Link>
            <Link
              href="/track-order"
              className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium"
            >
              {t("Track Order")}
            </Link>
            <Link
              href="/about"
              className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium"
            >
              {t("About GB")}
            </Link>
            <Link
              href="/contact"
              className="hover:text-[var(--storefront-accent)] transition-colors uppercase font-medium"
            >
              {t("Contact")}
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-0">
            {!user ? (
              <div className="flex items-center gap-1 sm:gap-2 pr-2 sm:pr-3 border-r border-gray-700">
                <User size={16} className="text-gray-400" />
                <Link
                  href="/auth"
                  className="hover:text-[var(--storefront-accent)] whitespace-nowrap"
                >
                  {t("Sign in")}
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2 pr-2 sm:pr-3 border-r border-gray-700">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 group"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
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

            <PwaManager />

            {/* Wishlist Link with proper count */}
            <Link
              href="/wishlist"
              className="flex items-center gap-1 pr-2 sm:pr-3 border-r border-gray-700 relative group"
              onClick={() => {
                // Refresh wishlist when clicking on the link to ensure latest data
                if (user) {
                  refreshWishlist();
                }
              }}
            >
              <Heart
                size={18}
                strokeWidth={1.5}
                className="text-gray-400 group-hover:text-[var(--storefront-accent)] transition-colors"
              />
              {wishlistCount > 0 && (
                <span className="bg-red-600 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center absolute -top-1 -right-1">
                  {wishlistLoading
                    ? "..."
                    : wishlistCount > 99
                      ? "99+"
                      : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <button
              type="button"
              onClick={handleCartClick}
              aria-label={`Open cart, ${cartCount} items`}
              aria-expanded={isCartDrawerOpen}
              className="flex items-center gap-1 pr-2 sm:pr-3 border-r border-gray-700 relative group"
            >
              <ShoppingCart
                size={18}
                strokeWidth={1.5}
                className="text-gray-400 group-hover:text-[var(--storefront-accent)] transition-colors"
              />
              <span className="bg-red-600 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center absolute -top-1 -right-1">
                {isLoading ? "..." : cartCount > 99 ? "99+" : cartCount}
              </span>
            </button>

            <div className="ml-1">
              <button
                type="button"
                onClick={() => setLanguage(language === "en" ? "bn" : "en")}
                aria-label={language === "en" ? "Switch language to Bangla" : "Switch language to English"}
                className="rounded border border-gray-600 px-2 py-1 text-xs font-semibold hover:border-[var(--storefront-accent)]"
              >
                {language === "en" ? "বাংলা" : "English"}
              </button>
            </div>
            <div className="ml-1">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
      />
    </>
  );
};

export default TopBar;
