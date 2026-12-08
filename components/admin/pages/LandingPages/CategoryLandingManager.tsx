"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { API_ROOT_URL } from "@/services/apiBase";
import { getStoredAuthToken } from "@/services/imageUpload.service";
import type { LandingSection } from "@/data/category-landings/types";
import EditCategoryModal from "@/components/admin/components/categories/EditCategoryModal";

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
    accent: "border-violet-400",
  },
  {
    title: "Sports",
    slug: "sports",
    aliases: ["sports"],
    route: "/sports",
    image: "/images/category-landings/sports.svg",
    accent: "border-emerald-500",
  },
  {
    title: "Kids Zone",
    slug: "kids-zone",
    aliases: ["kids-zone", "kids", "kid-zone"],
    route: "/kids-zone",
    image: "/images/category-landings/kids.svg",
    accent: "border-orange-400",
  },
  {
    title: "Fitness",
    slug: "fitness",
    aliases: ["fitness"],
    route: "/fitness",
    image: "/images/category-landings/fitness.svg",
    accent: "border-lime-500",
  },
];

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
          category._id === updatedCategory._id ? updatedCategory : category,
        ),
      );
      setActiveCategory(null);
      setNotice(`${activeCategory.name} landing page saved.`);
      window.setTimeout(() => setNotice(""), 3500);
    } catch (saveError) {
      setNotice(saveError instanceof Error ? saveError.message : "Could not save this landing page.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-admin-gray-600 dark:text-admin-gray-300">Loading landing pages…</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-base-100 px-4 py-8 text-admin-gray-900 dark:bg-admin-gray-900 dark:text-admin-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">Storefront CMS</p>
            <h1 className="mt-2 text-3xl font-bold">Category Landing Pages</h1>
            <p className="mt-2 max-w-2xl text-sm text-admin-gray-600 dark:text-admin-gray-300">
              Choose a page to edit its hero copy, sections, and category images. Changes are saved to the category in the backend.
            </p>
          </div>
          <Link
            href="/admin/categories"
            className="rounded-lg border border-admin-gray-300 px-4 py-2 text-sm font-semibold hover:bg-admin-gray-50 dark:border-admin-gray-700 dark:hover:bg-admin-gray-800"
          >
            Manage categories
          </Link>
        </header>

        {notice && (
          <p role="status" className="fixed right-4 top-4 z-[100] max-w-lg rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 shadow-lg dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
            {notice}
          </p>
        )}

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
            <p className="font-semibold">Could not load category pages</p>
            <p className="mt-2 text-sm">{error}</p>
            <button type="button" onClick={() => void loadCategories()} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">
              Try again
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {landingPages.map((page) => {
              const category = categories.find(
                (item) => !item.parent && page.aliases.includes(item.slug),
              );
              const sections = category?.landingPage?.sections || [];

              return (
                <article key={page.slug} className={`overflow-hidden rounded-2xl border-l-4 ${page.accent} bg-admin-white shadow-sm dark:bg-admin-gray-800`}>
                  <div className="relative h-48">
                    <Image src={page.image} alt="" fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                    <h2 className="absolute bottom-4 left-5 text-2xl font-black text-white">{page.title}</h2>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-admin-gray-600 dark:text-admin-gray-300">
                      {category
                        ? category.landingPage?.sectionsConfigured && sections.length > 0
                          ? `${sections.length} ${sections.length === 1 ? "section" : "sections"} configured`
                          : "Using the 9 category-specific default sections"
                        : "No matching active top-level category was found."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {category ? (
                        <button
                          type="button"
                          onClick={() => {
                            setNotice("");
                            setActiveCategory(category);
                          }}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                          Edit page content
                        </button>
                      ) : (
                        <Link href="/admin/categories" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                          Create category
                        </Link>
                      )}
                      <Link href={page.route} target="_blank" rel="noreferrer" className="rounded-lg border border-admin-gray-300 px-4 py-2 text-sm font-semibold hover:bg-admin-gray-50 dark:border-admin-gray-700 dark:hover:bg-admin-gray-700">
                        Preview storefront
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <EditCategoryModal
        isOpen={activeCategory !== null}
        category={activeCategory}
        onClose={() => setActiveCategory(null)}
        onSave={saveCategory}
        categories={categories}
      />
    </main>
  );
}
