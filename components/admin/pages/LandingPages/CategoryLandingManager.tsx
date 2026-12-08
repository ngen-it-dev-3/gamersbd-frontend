"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { API_ROOT_URL } from "@/services/apiBase";
import { getStoredAuthToken } from "@/services/imageUpload.service";
import type { LandingSection } from "@/data/category-landings/types";
import EditCategoryModal from "@/components/admin/components/categories/EditCategoryModal";
import {
  LayoutTemplate,
  ExternalLink,
  Pencil,
  Settings,
  AlertCircle,
  ArrowRight,
  Globe,
  CheckCircle,
} from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types & Constants                                                 */
/* ---------------------------------------------------------------- */

interface LandingPageCategory {
  _id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  imageAlt?: string | null;
  bannerImage?: string | null;
  icon?: string | null;
  parent: { _id: string; name: string } | null;
  level: number;
  order?: number;
  featured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  landingPage?: {
    sectionsConfigured?: boolean;
    eyebrow?: string;
    title?: string;
    highlight?: string;
    description?: string;
    heroNote?: string;
    guideEyebrow?: string;
    guideTitle?: string;
    guideDescription?: string;
    sections?: LandingSection[];
  };
  isActive?: boolean;
  createdAt?: string;
  __v?: number;
}

interface CategoryResponse {
  success: boolean;
  data?: LandingPageCategory[];
  message?: string;
}

const landingPages = [
  {
    title: "Gaming",
    slug: "gaming",
    aliases: ["gaming"],
    route: "/gaming",
    image: "/images/category-landings/gaming.svg",
    accent: "from-violet-500 to-purple-500",
  },
  {
    title: "Sports",
    slug: "sports",
    aliases: ["sports"],
    route: "/sports",
    image: "/images/category-landings/sports.svg",
    accent: "from-emerald-500 to-teal-500",
  },
  {
    title: "Kids Zone",
    slug: "kids-zone",
    aliases: ["kids-zone", "kids", "kid-zone"],
    route: "/kids-zone",
    image: "/images/category-landings/kids.svg",
    accent: "from-orange-500 to-amber-500",
  },
  {
    title: "Fitness",
    slug: "fitness",
    aliases: ["fitness"],
    route: "/fitness",
    image: "/images/category-landings/fitness.svg",
    accent: "from-lime-500 to-green-500",
  },
];

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function CategoryLandingManager() {
  const [categories, setCategories] = useState<LandingPageCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState<LandingPageCategory | null>(null);
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_ROOT_URL}/categories`, { cache: "no-store" });
      const result = (await response.json()) as CategoryResponse;
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Could not load categories.");
      }
      setCategories(result.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const saveCategory = async (updatedData: Record<string, unknown>) => {
    if (!activeCategory) return;

    try {
      const token = getStoredAuthToken();
      if (!token) throw new Error("Please sign in again to manage category pages.");
      const response = await fetch(`${API_ROOT_URL}/categories/${activeCategory._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data?: LandingPageCategory;
      };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Could not save this landing page.");
      }
      const updatedCategory = result.data;
      setCategories((current) =>
        current.map((category) =>
          category._id === updatedCategory._id ? updatedCategory : category
        )
      );
      setActiveCategory(null);
      setNotice(`${activeCategory.name} landing page saved.`);
      window.setTimeout(() => setNotice(""), 3500);
    } catch (saveError) {
      setNotice(saveError instanceof Error ? saveError.message : "Could not save this landing page.");
    }
  };

  /* ------------------ Render: Loading ------------------ */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------ Render: Main ------------------ */
  return (
    <>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">

          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <Globe className="h-3.5 w-3.5" />
                Storefront CMS
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Category Landing Pages
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
                Choose a page to edit its hero copy, sections, and category images. Changes are saved to the category in the backend.
              </p>
            </div>
            <Link
              href="/admin/categories"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Settings className="h-4 w-4" /> Manage Categories
            </Link>
          </header>

          {/* Notice Toast */}
          {notice && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle className="h-4 w-4 flex-none" />
              {notice}
            </div>
          )}

          {/* Error State */}
          {error ? (
            <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-500/30 dark:bg-rose-500/10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
                <AlertCircle className="h-7 w-7 text-rose-600 dark:text-rose-400" />
              </div>
              <h2 className="text-lg font-semibold text-rose-700 dark:text-rose-300">Could not load pages</h2>
              <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>
              <button
                onClick={() => void loadCategories()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-rose-700"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {landingPages.map((page) => {
                const category = categories.find(
                  (item) => !item.parent && page.aliases.includes(item.slug)
                );
                const sections = category?.landingPage?.sections || [];
                const hasSections = category?.landingPage?.sectionsConfigured && sections.length > 0;

                return (
                  <article
                    key={page.slug}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
                  >
                    {/* Image Header */}
                    <div className="relative h-48 overflow-hidden">
                      <Image
                        src={page.image}
                        alt={page.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
                      <div className="absolute bottom-0 left-0 p-5">
                        <h2 className="text-2xl font-bold text-white">{page.title}</h2>
                      </div>
                      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${page.accent}`} />
                    </div>

                    {/* Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="mb-4">
                        {category ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${hasSections
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                                : "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300"
                              }`}
                          >
                            <LayoutTemplate className="h-3 w-3" />
                            {hasSections
                              ? `${sections.length} section${sections.length === 1 ? "" : "s"} configured`
                              : "Using default sections"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300">
                            <AlertCircle className="h-3 w-3" /> No category found
                          </span>
                        )}
                      </div>

                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                        {category ? (
                          <button
                            type="button"
                            onClick={() => {
                              setNotice("");
                              setActiveCategory(category);
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit Page
                          </button>
                        ) : (
                          <Link
                            href="/admin/categories"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Create Category
                          </Link>
                        )}
                        <Link
                          href={page.route}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Preview
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <EditCategoryModal
        isOpen={activeCategory !== null}
        category={activeCategory}
        onClose={() => setActiveCategory(null)}
        onSave={saveCategory}
        categories={categories}
      />
    </>
  );
}