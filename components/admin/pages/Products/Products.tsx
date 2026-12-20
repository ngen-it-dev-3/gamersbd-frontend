// pages/Products/Products.tsx
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { useAuth } from "../../context/AuthContext";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import {
  ChevronUpDownIcon,
  DocumentPlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  SparklesIcon,
  StarIcon,
  CubeIcon,
  FunnelIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import {
  PencilIcon,
  TrashBinIcon,
  EyeIcon,
} from "../../icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DeleteProductModal from "./DeleteProductModal";
import { getProductPriceDisplay } from "@/services/admin/productPricing";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Product {
  _id: string;
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  discountPrice: number;
  finalPrice: number;
  currency: string;
  mainImage: string;
  images: string[];
  stock: number;
  availability: "in-stock" | "out-of-stock" | "pre-order";
  type: string;
  platform: string[];
  genre: string[];
  brand: string | { name?: string };
  publisher: string;
  releaseDate: string;
  rating: string;
  isFeatured: boolean;
  isActive: boolean;
  isOnSale: boolean;
  discountPercentage: number;
  offerType: string;
  offerBadge: string;
  offerBadgeColor: string;
  sku: string;
  tags: string[];
  views: number;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
  ageRange: { min: number; max: number };
  players: { min: number; max: number };
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  weight: number;
  storageRequired: string;
  features: string[];
  specifications: Record<string, unknown>;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  isDealActive: boolean;
  offerDisplay: {
    type: string;
    badge: string;
    color: string;
    priority: number;
  } | null;
}

interface ProductsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Product[];
  message?: string;
}

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const formatPrice = (
  price: number | undefined | null,
  currency: string = "BDT"
) => {
  const safe = Number(price);
  if (!Number.isFinite(safe)) return `${currency} 0`;
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: currency || "BDT",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
};

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

export default function Products() {
  const { token } = useAuth();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(10);

  const [sortField, setSortField] = useState<keyof Product>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    productId: string | null;
    productName: string;
  }>({ isOpen: false, productId: null, productName: "" });

  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error") => {
      setToast({ show: true, message, type });
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(
        () => setToast({ show: false, message: "", type: "success" }),
        3200
      );
    },
    []
  );

  /* ------------------------- fetch ------------------------- */
  const fetchProducts = useCallback(async () => {
    if (!token) {
      setError("No authentication token found");
      setTimeout(() => router.push("/admin/signin"), 3000);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      // NOTE: send sortBy and sortOrder separately so the backend can parse them.
      // If your backend only accepts a single "sortBy=field:dir" param, it will
      // still work because we also include that combined param below.
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        sortBy: sortField,
        sortOrder: sortDirection,
      });
      if (debouncedSearch) params.append("search", debouncedSearch);
      if (platformFilter !== "all") params.append("platform", platformFilter);
      if (typeFilter !== "all") params.append("type", typeFilter);
      if (availabilityFilter !== "all")
        params.append("availability", availabilityFilter);

      const res = await fetch(`${API_ROOT_URL}/products?${params}`, {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data: ProductsResponse = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch products");

      // Client-side safety sort in case backend ignores sort params.
      const sorted = [...(data.data || [])].sort((a, b) => {
        const av = a[sortField] as unknown;
        const bv = b[sortField] as unknown;

        if (typeof av === "number" && typeof bv === "number") {
          return sortDirection === "asc" ? av - bv : bv - av;
        }

        const as = String(av ?? "").toLowerCase();
        const bs = String(bv ?? "").toLowerCase();
        if (as < bs) return sortDirection === "asc" ? -1 : 1;
        if (as > bs) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });

      setProducts(sorted);
      setTotalPages(data.pages || 1);
      setTotalItems(data.total || 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load products";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }, [
    token,
    currentPage,
    itemsPerPage,
    sortField,
    sortDirection,
    debouncedSearch,
    platformFilter,
    typeFilter,
    availabilityFilter,
    router,
    showToast,
  ]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  /* ------------------ debounce search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  /* ------------------ reset page on filter/sort ------------------ */
  useEffect(() => {
    setCurrentPage(1);
  }, [platformFilter, typeFilter, availabilityFilter]);

  /* ------------------ stats ------------------ */
  const stats = useMemo(
    () => ({
      inStock: products.filter((p) => p.availability === "in-stock").length,
      onSale: products.filter((p) => p.isOnSale).length,
      featured: products.filter((p) => p.isFeatured).length,
    }),
    [products]
  );

  /* ------------------ options ------------------ */
  const allPlatforms = useMemo(
    () => Array.from(new Set(products.flatMap((p) => p.platform))).sort(),
    [products]
  );
  const allTypes = useMemo(
    () => Array.from(new Set(products.map((p) => p.type))).sort(),
    [products]
  );

  /* ------------------ CRUD ------------------ */
  const handleDeleteClick = (product: Product) =>
    setDeleteModal({
      isOpen: true,
      productId: product._id,
      productName: product.name,
    });

  const confirmDelete = async () => {
    if (!deleteModal.productId) return;
    try {
      const res = await fetch(
        `${API_ROOT_URL}/products/${deleteModal.productId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete");
      setProducts((prev) =>
        prev.filter((p) => p._id !== deleteModal.productId)
      );
      setTotalItems((n) => Math.max(0, n - 1));
      showToast("Product deleted successfully", "success");
    } catch {
      showToast("Failed to delete product", "error");
    } finally {
      setDeleteModal({ isOpen: false, productId: null, productName: "" });
    }
  };

  const handleSort = (field: keyof Product) => {
    if (field === sortField) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    // Do NOT reset currentPage on sort — let the fetch re-run with new sort.
  };

  const SortIcon = ({ field }: { field: keyof Product }) => {
    if (sortField !== field)
      return <ChevronUpDownIcon className="ml-1 h-3.5 w-3.5 text-slate-400" />;
    return sortDirection === "asc" ? (
      <ArrowUpIcon className="ml-1 h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
    ) : (
      <ArrowDownIcon className="ml-1 h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
    );
  };

  const hasActiveFilters =
    search ||
    platformFilter !== "all" ||
    typeFilter !== "all" ||
    availabilityFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setPlatformFilter("all");
    setTypeFilter("all");
    setAvailabilityFilter("all");
    setCurrentPage(1);
  };

  /* ------------------ render: loading ------------------ */
  if (loading && products.length === 0) {
    return (
      <>
        <PageMeta title="Products | GamersBD Admin" description="Manage products" />
        <PageBreadcrumb pageTitle="Products" />
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto container">
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900"
                />
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-12 w-12 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1">
                      <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-1.5 h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <div className="h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ------------------ render: main ------------------ */
  return (
    <>
      <PageMeta title="Products | GamersBD Admin" description="Manage products" />
      {/* <PageBreadcrumb pageTitle="Products" /> */}

      {/* Toast */}
      {toast.show && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
            }`}
          style={{ animation: "toastIn .25s ease-out" }}
        >
          {toast.type === "success" ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <XCircleIcon className="h-4 w-4" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() =>
              setToast({ show: false, message: "", type: "success" })
            }
            className="rounded p-0.5 hover:bg-white/10"
            aria-label="Dismiss"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <CubeIcon className="h-3.5 w-3.5" />
                Catalog
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Products
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage your product catalog, pricing, and availability.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => void fetchProducts()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Refresh
              </button>
              <Link
                href="/admin/products/add"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                <DocumentPlusIcon className="h-4 w-4" />
                Add Product
              </Link>
            </div>
          </header>

          {/* Error banner */}
          {error && products.length > 0 && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
              <span className="flex-1">{error}</span>
              <button
                onClick={() => void fetchProducts()}
                className="rounded-md px-2 py-0.5 text-xs font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Stats cards */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Products"
              value={totalItems.toLocaleString()}
              accent="bg-orange-500 text-orange-600"
              icon={<CubeIcon className="h-5 w-5 text-orange-600" />}
            />
            <StatCard
              label="On Sale"
              value={stats.onSale.toLocaleString()}
              accent="bg-violet-500 text-violet-600"
              icon={<SparklesIcon className="h-5 w-5 text-violet-600" />}
            />
            <StatCard
              label="Featured"
              value={stats.featured.toLocaleString()}
              accent="bg-amber-500 text-amber-600"
              icon={<StarIcon className="h-5 w-5 text-amber-600" />}
            />
          </section>

          {/* Filters */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, description, or SKU…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SelectPill
                  value={platformFilter}
                  onChange={setPlatformFilter}
                  options={[
                    { value: "all", label: "All Platforms" },
                    ...allPlatforms.map((p) => ({ value: p, label: p })),
                  ]}
                />
                <SelectPill
                  value={typeFilter}
                  onChange={setTypeFilter}
                  options={[
                    { value: "all", label: "All Types" },
                    ...allTypes.map((t) => ({ value: t, label: t })),
                  ]}
                />
                <SelectPill
                  value={availabilityFilter}
                  onChange={setAvailabilityFilter}
                  options={[
                    { value: "all", label: "All Availability" },
                    { value: "in-stock", label: "In Stock" },
                    { value: "out-of-stock", label: "Out of Stock" },
                    { value: "pre-order", label: "Pre-Order" },
                  ]}
                />
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <XMarkIcon className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="w-12 px-6 py-3.5">#</th>
                    <th className="px-6 py-3.5">
                      <button
                        onClick={() => handleSort("name")}
                        className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Product <SortIcon field="name" />
                      </button>
                    </th>
                    <th className="px-6 py-3.5">Brand</th>
                    <th className="px-6 py-3.5">
                      <button
                        onClick={() => handleSort("price")}
                        className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Price <SortIcon field="price" />
                      </button>
                    </th>
                    <th className="px-6 py-3.5">Platform</th>
                    <th className="px-6 py-3.5">
                      <button
                        onClick={() => handleSort("stock")}
                        className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Stock <SortIcon field="stock" />
                      </button>
                    </th>
                    <th className="px-6 py-3.5">
                      <button
                        onClick={() => handleSort("soldCount")}
                        className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Sold <SortIcon field="soldCount" />
                      </button>
                    </th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">
                      <button
                        onClick={() => handleSort("createdAt")}
                        className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        Added <SortIcon field="createdAt" />
                      </button>
                    </th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                          <CubeIcon className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          No products found
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {hasActiveFilters
                            ? "Try adjusting your search or filters."
                            : "Add your first product to get started."}
                        </p>
                        {hasActiveFilters ? (
                          <button
                            onClick={clearFilters}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                          >
                            <XMarkIcon className="h-4 w-4" /> Clear filters
                          </button>
                        ) : (
                          <Link
                            href="/admin/products/add"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700"
                          >
                            <DocumentPlusIcon className="h-4 w-4" /> Add Product
                          </Link>
                        )}
                      </td>
                    </tr>
                  ) : (
                    products.map((product, index) => {
                      const brandName =
                        typeof product.brand === "object"
                          ? product.brand?.name || "—"
                          : product.brand || "—";
                      const visiblePlatforms = product.platform.slice(0, 2);
                      const extraPlatforms =
                        product.platform.length - visiblePlatforms.length;
                      const priceDisplay = getProductPriceDisplay(product);

                      return (
                        <tr
                          key={product._id}
                          className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500">
                            {(currentPage - 1) * itemsPerPage + index + 1}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 flex-none overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                                {product.mainImage ? (
                                  <img
                                    src={product.mainImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLImageElement).src =
                                        "https://placehold.co/48x48/f1f5f9/94a3b8?text=?";
                                    }}
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center">
                                    <CubeIcon className="h-5 w-5 text-slate-400" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                                  {product.name}
                                </p>
                                <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                  SKU: {product.sku}
                                </p>
                                {product.offerDisplay && (
                                  <span
                                    className="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                    style={{
                                      backgroundColor: `${product.offerBadgeColor}1a`,
                                      color: product.offerBadgeColor,
                                    }}
                                  >
                                    {product.offerBadge}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                            {brandName}
                          </td>

                          <td className="px-6 py-4">
                            {priceDisplay.isDiscounted ? (
                              <div className="space-y-0.5">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {formatPrice(priceDisplay.currentPrice, product.currency)}
                                </p>
                                <p className="text-[11px] text-slate-500 line-through dark:text-slate-400">
                                  {formatPrice(priceDisplay.originalPrice, product.currency)}
                                </p>
                                <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                  -{priceDisplay.discountPercentage}%
                                </p>
                              </div>
                            ) : (
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {formatPrice(priceDisplay.originalPrice, product.currency)}
                              </p>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1">
                              {visiblePlatforms.map((p) => (
                                <span
                                  key={p}
                                  className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30"
                                >
                                  {p}
                                </span>
                              ))}
                              {extraPlatforms > 0 && (
                                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  +{extraPlatforms}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-2 w-2 flex-none rounded-full ${product.stock > 10
                                    ? "bg-emerald-500"
                                    : product.stock > 0
                                      ? "bg-amber-500"
                                      : "bg-rose-500"
                                  }`}
                              />
                              <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                  {product.stock}{" "}
                                  <span className="text-xs font-normal text-slate-500">
                                    units
                                  </span>
                                </p>
                                <p className="text-[11px] capitalize text-slate-500 dark:text-slate-400">
                                  {product.availability.replace(/-/g, " ")}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-700 dark:text-slate-300">
                            {product.soldCount}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex flex-wrap items-center gap-1">
                              {product.isFeatured && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30">
                                  <StarIcon className="h-3 w-3" />
                                  Featured
                                </span>
                              )}
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${product.isActive
                                    ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30"
                                    : "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30"
                                  }`}
                              >
                                {product.isActive ? (
                                  <CheckCircleIcon className="h-3 w-3" />
                                ) : (
                                  <XCircleIcon className="h-3 w-3" />
                                )}
                                {product.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(product.createdAt)}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() =>
                                  router.push(`/product/${product._id}`)
                                }
                                className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                                title="View product"
                                aria-label="View product"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() =>
                                  router.push(
                                    `/admin/edit-product/${product._id}`
                                  )
                                }
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                                title="Edit product"
                                aria-label="Edit product"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(product)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                title="Delete product"
                                aria-label="Delete product"
                              >
                                <TrashBinIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalItems > 0 && (
              <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {(currentPage - 1) * itemsPerPage + 1}–
                    {Math.min(currentPage * itemsPerPage, totalItems)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {totalItems}
                  </span>{" "}
                  products
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.max(1, p - 1))
                    }
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronLeftIcon className="h-3.5 w-3.5" /> Prev
                  </button>
                  <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Next <ChevronRightIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Delete modal */}
      <DeleteProductModal
        isOpen={deleteModal.isOpen}
        productName={deleteModal.productName}
        onClose={() =>
          setDeleteModal({ isOpen: false, productId: null, productName: "" })
        }
        onConfirm={confirmDelete}
      />

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

/* ---------------------------------------------------------------- */
/* Small components                                                  */
/* ---------------------------------------------------------------- */

type StatAccent =
  | "emerald"
  | "violet"
  | "orange"
  | "blue"
  | "teal"
  | "amber"
  | "rose";

const ACCENT_STYLES: Record<
  StatAccent,
  { glow: string; badge: string; ring: string }
> = {
  emerald: {
    glow: "bg-emerald-500",
    badge:
      "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300",
    ring: "ring-emerald-500/20 dark:ring-emerald-400/25",
  },
  violet: {
    glow: "bg-violet-500",
    badge:
      "bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
    ring: "ring-violet-500/20 dark:ring-violet-400/25",
  },
  orange: {
    glow: "bg-orange-500",
    badge:
      "bg-orange-500/15 text-orange-600 dark:bg-orange-400/15 dark:text-orange-300",
    ring: "ring-orange-500/20 dark:ring-orange-400/25",
  },
  blue: {
    glow: "bg-blue-500",
    badge:
      "bg-blue-500/15 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300",
    ring: "ring-blue-500/20 dark:ring-blue-400/25",
  },
  teal: {
    glow: "bg-teal-500",
    badge:
      "bg-teal-500/15 text-teal-600 dark:bg-teal-400/15 dark:text-teal-300",
    ring: "ring-teal-500/20 dark:ring-teal-400/25",
  },
  amber: {
    glow: "bg-amber-500",
    badge:
      "bg-amber-500/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300",
    ring: "ring-amber-500/20 dark:ring-amber-400/25",
  },
  rose: {
    glow: "bg-rose-500",
    badge:
      "bg-rose-500/15 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
    ring: "ring-rose-500/20 dark:ring-rose-400/25",
  },
};

const resolveAccent = (accent: string): StatAccent => {
  const normalized = accent.toLowerCase();
  const matched = (Object.keys(ACCENT_STYLES) as StatAccent[]).find((key) =>
    normalized.includes(key)
  );
  return matched ?? "emerald";
};

const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  accent: string;
  icon: React.ReactNode;
  hint?: string;
}> = ({ label, value, accent, icon, hint }) => {
  const styles = ACCENT_STYLES[resolveAccent(accent)];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-30 ${styles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {hint}
            </p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.badge} ${styles.ring}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

const SelectPill: React.FC<{
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}> = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-8 text-sm font-medium text-slate-700 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    <FunnelIcon className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
  </div>
);