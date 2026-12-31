import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  brandService,
  Brand,
  CreateBrandDto,
  UpdateBrandDto,
} from "@/services/admin/brand.service";
import {
  PencilSquareIcon,
  TrashIcon,
  DocumentPlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  TagIcon,
  CheckCircleIcon,
  XCircleIcon,
  StarIcon,
  CubeIcon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolidIcon } from "@heroicons/react/24/solid";
import PageMeta from "../../components/common/PageMeta";
import AddBrandModal from "./AddBrandModal";
import EditBrandModal from "./EditBrandModal";
import DeleteBrandModal from "./DeleteBrandModal";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

type SortKey = "name" | "newest" | "products" | "founded";

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const fmtDate = (s?: string) => {
  if (!s) return "—";
  return new Date(s).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const AllBrands: React.FC = () => {
  const { token } = useAuth();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive" | "popular"
  >("all");
  const [sortBy, setSortBy] = useState<SortKey>("name");

  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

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

  /* ------------------------ fetch ------------------------ */
  const fetchBrands = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await brandService.getAllBrands(token);
      setBrands(data);
    } catch (err) {
      console.error("Fetch brands error:", err);
      const msg = err instanceof Error ? err.message : "Failed to load brands";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void fetchBrands();
  }, [fetchBrands]);

  /* ------------------ debounce search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  /* ------------------ filter / sort ------------------ */
  const filteredBrands = useMemo(() => {
    let result = [...brands];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (b) =>
          b.name?.toLowerCase().includes(q) ||
          b.description?.toLowerCase().includes(q) ||
          b.slug?.toLowerCase().includes(q)
      );
    }

    if (statusFilter === "active") result = result.filter((b) => b.isActive);
    else if (statusFilter === "inactive")
      result = result.filter((b) => !b.isActive);
    else if (statusFilter === "popular")
      result = result.filter((b) => b.isPopular);

    switch (sortBy) {
      case "newest":
        result.sort((a, b) => {
          const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return db - da;
        });
        break;
      case "products":
        result.sort((a, b) => (b.productCount || 0) - (a.productCount || 0));
        break;
      case "founded":
        result.sort((a, b) => (b.foundedYear || 0) - (a.foundedYear || 0));
        break;
      default:
        result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    return result;
  }, [brands, debouncedSearch, statusFilter, sortBy]);

  /* ------------------ stats ------------------ */
  const stats = useMemo(
    () => ({
      total: brands.length,
      active: brands.filter((b) => b.isActive).length,
      popular: brands.filter((b) => b.isPopular).length,
      products: brands.reduce((s, b) => s + (b.productCount || 0), 0),
    }),
    [brands]
  );

  /* ------------------ CRUD handlers ------------------ */
  const handleAddBrand = async (brandData: CreateBrandDto) => {
    try {
      if (!token) {
        showToast("Please log in to create a brand", "error");
        return;
      }
      await brandService.createBrand(token, brandData);
      setIsAddModalOpen(false);
      showToast("Brand created successfully", "success");
      await fetchBrands();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create brand";
      showToast(message, "error");
      throw err;
    }
  };

  const handleEditBrand = async (brandData: UpdateBrandDto) => {
    if (!selectedBrand) return;
    try {
      const updated = await brandService.updateBrand(
        token || "",
        selectedBrand._id,
        brandData
      );
      setBrands((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      setIsEditModalOpen(false);
      setSelectedBrand(null);
      showToast("Brand updated successfully", "success");
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : "Failed to update brand",
        "error"
      );
      throw err;
    }
  };

  const handleDeleteBrand = async () => {
    if (!selectedBrand) return;
    try {
      await brandService.deleteBrand(token || "", selectedBrand._id);
      setBrands((prev) => prev.filter((b) => b._id !== selectedBrand._id));
      setIsDeleteModalOpen(false);
      setSelectedBrand(null);
      showToast("Brand deleted successfully", "success");
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : "Failed to delete brand",
        "error"
      );
      throw err;
    }
  };

  const handleTogglePopular = async (brand: Brand) => {
    setBusyId(brand._id);
    try {
      const updated = await brandService.togglePopularStatus(
        token || "",
        brand._id
      );
      setBrands((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      showToast(
        `Brand ${updated.isPopular ? "marked as popular" : "removed from popular"}`,
        "success"
      );
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : "Failed to update brand",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (brand: Brand) => {
    setBusyId(brand._id);
    try {
      const updated = await brandService.toggleStatus(token || "", brand._id);
      setBrands((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
      showToast(
        `Brand ${updated.isActive ? "activated" : "deactivated"}`,
        "success"
      );
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : "Failed to update brand",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsDeleteModalOpen(true);
  };

  /* ------------------ render: loading ------------------ */
  if (loading && brands.length === 0) {
    return (
      <>
        <PageMeta title="Brands | Admin" description="Manage brands" />
        {/* <PageBreadcrumb pageTitle="Brand Management" /> */}
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto container">
            <div className="mb-8 h-9 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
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
                    <div className="h-10 w-10 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
                    <div className="flex-1">
                      <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-1.5 h-3 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="h-4 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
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
      <PageMeta title="Brands | Admin" description="Manage brands" />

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
                <TagIcon className="h-3.5 w-3.5" />
                Catalog
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Brands
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage brand identities, popularity, and visibility.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                <DocumentPlusIcon className="h-4 w-4" /> Add Brand
              </button>
            </div>
          </header>

          {/* Error banner (non-blocking) */}
          {error && brands.length > 0 && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircleIcon className="mt-0.5 h-4 w-4 flex-none" />
              <span className="flex-1">{error}</span>
              <button
                onClick={() => void fetchBrands()}
                className="rounded-md px-2 py-0.5 text-xs font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Stat cards */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Brands"
              value={stats.total}
              accent="bg-orange-500"
              iconBackground="bg-orange-50 dark:bg-orange-500/15"
              icon={<TagIcon className="h-5 w-5 text-orange-700 dark:text-orange-300" />}
            />
            <StatCard
              label="Active Brands"
              value={stats.active}
              accent="bg-emerald-500"
              iconBackground="bg-emerald-50 dark:bg-emerald-500/15"
              icon={<CheckCircleIcon className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />}
            />
            <StatCard
              label="Popular Brands"
              value={stats.popular}
              accent="bg-amber-500"
              iconBackground="bg-amber-50 dark:bg-amber-500/15"
              icon={<StarSolidIcon className="h-5 w-5 text-amber-700 dark:text-amber-300" />}
            />
            <StatCard
              label="Total Products"
              value={stats.products.toLocaleString()}
              accent="bg-blue-500"
              iconBackground="bg-blue-50 dark:bg-blue-500/15"
              icon={<CubeIcon className="h-5 w-5 text-blue-700 dark:text-blue-300" />}
            />
          </section>

          {/* Filters */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, description, or slug…"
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

              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-9 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="name">Name A–Z</option>
                  <option value="newest">Newest</option>
                  <option value="products">Most Products</option>
                  <option value="founded">Founded Year</option>
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            {/* Status chips */}
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {[
                { value: "all", label: "All" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
                { value: "popular", label: "Popular" },
              ].map((f) => {
                const active = statusFilter === f.value;
                return (
                  <button
                    key={f.value}
                    onClick={() =>
                      setStatusFilter(f.value as typeof statusFilter)
                    }
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${active
                        ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3.5">Brand</th>
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5">Status</th>
                    {/* <th className="px-6 py-3.5">Products</th> */}
                    <th className="px-6 py-3.5">Founded</th>
                    <th className="px-6 py-3.5">Created</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredBrands.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                          <TagIcon className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {search ? "No brands match your search" : "No brands yet"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {search
                            ? "Try adjusting your search or filters."
                            : "Add your first brand to get started."}
                        </p>
                        {!search && (
                          <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition hover:from-orange-700 hover:to-red-700"
                          >
                            <DocumentPlusIcon className="h-4 w-4" /> Add Brand
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredBrands.map((brand) => (
                      <tr
                        key={brand._id}
                        className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {brand.logo ? (
                              <img
                                src={brand.logo}
                                alt={brand.name}
                                className="h-10 w-10 flex-none rounded-lg border border-slate-200 bg-white object-contain p-1 dark:border-slate-700 dark:bg-slate-800"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display =
                                    "none";
                                }}
                              />
                            ) : (
                              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-rose-500 text-sm font-bold text-white shadow-sm">
                                {brand.name?.charAt(0).toUpperCase() || "?"}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-900 dark:text-white">
                                {brand.isPopular ? (
                                  <StarSolidIcon
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 flex-none fill-current text-amber-500"
                                  />
                                ) : (
                                  <StarIcon
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 flex-none text-slate-400"
                                  />
                                )}
                                {brand.name}
                              </p>
                              <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                {brand.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <p className="line-clamp-2 max-w-xs text-sm text-slate-600 dark:text-slate-300">
                            {brand.description || (
                              <span className="text-slate-400 dark:text-slate-500">—</span>
                            )}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-col items-start gap-1">
                            <button
                              onClick={() => handleToggleActive(brand)}
                              disabled={busyId === brand._id}
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset transition disabled:opacity-60 ${brand.isActive
                                  ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30 dark:hover:bg-emerald-500/20"
                                  : "bg-slate-100 text-slate-600 ring-slate-500/20 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30 dark:hover:bg-slate-700"
                                }`}
                            >
                              {brand.isActive ? (
                                <CheckCircleIcon className="h-3 w-3" />
                              ) : (
                                <XCircleIcon className="h-3 w-3" />
                              )}
                              {brand.isActive ? "Active" : "Inactive"}
                            </button>
                            <button
                              onClick={() => handleTogglePopular(brand)}
                              disabled={busyId === brand._id}
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset transition disabled:opacity-60 ${brand.isPopular
                                  ? "bg-amber-50 text-amber-700 ring-amber-600/20 hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30 dark:hover:bg-amber-500/20"
                                  : "bg-slate-100 text-slate-600 ring-slate-500/20 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30 dark:hover:bg-slate-700"
                                }`}
                            >
                              {brand.isPopular ? (
                                <StarSolidIcon className="h-3 w-3 fill-current" />
                              ) : (
                                <StarIcon className="h-3 w-3" />
                              )}
                              {brand.isPopular ? "Popular" : "Not popular"}
                            </button>
                          </div>
                        </td>

                        {/* <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            <CubeIcon className="h-3 w-3 text-slate-500" />
                            {brand.productCount || 0}
                          </span>
                        </td> */}

                        <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {brand.foundedYear || "—"}
                        </td>

                        <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {fmtDate(brand.createdAt)}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(brand)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                              title="Edit brand"
                              aria-label="Edit brand"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(brand)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                              title="Delete brand"
                              aria-label="Delete brand"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer count */}
            {filteredBrands.length > 0 && (
              <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {filteredBrands.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {brands.length}
                  </span>{" "}
                  brands
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modals */}
      <AddBrandModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddBrand}
      />
      <EditBrandModal
        isOpen={isEditModalOpen}
        brand={selectedBrand}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedBrand(null);
        }}
        onSave={handleEditBrand}
      />
      <DeleteBrandModal
        isOpen={isDeleteModalOpen}
        brand={selectedBrand}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedBrand(null);
        }}
        onConfirm={handleDeleteBrand}
      />

      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

/* ---------------------------------------------------------------- */
/* Small components                                                  */
/* ---------------------------------------------------------------- */

const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  accent: string;
  iconBackground: string;
  icon: React.ReactNode;
}> = ({ label, value, accent, iconBackground, icon }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
    <div
      className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20 ${accent}`}
    />
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
      </div>
      <div
        className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${iconBackground}`}
      >
        {icon}
      </div>
    </div>
  </div>
);

export default AllBrands;