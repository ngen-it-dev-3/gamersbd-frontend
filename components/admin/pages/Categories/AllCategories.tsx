import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import { getStoredAuthToken } from "@/services/imageUpload.service";
import {
  matchesCategoryLevel,
  sortCategoriesByHierarchy,
} from "@/services/admin/categoryHierarchy";
import {
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  FunnelIcon,
  ArrowsUpDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  HomeIcon,
  PlusIcon,
  ArrowLeftIcon,
  PencilSquareIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  FolderIcon,
  FolderOpenIcon,
  DocumentIcon,
  Squares2X2Icon,
  ArrowPathIcon,
  TagIcon,
  QueueListIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import EditCategoryModal from "../../components/categories/EditCategoryModal";
import AddCategoryModal from "../../components/categories/AddCategoryModal";
import DeleteCategoryModal from "../../components/categories/DeleteCategoryModal";
import Link from "next/link";

/* ---------------------------------------------------------------- */
/* Types                                                             */
/* ---------------------------------------------------------------- */

interface Category {
  _id: string;
  name: string;
  description: string | null;
  image: string | null;
  bannerImage?: string | null;
  imageAlt?: string | null;
  landingPage?: {
    eyebrow?: string;
    title?: string;
    highlight?: string;
    description?: string;
    heroNote?: string;
    guideEyebrow?: string;
    guideTitle?: string;
    guideDescription?: string;
  };
  parent: { _id: string; name: string } | null;
  level: number;
  createdAt: string;
  __v: number;
}

interface ApiResponse {
  success: boolean;
  count: number;
  data: Category[];
  message?: string;
}

interface SortConfig {
  key: keyof Category | "parentName" | null;
  direction: "asc" | "desc" | null;
}

/* ---------------------------------------------------------------- */
/* Main                                                              */
/* ---------------------------------------------------------------- */

const AllCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: null,
    direction: null,
  });
  const [levelFilter, setLevelFilter] = useState("all");
  const [showHierarchy, setShowHierarchy] = useState(false);

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    categoryId: string | null;
    categoryName: string;
  }>({ isOpen: false, categoryId: null, categoryName: "" });

  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    category: Category | null;
  }>({ isOpen: false, category: null });

  const [addModal, setAddModal] = useState({ isOpen: false });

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
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_ROOT_URL}/categories`, {
        cache: "no-store",
      });
      const data: ApiResponse = await res.json();
      if (res.ok && data.success) setCategories(data.data);
      else setError(data.message || "Failed to fetch categories");
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  /* ------------------ debounce search ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  /* ------------------ filter / sort ------------------ */
  const filteredData = useMemo(() => {
    let result = [...categories];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.description && c.description.toLowerCase().includes(q)) ||
          (c.parent?.name && c.parent.name.toLowerCase().includes(q))
      );
    }

    if (levelFilter !== "all") {
      result = result.filter((category) =>
        matchesCategoryLevel(category, levelFilter)
      );
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        let av: any = a[sortConfig.key as keyof Category];
        let bv: any = b[sortConfig.key as keyof Category];
        if (sortConfig.key === "parentName") {
          av = a.parent?.name || "";
          bv = b.parent?.name || "";
        }
        if (sortConfig.key === "createdAt") {
          av = new Date(av).getTime();
          bv = new Date(bv).getTime();
        }
        if (av < bv) return sortConfig.direction === "asc" ? -1 : 1;
        if (av > bv) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    } else if (showHierarchy) {
      result = sortCategoriesByHierarchy(result);
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [categories, debouncedSearch, levelFilter, sortConfig, showHierarchy]);

  /* ------------------ pagination ------------------ */
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredData.length);
  const paginatedData = filteredData.slice(startIndex, endIndex);

  useEffect(() => setCurrentPage(1), [debouncedSearch, levelFilter, pageSize]);

  const handlePageChange = (page: number) =>
    setCurrentPage(Math.min(Math.max(1, page), totalPages));

  const handleSort = (key: keyof Category | "parentName") => {
    setSortConfig({
      key,
      direction:
        sortConfig.key === key && sortConfig.direction === "asc" ? "desc" : "asc",
    });
    setShowHierarchy(false);
  };

  const renderSortIcon = (key: keyof Category | "parentName") => {
    if (sortConfig.key !== key)
      return <ArrowsUpDownIcon className="ml-1 h-3.5 w-3.5 text-slate-400" />;
    return sortConfig.direction === "asc" ? (
      <ArrowUpIcon className="ml-1 h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
    ) : (
      <ArrowDownIcon className="ml-1 h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
    );
  };

  /* ------------------ stats ------------------ */
  const stats = useMemo(
    () => ({
      total: categories.length,
      parents: categories.filter((category) => !category.parent).length,
      children: categories.filter((category) => Boolean(category.parent)).length,
      withDesc: categories.filter((c) => c.description).length,
    }),
    [categories]
  );

  /* ------------------ CRUD handlers ------------------ */
  const handleSaveEdit = async (updatedData: any) => {
    if (!editModal.category) return;
    try {
      const dataToSend = {
        ...updatedData,
        parent: updatedData.parent === "" ? null : updatedData.parent,
      };
      const token = getStoredAuthToken();
      if (!token) throw new Error("Please sign in again to manage categories");
      const res = await fetch(
        `${API_ROOT_URL}/categories/${editModal.category._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(dataToSend),
        }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchCategories();
        showToast("Category updated successfully", "success");
        setEditModal({ isOpen: false, category: null });
      } else {
        showToast(data.message || "Failed to update category", "error");
      }
    } catch (err) {
      console.error(err);
      showToast(
        err instanceof Error ? err.message : "Error connecting to server",
        "error"
      );
    }
  };

  const handleSaveAdd = async (categoryData: any) => {
    try {
      const token = getStoredAuthToken();
      if (!token) throw new Error("Please sign in again to manage categories");
      const res = await fetch(`${API_ROOT_URL}/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(categoryData),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchCategories();
        showToast("Category created successfully", "success");
        setAddModal({ isOpen: false });
      } else {
        showToast(data.message || "Failed to create category", "error");
      }
    } catch {
      showToast("Error connecting to server", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal.categoryId) return;
    try {
      const token = getStoredAuthToken();
      if (!token) throw new Error("Please sign in again to manage categories");
      const res = await fetch(
        `${API_ROOT_URL}/categories/${deleteModal.categoryId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (res.ok) {
        setCategories((prev) =>
          prev.filter((c) => c._id !== deleteModal.categoryId)
        );
        showToast("Category deleted successfully", "success");
      } else {
        const data = await res.json();
        showToast(data.message || "Failed to delete category", "error");
      }
    } catch {
      showToast("Error connecting to server", "error");
    } finally {
      setDeleteModal({ isOpen: false, categoryId: null, categoryName: "" });
    }
  };

  /* ------------------ helpers ------------------ */
  const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const LevelBadge: React.FC<{ level: number }> = ({ level }) => {
    const map = {
      0: {
        label: "Parent",
        cls: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30",
        Icon: FolderIcon,
      },
      1: {
        label: "Child",
        cls: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30",
        Icon: DocumentIcon,
      },
    } as Record<number, { label: string; cls: string; Icon: any }>;
    const cfg = map[level] ?? {
      label: `Level ${level}`,
      cls: "bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/30",
      Icon: TagIcon,
    };
    const Icon = cfg.Icon;
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cfg.cls}`}
      >
        <Icon className="h-3 w-3" />
        {cfg.label}
      </span>
    );
  };

  /* ------------------ render: loading ------------------ */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
        <div className="mx-auto container">
          <div className="mb-8 h-9 w-72 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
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
                  <div className="h-4 w-8 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="flex-1">
                    <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-1.5 h-3 w-56 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
                  <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------ render: error ------------------ */
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
            <XCircleIcon className="h-8 w-8 text-rose-600 dark:text-rose-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Unable to load categories
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            onClick={() => void fetchCategories()}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            <ArrowPathIcon className="h-4 w-4" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  /* ------------------ render: main ------------------ */
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto container p-4 sm:p-6 lg:p-8">
        {/* Toast */}
        {toast.show && (
          <div
            className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"
              }`}
            style={{ animation: "toastIn 0.25s ease-out" }}
          >
            {toast.type === "success" ? (
              <CheckCircleIcon className="h-4 w-4" />
            ) : (
              <XCircleIcon className="h-4 w-4" />
            )}
            {toast.message}
          </div>
        )}

        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button
              onClick={() => window.history.back()}
              className="mb-3 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Back
            </button>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <FolderOpenIcon className="h-3.5 w-3.5" />
              Catalog
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              All Categories
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Organize your product catalog with hierarchical categories.
            </p>
          </div>
          <button
            onClick={() => setAddModal({ isOpen: true })}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" /> Create Category
          </button>
        </header>

        {/* Breadcrumb + stats */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <li>
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <HomeIcon className="h-3.5 w-3.5" /> Dashboard
                </Link>
              </li>
              <li className="text-slate-300 dark:text-slate-600">/</li>
              <li
                className="font-medium text-slate-700 dark:text-slate-200"
                aria-current="page"
              >
                All Categories
              </li>
            </ol>
          </nav>
          <div className="hidden items-center gap-2 text-xs md:flex">
            <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              {stats.total} total
            </span>
            <span className="rounded-full bg-violet-50 px-2 py-0.5 font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
              {stats.parents} parents
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {stats.children} children
            </span>
          </div>
        </div>

        {/* Stats cards */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Categories"
            value={stats.total}
            accent="bg-blue-500 text-blue-600"
            icon={<Squares2X2Icon className="h-5 w-5 text-blue-700 dark:text-blue-300" />}
            iconBackground="bg-blue-50 dark:bg-blue-500/15"
          />
          <StatCard
            label="Parent Categories"
            value={stats.parents}
            accent="bg-violet-500 text-violet-600"
            icon={<FolderIcon className="h-5 w-5 text-violet-700 dark:text-violet-300" />}
            iconBackground="bg-violet-50 dark:bg-violet-500/15"
          />
          <StatCard
            label="Child Categories"
            value={stats.children}
            accent="bg-emerald-500 text-emerald-600"
            icon={<DocumentIcon className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />}
            iconBackground="bg-emerald-50 dark:bg-emerald-500/15"
          />
          <StatCard
            label="With Description"
            value={stats.withDesc}
            accent="bg-orange-500 text-orange-600"
            icon={<QueueListIcon className="h-5 w-5 text-orange-700 dark:text-orange-300" />}
            iconBackground="bg-orange-50 dark:bg-orange-500/15"
          />
        </section>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, description, or parent…"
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
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">All Levels</option>
                <option value="0">Parent Only</option>
                <option value="1">Child Only</option>
              </select>

              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>

              <button
                onClick={() => {
                  setShowHierarchy((v) => !v);
                  setSortConfig({ key: null, direction: null });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${showHierarchy
                    ? "border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                title="Toggle hierarchical view"
              >
                <FunnelIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Hierarchy</span>
              </button>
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
                      Name {renderSortIcon("name")}
                    </button>
                  </th>
                  <th className="px-6 py-3.5">Description</th>
                  <th className="px-6 py-3.5">
                    <button
                      onClick={() => handleSort("parentName")}
                      className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Parent {renderSortIcon("parentName")}
                    </button>
                  </th>
                  <th className="px-6 py-3.5">
                    <button
                      onClick={() => handleSort("level")}
                      className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Level {renderSortIcon("level")}
                    </button>
                  </th>
                  <th className="px-6 py-3.5">
                    <button
                      onClick={() => handleSort("createdAt")}
                      className="inline-flex items-center hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      Created {renderSortIcon("createdAt")}
                    </button>
                  </th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                        <FolderOpenIcon className="h-7 w-7 text-slate-400" />
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        No categories found
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Try adjusting your search or filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, index) => (
                    <tr
                      key={item._id}
                      className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {item.level > 0 && (
                            <span className="text-slate-300 dark:text-slate-600">
                              ↳
                            </span>
                          )}
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {item.name}
                            </p>
                            {item.landingPage?.title && (
                              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                {item.landingPage.title}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="max-w-xs truncate text-sm text-slate-600 dark:text-slate-300">
                          {item.description || (
                            <span className="text-slate-400 dark:text-slate-500">
                              —
                            </span>
                          )}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {item.parent ? (
                          <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                            {item.parent.name}
                          </span>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <LevelBadge level={item.level} />
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                        {fmtDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              setEditModal({ isOpen: true, category: item })
                            }
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                            title="Edit category"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteModal({
                                isOpen: true,
                                categoryId: item._id,
                                categoryName: item.name,
                              })
                            }
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                            title="Delete category"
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

          {/* Pagination */}
          {filteredData.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {startIndex + 1}–{endIndex}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {filteredData.length}
                </span>{" "}
                categories
              </p>
              <div className="flex items-center gap-1">
                <PageBtn
                  onClick={() => handlePageChange(1)}
                  disabled={safePage === 1}
                  icon={<ChevronDoubleLeftIcon className="h-3.5 w-3.5" />}
                />
                <PageBtn
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage === 1}
                  icon={<ChevronLeftIcon className="h-3.5 w-3.5" />}
                />
                <span className="px-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {safePage} / {totalPages}
                </span>
                <PageBtn
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage === totalPages}
                  icon={<ChevronRightIcon className="h-3.5 w-3.5" />}
                />
                <PageBtn
                  onClick={() => handlePageChange(totalPages)}
                  disabled={safePage === totalPages}
                  icon={<ChevronDoubleRightIcon className="h-3.5 w-3.5" />}
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modals */}
      <EditCategoryModal
        isOpen={editModal.isOpen}
        category={editModal.category}
        onClose={() => setEditModal({ isOpen: false, category: null })}
        onSave={handleSaveEdit}
        categories={categories}
      />
      <AddCategoryModal
        isOpen={addModal.isOpen}
        onClose={() => setAddModal({ isOpen: false })}
        onSave={handleSaveAdd}
        categories={categories}
      />
      <DeleteCategoryModal
        isOpen={deleteModal.isOpen}
        categoryName={deleteModal.categoryName}
        onClose={() =>
          setDeleteModal({ isOpen: false, categoryId: null, categoryName: "" })
        }
        onConfirm={confirmDelete}
      />

      <style>{`
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Small internal components                                         */
/* ---------------------------------------------------------------- */

const StatCard: React.FC<{
  label: string;
  value: number;
  accent: string;
  icon: React.ReactNode;
  iconBackground: string;
}> = ({ label, value, accent, icon, iconBackground }) => (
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
      <div className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ${iconBackground}`}>
        {icon}
      </div>
    </div>
  </div>
);

const PageBtn: React.FC<{
  onClick: () => void;
  disabled: boolean;
  icon: React.ReactNode;
}> = ({ onClick, disabled, icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
  >
    {icon}
  </button>
);

export default AllCategories;