// components/navigation/SpecializedDropdown.tsx
"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { ChevronRight, ArrowRight, RefreshCw, Zap, Loader2 } from "lucide-react";

interface Category {
  _id: string;
  id?: string;
  name: string;
  description?: string | null;
  image?: unknown;
  parent?: { _id?: string; id?: string; name?: string } | string | null;
  parentId?: string | null;
  level?: number;
  isActive?: boolean;
  order?: number;
  slug?: string;
  subcategories?: Category[];
  children?: Category[];
}

interface CategoryWithSubs extends Category {
  subcategories: CategoryWithSubs[];
}

interface SpecializedDropdownProps {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onCloseDropdown?: () => void;
  isSticky?: boolean;
}

let cachedTree: CategoryWithSubs[] | null = null;
let inflightTreePromise: Promise<CategoryWithSubs[]> | null = null;

const detectBase64Mime = (cleanBase64: string): string => {
  if (cleanBase64.startsWith("/9j/")) return "image/jpeg";
  if (cleanBase64.startsWith("iVBORw0KGgo")) return "image/png";
  if (cleanBase64.startsWith("R0lGOD")) return "image/gif";
  if (cleanBase64.startsWith("UklGR")) return "image/webp";
  return "image/png";
};

const normalizeImageSrc = (input: unknown, apiUrl: string): string | null => {
  if (!input) return null;

  if (typeof input === "object" && !Array.isArray(input)) {
    const obj = input as Record<string, unknown>;
    return normalizeImageSrc(
      obj.dataUrl ??
        obj.base64 ??
        obj.url ??
        obj.secure_url ??
        obj.src ??
        obj.path,
      apiUrl
    );
  }

  if (Array.isArray(input)) {
    for (const item of input) {
      const found = normalizeImageSrc(item, apiUrl);
      if (found) return found;
    }
    return null;
  }

  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.includes("via.placeholder.com")) return null;

  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  const compact = trimmed.replace(/\s+/g, "");
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return `data:${detectBase64Mime(compact)};base64,${compact}`;
  }

  return `${apiUrl.replace(/\/+$/, "")}/${trimmed.replace(/^\/+/, "")}`;
};

const getNodeId = (cat: Category): string => String(cat._id || cat.id || "");

const getParentId = (cat: Category): string | null => {
  const rawParent = cat.parent ?? cat.parentId ?? null;
  if (!rawParent) return null;
  if (typeof rawParent === "string") return rawParent;
  if (typeof rawParent === "object") {
    return String(rawParent._id || rawParent.id || "") || null;
  }
  return null;
};

const getCategorySlug = (cat: { slug?: string; name: string }): string =>
  cat.slug ||
  cat.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeTreeNodes = (nodes: Category[]): CategoryWithSubs[] => {
  return nodes.map((node) => {
    const rawSubs = Array.isArray(node.subcategories)
      ? node.subcategories
      : Array.isArray(node.children)
        ? node.children
        : [];

    return {
      ...node,
      _id: getNodeId(node),
      subcategories: normalizeTreeNodes(rawSubs),
    };
  });
};

const buildCategoryTree = (categories: Category[]): CategoryWithSubs[] => {
  if (!Array.isArray(categories) || categories.length === 0) return [];

  const activeCats = categories.filter((c) => c.isActive !== false);
  const nodeMap = new Map<string, CategoryWithSubs>();
  const roots: CategoryWithSubs[] = [];

  for (const cat of activeCats) {
    const id = getNodeId(cat);
    if (!id) continue;
    const existingSubs = Array.isArray(cat.subcategories)
      ? normalizeTreeNodes(cat.subcategories)
      : Array.isArray(cat.children)
        ? normalizeTreeNodes(cat.children)
        : [];

    nodeMap.set(id, {
      ...cat,
      _id: id,
      subcategories: existingSubs,
    });
  }

  for (const cat of activeCats) {
    const id = getNodeId(cat);
    const node = nodeMap.get(id);
    if (!node) continue;

    const parentId = getParentId(cat);
    if (parentId && nodeMap.has(parentId) && parentId !== id) {
      const parentNode = nodeMap.get(parentId)!;
      const alreadyExists = parentNode.subcategories.some(
        (s) => getNodeId(s) === id
      );
      if (!alreadyExists) {
        parentNode.subcategories.push(node);
      }
    } else if (!parentId) {
      roots.push(node);
    }
  }

  const finalRoots =
    roots.length > 0
      ? roots
      : Array.from(nodeMap.values()).filter((n) => (n.level ?? 0) <= 1);

  const sortByOrderThenName = (a: CategoryWithSubs, b: CategoryWithSubs) => {
    const orderDiff = (a.order ?? 0) - (b.order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return a.name.localeCompare(b.name);
  };

  finalRoots.sort(sortByOrderThenName);
  finalRoots.forEach((root) => {
    if (root.subcategories.length > 0) {
      root.subcategories.sort(sortByOrderThenName);
    }
  });

  return finalRoots;
};

const getCategoryIcon = (categoryName: string): string => {
  const name = categoryName.toLowerCase();
  if (name.includes("console") || name.includes("game") || name.includes("gaming"))
    return "🎮";
  if (name.includes("mobile") || name.includes("phone") || name.includes("smart"))
    return "📱";
  if (name.includes("audio") || name.includes("head")) return "🎧";
  if (name.includes("camera")) return "📷";
  if (name.includes("monitor") || name.includes("display")) return "🖥️";
  if (name.includes("laptop") || name.includes("pc")) return "💻";
  if (name.includes("wearable") || name.includes("watch")) return "⌚";
  if (name.includes("hardware") || name.includes("accessor") || name.includes("electric"))
    return "🔌";
  if (name.includes("gift") || name.includes("card")) return "🎁";
  return "📦";
};

const getCategoryTitleClass = (categoryName: string): string => {
  const name = categoryName.toLowerCase();
  if (name.includes("mobile") || name.includes("phone"))
    return "text-emerald-600 dark:text-emerald-400";
  if (name.includes("hardware") || name.includes("accessor"))
    return "text-purple-600 dark:text-purple-400";
  if (name.includes("sale") || name.includes("deal"))
    return "text-rose-600 dark:text-rose-400";
  return "text-orange-600 dark:text-orange-400";
};

export default function SpecializedDropdown({
  onMouseEnter,
  onMouseLeave,
  onCloseDropdown,
  isSticky = false,
}: SpecializedDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  const [categoryTree, setCategoryTree] = useState<CategoryWithSubs[]>(
    cachedTree || []
  );
  const [loading, setLoading] = useState(!cachedTree);
  const [error, setError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadCategoryTree = useCallback(
    async (forceRefresh = false) => {
      if (!forceRefresh && cachedTree && cachedTree.length > 0) {
        if (mountedRef.current) {
          setCategoryTree(cachedTree);
          setError(null);
          setLoading(false);
        }
        return;
      }

      if (!forceRefresh && inflightTreePromise) {
        try {
          if (mountedRef.current) setLoading(true);
          const tree = await inflightTreePromise;
          if (mountedRef.current) {
            setCategoryTree(tree);
            setError(null);
          }
        } catch (err) {
          if (mountedRef.current && !cachedTree) {
            setError(
              err instanceof Error ? err.message : "Failed to load categories"
            );
          }
        } finally {
          if (mountedRef.current) setLoading(false);
        }
        return;
      }

      if (mountedRef.current) {
        setLoading(true);
        setError(null);
      }

      const runner = (async (): Promise<CategoryWithSubs[]> => {
        const flatRes = await fetch(`${apiUrl}/api/categories`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (flatRes.ok) {
          const flatJson = await flatRes.json();
          const rawList: Category[] = Array.isArray(flatJson?.data)
            ? flatJson.data
            : Array.isArray(flatJson)
              ? flatJson
              : [];

          const built = buildCategoryTree(rawList);
          if (built.length > 0) {
            return built;
          }
        }

        const treeRes = await fetch(`${apiUrl}/api/categories/tree`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        if (!treeRes.ok) {
          throw new Error(`Failed to fetch categories (${treeRes.status})`);
        }

        const treeJson = await treeRes.json();
        const treeList: Category[] = Array.isArray(treeJson?.data)
          ? treeJson.data
          : Array.isArray(treeJson)
            ? treeJson
            : [];

        const normalized = normalizeTreeNodes(treeList);
        if (normalized.length === 0) {
          throw new Error("No categories available");
        }
        return normalized;
      })();

      if (!forceRefresh) {
        inflightTreePromise = runner;
      }

      try {
        const tree = await runner;
        cachedTree = tree;
        if (mountedRef.current) {
          setCategoryTree(tree);
          setError(null);
        }
      } catch (err: unknown) {
        console.error("SpecializedDropdown fetch error:", err);
        if (mountedRef.current) {
          if (cachedTree && cachedTree.length > 0) {
            setCategoryTree(cachedTree);
            setError(null);
          } else {
            setError(
              err instanceof Error
                ? err.message
                : "Unable to load categories right now."
            );
          }
        }
      } finally {
        if (inflightTreePromise === runner) {
          inflightTreePromise = null;
        }
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    },
    [apiUrl]
  );

  useEffect(() => {
    loadCategoryTree(false);
  }, [loadCategoryTree]);

  const handleLinkClick = useCallback(() => {
    onCloseDropdown?.();
  }, [onCloseDropdown]);

  const markImageBroken = useCallback((key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  }, []);

  const displayCategories = useMemo(() => {
    const withSubs = categoryTree.filter(
      (cat) => Array.isArray(cat.subcategories) && cat.subcategories.length > 0
    );
    return (withSubs.length >= 3 ? withSubs : categoryTree).slice(0, 3);
  }, [categoryTree]);

  const positionClass = isSticky
    ? "fixed left-0 right-0 mx-auto"
    : "absolute left-0 right-0";

  return (
    <div
      ref={dropdownRef}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`mx-auto max-w-7xl rounded-b-2xl border border-t-0 border-slate-200/90 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#16161b]/95 dark:text-slate-100 ${positionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 py-7 sm:px-6">
        {loading && displayCategories.length === 0 ? (
          <div className="flex items-center justify-center py-14">
            <div className="text-center">
              <Loader2 className="mx-auto mb-2.5 h-9 w-9 animate-spin text-orange-500" />
              <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                Loading specialized categories...
              </p>
            </div>
          </div>
        ) : error && displayCategories.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 py-10 text-center dark:border-white/10 dark:bg-[#202028]">
            <p className="mb-3 text-sm font-semibold text-rose-600 dark:text-red-400">
              {error}
            </p>
            <button
              type="button"
              onClick={() => loadCategoryTree(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-500 active:scale-[0.98]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : displayCategories.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 py-10 text-center dark:border-white/10 dark:bg-[#202028]">
            <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
              No specialized categories available right now.
            </p>
            <button
              type="button"
              onClick={() => loadCategoryTree(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-500 active:scale-[0.98]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {displayCategories.map((category) => {
              const icon = getCategoryIcon(category.name);
              const titleClass = getCategoryTitleClass(category.name);
              const subcategories = category.subcategories || [];
              const parentSlug = getCategorySlug(category);
              const rawCategoryImg = normalizeImageSrc(category.image, apiUrl);
              const categoryImg =
                rawCategoryImg && !brokenImages[`cat-${category._id}`]
                  ? rawCategoryImg
                  : null;

              return (
                <div
                  key={category._id}
                  className="group/card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-slate-300 hover:bg-white hover:shadow-xl dark:border-white/10 dark:bg-[#202028] dark:hover:border-white/20 dark:hover:bg-[#272731] dark:hover:shadow-black/40"
                >
                  <div>
                    {categoryImg && (
                      <div className="relative mb-3 h-24 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-[#17171c]">
                        <img
                          src={categoryImg}
                          alt={category.name}
                          loading="lazy"
                          decoding="async"
                          onError={() => markImageBroken(`cat-${category._id}`)}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105 will-change-transform"
                        />
                      </div>
                    )}

                    <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-white/10">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 text-lg" aria-hidden="true">
                          {icon}
                        </span>
                        <h4
                          className={`font-lato truncate text-base font-extrabold ${titleClass}`}
                        >
                          {category.name}
                        </h4>
                      </div>
                      {subcategories.length > 0 && (
                        <span className="shrink-0 rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                          {subcategories.length}
                        </span>
                      )}
                    </div>

                    {subcategories.length > 0 ? (
                      <div className="space-y-1">
                        {subcategories.slice(0, 6).map((sub) => {
                          const rawSubImg = normalizeImageSrc(sub.image, apiUrl);
                          const subImg =
                            rawSubImg && !brokenImages[`sub-${sub._id}`]
                              ? rawSubImg
                              : null;

                          return (
                            <Link
                              key={sub._id}
                              href={`/category/${getCategorySlug(sub)}`}
                              onClick={handleLinkClick}
                              className="group/item flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition-all duration-200 hover:bg-slate-100/90 dark:hover:bg-white/[0.07]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {subImg && (
                                  <img
                                    src={subImg}
                                    alt={sub.name}
                                    loading="lazy"
                                    decoding="async"
                                    onError={() =>
                                      markImageBroken(`sub-${sub._id}`)
                                    }
                                    className="h-6 w-6 shrink-0 rounded-md bg-slate-200 object-cover dark:bg-white/10"
                                  />
                                )}
                                <span className="truncate text-sm font-medium text-slate-700 transition-colors group-hover/item:text-orange-600 dark:text-slate-300 dark:group-hover/item:text-orange-400">
                                  {sub.name}
                                </span>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-orange-600 dark:text-slate-500 dark:group-hover/item:text-orange-400" />
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="py-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {category.description ||
                          "Explore items in this specialized category."}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-white/10">
                    <Link
                      href={`/category/${parentSlug}`}
                      onClick={handleLinkClick}
                      className="group/cta inline-flex items-center gap-1 text-xs font-bold text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
                    >
                      <span>
                        {subcategories.length > 6
                          ? `View All (${subcategories.length})`
                          : `Explore ${category.name}`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* Promo & All Categories Column */}
            <div className="flex flex-col justify-between gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-5 text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <h5 className="font-lato mb-1 text-lg font-extrabold text-white">
                  Flash Sale
                </h5>
                <p className="mb-4 text-xs leading-relaxed text-orange-50/95 sm:text-sm">
                  Up to 50% off on selected gaming gear, codes, and bundles.
                </p>
                <Link
                  href="/offers/flash-sales"
                  onClick={handleLinkClick}
                  className="group/promo inline-flex items-center gap-1.5 text-sm font-bold text-white transition-colors hover:text-orange-100"
                >
                  <span>Shop Flash Sale</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/promo:translate-x-1" />
                </Link>
              </div>

              <Link
                href="/categories"
                onClick={handleLinkClick}
                className="group/all flex items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-[#202028] dark:hover:border-white/20 dark:hover:bg-[#272731]"
              >
                <span className="text-sm font-bold text-slate-900 transition-colors group-hover/all:text-orange-600 dark:text-white dark:group-hover/all:text-orange-400">
                  Browse All Categories
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover/all:translate-x-1 group-hover/all:text-orange-600 dark:text-slate-500 dark:group-hover/all:text-orange-400" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}