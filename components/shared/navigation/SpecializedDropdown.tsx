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

  // If no roots had parent === null, fallback to level === 0 or top-level nodes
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
    return "text-emerald-400 dark:text-emerald-600";
  if (name.includes("hardware") || name.includes("accessor"))
    return "text-purple-400 dark:text-purple-600";
  if (name.includes("sale") || name.includes("deal"))
    return "text-rose-400 dark:text-rose-600";
  return "text-orange-400 dark:text-orange-600";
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

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-server.ngengroup.org";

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
        // Fetch flat categories first so parent-child mapping is always complete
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

        // Fallback to tree endpoint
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
      className={`bg-[#1a1a1a] dark:bg-white max-w-7xl mx-auto shadow-2xl border-t border-white/10 dark:border-gray-200 ${positionClass}`}
      style={{
        top: isSticky ? "73px" : "100%",
        zIndex: 100,
        maxHeight: "calc(100vh - 96px)",
        overflowY: "auto",
      }}
    >
      <div className="px-4 sm:px-6 py-8">
        {loading && displayCategories.length === 0 ? (
          <div className="flex justify-center items-center py-14">
            <div className="text-center">
              <Loader2 className="w-9 h-9 text-orange-500 animate-spin mx-auto mb-2.5" />
              <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-600">
                Loading specialized categories...
              </p>
            </div>
          </div>
        ) : error && displayCategories.length === 0 ? (
          <div className="text-center py-10 rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-sm font-semibold text-red-400 mb-3">{error}</p>
            <button
              type="button"
              onClick={() => loadCategoryTree(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : displayCategories.length === 0 ? (
          <div className="text-center py-10 rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200">
            <p className="text-sm text-gray-400 dark:text-gray-600 mb-3">
              No specialized categories available right now.
            </p>
            <button
              type="button"
              onClick={() => loadCategoryTree(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            {displayCategories.map((category) => {
              const icon = getCategoryIcon(category.name);
              const titleClass = getCategoryTitleClass(category.name);
              const subcategories = category.subcategories || [];
              const parentSlug = getCategorySlug(category);
              const categoryImg = normalizeImageSrc(category.image, apiUrl);

              return (
                <div
                  key={category._id}
                  className="rounded-2xl bg-[#242429]/80 dark:bg-gray-50 border border-white/10 dark:border-gray-200 p-4 flex flex-col justify-between"
                >
                  <div>
                    {/* Optional Category Banner Image */}
                    {categoryImg && (
                      <div className="relative h-24 w-full rounded-xl overflow-hidden bg-gray-900 mb-3">
                        <img
                          src={categoryImg}
                          alt={category.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10 dark:border-gray-200">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{icon}</span>
                        <h4
                          className={`font-bold text-base truncate ${titleClass}`}
                        >
                          {category.name}
                        </h4>
                      </div>
                      {subcategories.length > 0 && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/10 dark:bg-gray-200 text-gray-300 dark:text-gray-700 shrink-0">
                          {subcategories.length}
                        </span>
                      )}
                    </div>

                    {/* Subcategories List */}
                    {subcategories.length > 0 ? (
                      <div className="space-y-1">
                        {subcategories.slice(0, 6).map((sub) => {
                          const subImg = normalizeImageSrc(sub.image, apiUrl);

                          return (
                            <Link
                              key={sub._id}
                              href={`/category/${getCategorySlug(sub)}`}
                              onClick={handleLinkClick}
                              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-white/5 dark:hover:bg-gray-200/70 transition-colors group"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {subImg && (
                                  <img
                                    src={subImg}
                                    alt={sub.name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-6 h-6 rounded-md object-cover shrink-0 bg-gray-800"
                                  />
                                )}
                                <span className="text-sm text-gray-300 dark:text-gray-700 group-hover:text-orange-400 dark:group-hover:text-orange-600 transition-colors truncate">
                                  {sub.name}
                                </span>
                              </div>
                              <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 dark:text-gray-600 py-2">
                        {category.description ||
                          "Explore items in this specialized category."}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 mt-3 border-t border-white/5 dark:border-gray-200/80">
                    <Link
                      href={`/category/${parentSlug}`}
                      onClick={handleLinkClick}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400 hover:text-orange-300 dark:text-orange-600 dark:hover:text-orange-700 transition-colors group"
                    >
                      <span>
                        {subcategories.length > 6
                          ? `View All (${subcategories.length})`
                          : `Explore ${category.name}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* Promo & All Categories Column */}
            <div className="flex flex-col justify-between gap-4">
              <div className="rounded-2xl bg-gradient-to-br from-orange-600 to-amber-600 p-5 text-white shadow-lg">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 mb-3">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h5 className="font-bold text-white text-lg mb-1">
                  Flash Sale
                </h5>
                <p className="text-xs sm:text-sm text-orange-50/90 mb-4 leading-relaxed">
                  Up to 50% off on selected gaming gear, codes, and bundles.
                </p>
                <Link
                  href="/offers/flash-sales"
                  onClick={handleLinkClick}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-orange-100 transition-colors group"
                >
                  <span>Shop Flash Sale</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <Link
                href="/categories"
                onClick={handleLinkClick}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#242429] dark:bg-gray-50 hover:bg-[#2c2c33] dark:hover:bg-gray-100 border border-white/10 dark:border-gray-200 transition-colors group"
              >
                <span className="text-sm font-bold text-white dark:text-gray-900 group-hover:text-orange-400 dark:group-hover:text-orange-600 transition-colors">
                  Browse All Categories
                </span>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}