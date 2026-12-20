"use client";

import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { homeSettingsService } from "@/services/homeSettings.service";
import { CatalogueSection as CatalogueSettings } from "@/types/homeSettings.types";

const FALLBACK_PRODUCT_IMAGE = "/images/fallback/fallback-product.jpeg";

const defaultSettings: CatalogueSettings = {
  enabled: true,
  image: "/images/call-to-action.jpg",
  badge: "New Arrivals",
  badgeIcon: "sparkles",
  title: "Discover Your",
  coloredTitle: "Ultimate Gaming",
  description:
    "Explore our massive collection of premium games, accessories, and exclusive merchandise. From action-packed adventures to immersive RPGs, find everything you need to level up your gaming setup.",
  primaryBtn: { text: "Go to Catalog", url: "/categories" },
  secondaryBtn: { text: "Shop Now", url: "/shop" },
  stats: { customerCount: "2k+", rating: 4.8 },
};

const CatalougeSection = () => {
  const [settings, setSettings] = useState(defaultSettings);
  const [failedPrimaryImage, setFailedPrimaryImage] = useState(false);
  const [failedDefaultImage, setFailedDefaultImage] = useState(false);
  const [failedFallbackImage, setFailedFallbackImage] = useState(false);

  useEffect(() => {
    homeSettingsService
      .getSettings()
      .then((homeSettings) => {
        const section = homeSettings.catalogueSection;
        if (section) {
          setSettings({
            ...defaultSettings,
            ...section,
            primaryBtn: { ...defaultSettings.primaryBtn, ...section.primaryBtn },
            secondaryBtn: {
              ...defaultSettings.secondaryBtn,
              ...section.secondaryBtn,
            },
            stats: { ...defaultSettings.stats, ...section.stats },
          });
        }
      })
      .catch((error) => {
        console.error("Failed to load catalogue section:", error);
      });
  }, []);

  const configuredImage = settings.image?.trim() || "";
  const defaultImage = defaultSettings.image.trim();

  useEffect(() => {
    setFailedPrimaryImage(false);
    setFailedDefaultImage(false);
    setFailedFallbackImage(false);
  }, [configuredImage, defaultImage]);

  if (!settings.enabled) return null;

  let activeImageSrc: string | null = null;
  if (configuredImage && !failedPrimaryImage) {
    activeImageSrc = configuredImage;
  } else if (defaultImage && !failedDefaultImage) {
    activeImageSrc = defaultImage;
  } else if (!failedFallbackImage) {
    activeImageSrc = FALLBACK_PRODUCT_IMAGE;
  }

  const handleImageError = () => {
    if (configuredImage && !failedPrimaryImage) {
      setFailedPrimaryImage(true);
    } else if (defaultImage && !failedDefaultImage) {
      setFailedDefaultImage(true);
    } else if (!failedFallbackImage) {
      setFailedFallbackImage(true);
    }
  };

  return (
    <section className="pt-8 pb-28 px-4 bg-white text-[#0f172a] dark:bg-[#1a1a1a] dark:text-[#f8fafc] transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative group">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#d88616]/25 via-pink-500/20 to-purple-500/25 opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 pointer-events-none" />
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm dark:shadow-none bg-gray-100 dark:bg-[#242429]">
              {activeImageSrc ? (
                <img
                  src={activeImageSrc}
                  alt="Gaming collection"
                  onError={handleImageError}
                  className="w-full h-[450px] object-cover rounded-2xl transform group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              ) : (
                <div className="flex w-full h-[450px] items-center justify-center bg-gradient-to-br from-orange-950 via-gray-900 to-black px-6 text-center">
                  <span className="text-lg font-bold uppercase tracking-widest text-orange-200">
                    {settings.coloredTitle || settings.title || "Gaming Collection"}
                  </span>
                </div>
              )}
              {settings.badge && (
                <div className="absolute top-6 left-6 bg-black/75 backdrop-blur-sm text-white px-4 py-2 rounded-full flex items-center gap-2 border border-white/15 shadow-sm transition-transform duration-300 group-hover:translate-y-0.5">
                  <SparklesIcon className="w-4 h-4 text-yellow-400 animate-pulse" />
                  <span className="text-sm font-medium">{settings.badge}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#0f172a] dark:text-white leading-tight tracking-tight transition-colors duration-200">
              {settings.title}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#d88616] to-pink-500 dark:to-pink-400 mt-1">
                {settings.coloredTitle}
              </span>
            </h2>
            <p className="text-lg text-[#475569] dark:text-gray-300 leading-relaxed transition-colors duration-200">
              {settings.description}
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              {settings.primaryBtn.text && (
                <Link
                  href={settings.primaryBtn.url || "/categories"}
                  className="group px-8 py-4 bg-gradient-to-r from-[#d88616] to-pink-600 text-white rounded-xl font-semibold flex items-center gap-2 hover:gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 hover:shadow-lg hover:shadow-[#d88616]/25"
                >
                  <span>{settings.primaryBtn.text}</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              )}
              {settings.secondaryBtn.text && (
                <Link
                  href={settings.secondaryBtn.url || "/shop"}
                  className="group px-8 py-4 bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-200 dark:bg-[#242429] dark:hover:bg-[#2d2d34] dark:text-white dark:border-white/10 rounded-xl font-semibold flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  <span>{settings.secondaryBtn.text}</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              )}
            </div>
            {/* <div className="flex items-center gap-6 pt-6">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="w-6 h-6 rounded-full bg-gradient-to-br from-[#d88616] to-pink-400 border-2 border-white dark:border-[#1a1a1a] transition-transform duration-200 hover:scale-110"
                    />
                  ))}
                </div>
                <span className="text-sm text-[#475569] dark:text-gray-400">
                  {settings.stats.customerCount} happy customers
                </span>
              </div>
              <div className="w-px h-6 bg-gray-300 dark:bg-white/15" />
              <div className="flex items-center gap-1">
                <span className="text-yellow-500 dark:text-yellow-400">★★★★★</span>
                <span className="text-sm text-[#475569] dark:text-gray-400">
                  {settings.stats.rating}/5
                </span>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CatalougeSection;