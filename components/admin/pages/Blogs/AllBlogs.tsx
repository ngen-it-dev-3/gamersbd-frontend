"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { PencilIcon, TrashBinIcon, EyeIcon } from "../../icons";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import CreateBlogModal from "./CreateBlogModal";
import EditBlogModal from "./EditBlogModal";
import DeleteBlogModal from "./DeleteBlogModal";
import { Blog, blogService } from "@/services/admin/blog.service";
import {
  DocumentPlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  StarIcon,
  EyeIcon as EyeOutlineIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  ExclamationTriangleIcon,
  NewspaperIcon,
} from "@heroicons/react/24/outline";

/* ────────────── Types ────────────── */

type ToastState = {
  show: boolean;
  message: string;
  type: "success" | "error";
};

type BlogPayload = Partial<Omit<Blog, "_id" | "createdAt" | "updatedAt">>;

/* ────────────── Reusable UI ────────────── */

function StatCard({
  label,
  value,
  icon,
  accent,
  tag,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent: "orange" | "emerald" | "amber" | "cyan" | "rose";
  tag: string;
}) {
  const accents = {
    orange:
      "from-orange-500/15 to-amber-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400",
    emerald:
      "from-emerald-500/15 to-teal-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400",
    amber:
      "from-amber-500/15 to-yellow-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400",
    cyan:
      "from-cyan-500/15 to-sky-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400",
    rose:
      "from-rose-500/15 to-pink-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400",
  };

  const iconBadges = {
    orange: "from-orange-500 to-amber-500 text-white shadow-orange-500/25",
    emerald: "from-emerald-500 to-teal-500 text-white shadow-emerald-500/25",
    amber: "from-amber-500 to-orange-500 text-white shadow-amber-500/25",
    cyan: "from-cyan-500 to-blue-500 text-white shadow-cyan-500/25",
    rose: "from-rose-500 to-pink-500 text-white shadow-rose-500/25",
  };

  return (
    <div
      className={`group rounded-2xl border bg-gradient-to-br p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md ${accents[accent]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {label}
            </p>
            <span className="rounded bg-white/80 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
              {tag}
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-md ${iconBadges[accent]}`}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ring-1 ring-inset ${published
          ? "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300"
          : "bg-slate-500/15 text-slate-700 ring-slate-500/25 dark:text-slate-300"
        }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${published ? "bg-emerald-500" : "bg-slate-400"
          }`}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}

/* ────────────── Main ────────────── */

const AllBlogs: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);
  const [refetchKey, setRefetchKey] = useState(0);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: "",
    type: "success",
  });

  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const showToast = useCallback((message: string, type: "success" | "error") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ show: true, message, type });
    toastTimerRef.current = setTimeout(() => {
      setToast({ show: false, message: "", type: "success" });
    }, 3000);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  const fetchBlogs = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await blogService.getAllBlogs();
        setBlogs(data || []);
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : "Failed to load blogs",
          "error"
        );
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchBlogs(refetchKey > 0);
  }, [fetchBlogs, refetchKey]);

  const filteredBlogs = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return blogs;
    return blogs.filter(
      (blog) =>
        blog.title?.toLowerCase().includes(q) ||
        blog.excerpt?.toLowerCase().includes(q) ||
        blog.category?.toLowerCase().includes(q) ||
        blog.tags?.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [blogs, search]);

  const stats = useMemo(() => {
    let published = 0;
    let featured = 0;
    let views = 0;
    let likes = 0;
    for (const b of blogs) {
      if (b.isPublished) published++;
      if (b.featured) featured++;
      views += b.views || 0;
      likes += b.likes || 0;
    }
    return { total: blogs.length, published, featured, views, likes };
  }, [blogs]);

  const handleCreateBlog = async (blogData: BlogPayload) => {
    try {
      await blogService.createBlog(blogData);
      setRefetchKey((k) => k + 1);
      setIsCreateModalOpen(false);
      showToast("Blog created successfully!", "success");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to create blog";
      showToast(msg, "error");
      throw error;
    }
  };

  const handleEditBlog = async (blogData: BlogPayload) => {
    if (!selectedBlog) return;
    try {
      await blogService.updateBlog(selectedBlog._id, blogData);
      setRefetchKey((k) => k + 1);
      setIsEditModalOpen(false);
      setSelectedBlog(null);
      showToast("Blog updated successfully!", "success");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to update blog";
      showToast(msg, "error");
      throw error;
    }
  };

  const handleDeleteBlog = async () => {
    if (!selectedBlog) return;
    try {
      await blogService.deleteBlog(selectedBlog._id);
      setRefetchKey((k) => k + 1);
      setIsDeleteModalOpen(false);
      setSelectedBlog(null);
      showToast("Blog deleted successfully!", "success");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to delete blog";
      showToast(msg, "error");
      throw error;
    }
  };

  const openEditModal = (blog: Blog) => {
    setSelectedBlog(blog);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (blog: Blog) => {
    setSelectedBlog(blog);
    setIsDeleteModalOpen(true);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  /* ── Loading skeleton ── */
  if (loading && blogs.length === 0) {
    return (
      <>
        <PageMeta title="Blogs | Admin" description="Manage blogs" />
        <PageBreadcrumb pageTitle="Blog Management" />
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-[96px] animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
          <div className="h-[72px] animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-[340px] animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title="Blogs | Admin" description="Manage blogs" />
      <PageBreadcrumb pageTitle="Blog Management" />

      {/* Toast */}
      {toast.show && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-[100]"
        >
          <div
            className={`flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-md ${toast.type === "success"
                ? "border-emerald-500/30 bg-emerald-50/95 text-emerald-900 dark:bg-emerald-950/90 dark:text-emerald-200"
                : "border-rose-500/30 bg-rose-50/95 text-rose-900 dark:bg-rose-950/90 dark:text-rose-200"
              }`}
          >
            {toast.type === "success" ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-500" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-rose-500" />
            )}
            <p className="flex-1 text-xs font-bold sm:text-sm">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() =>
                setToast({ show: false, message: "", type: "success" })
              }
              aria-label="Dismiss"
              className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Header Banner + Stats */}
        <div className="overflow-hidden rounded-2xl border border-orange-500/15 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-orange-500/15 bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-cyan-500/10 p-6 sm:flex-row sm:items-center sm:justify-between dark:from-orange-500/15 dark:via-fuchsia-500/10 dark:to-cyan-500/15 md:px-8">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-lg shadow-orange-500/25">
                <NewspaperIcon className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Blog &amp; News Hub
                  </h1>
                  <span className="hidden rounded-md bg-gradient-to-r from-orange-500 to-cyan-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline-block">
                    Editorial CMS
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                  Publish guides, gaming &amp; sports stories, and track reader engagement.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-orange-500/25 bg-white px-3.5 py-1.5 text-xs font-extrabold text-orange-600 shadow-2xs dark:bg-slate-900 dark:text-orange-400 sm:self-auto">
              <DocumentTextIcon className="h-4 w-4" />
              {filteredBlogs.length} Posts Shown
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 p-6 sm:grid-cols-3 lg:grid-cols-5 md:px-8">
            <StatCard
              label="Total Blogs"
              value={stats.total}
              icon={<DocumentTextIcon className="h-5 w-5" />}
              accent="orange"
              tag="ALL"
            />
            <StatCard
              label="Published"
              value={stats.published}
              icon={<CheckCircleIcon className="h-5 w-5" />}
              accent="emerald"
              tag="LIVE"
            />
            <StatCard
              label="Featured"
              value={stats.featured}
              icon={<StarIcon className="h-5 w-5" />}
              accent="amber"
              tag="TOP"
            />
            <StatCard
              label="Total Views"
              value={stats.views.toLocaleString()}
              icon={<EyeOutlineIcon className="h-5 w-5" />}
              accent="cyan"
              tag="READS"
            />
            <StatCard
              label="Total Likes"
              value={stats.likes.toLocaleString()}
              icon={<HeartIcon className="h-5 w-5" />}
              accent="rose"
              tag="LOVE"
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-orange-500/15 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative w-full sm:max-w-md">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-500" />
            <input
              type="text"
              placeholder="Search by title, category, or tag…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm font-medium text-slate-900 shadow-2xs outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/25 dark:border-slate-700 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRefetchKey((k) => k + 1)}
              disabled={loading}
              aria-label="Refresh"
              title="Refresh blogs"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 shadow-2xs transition hover:border-cyan-500/50 hover:bg-cyan-50/50 hover:text-cyan-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowPathIcon
                className={`h-4 w-4 text-cyan-600 dark:text-cyan-400 ${loading ? "animate-spin" : ""
                  }`}
              />
            </button>

            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 hover:shadow-lg active:scale-[0.99] sm:text-sm"
            >
              <DocumentPlusIcon className="h-4 w-4 stroke-[2.2]" />
              <span className="hidden sm:inline">Create New Blog</span>
              <span className="sm:hidden">New</span>
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-orange-500/15 bg-gradient-to-r from-orange-500/[0.06] via-amber-500/[0.04] to-cyan-500/[0.06] dark:from-orange-500/10 dark:to-cyan-500/10">
                <tr>
                  {[
                    "Blog",
                    "Category",
                    "Status",
                    "Engagement",
                    "Author",
                    "Date",
                    "",
                  ].map((label, i) => (
                    <th
                      key={i}
                      className="whitespace-nowrap px-5 py-3.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >
                      {label || <span className="sr-only">Actions</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {filteredBlogs.length > 0 ? (
                  filteredBlogs.map((blog) => (
                    <tr
                      key={blog._id}
                      className="group transition-colors hover:bg-orange-50/40 dark:hover:bg-slate-800/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {blog.image ? (
                            <img
                              src={blog.image}
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover shadow-2xs dark:border-slate-700"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-sm font-extrabold text-white shadow-sm">
                              {blog.title?.charAt(0) || "?"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-[260px] truncate text-sm font-bold text-slate-900 dark:text-white">
                              {blog.title}
                            </p>
                            <p className="max-w-[260px] truncate text-xs text-slate-500 dark:text-slate-400">
                              {blog.excerpt || "No excerpt"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex rounded-full bg-cyan-500/15 px-2.5 py-1 text-[11px] font-extrabold text-cyan-800 ring-1 ring-inset ring-cyan-500/25 dark:text-cyan-300">
                          {blog.category || "Uncategorized"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge published={!!blog.isPublished} />
                          {blog.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
                              <StarIcon className="h-3 w-3" />
                              Featured
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3 text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1">
                            <EyeOutlineIcon className="h-3.5 w-3.5 text-cyan-500" />
                            {blog.views || 0}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <HeartIcon className="h-3.5 w-3.5 text-rose-500" />
                            {blog.likes || 0}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <ChatBubbleLeftIcon className="h-3.5 w-3.5 text-orange-500" />
                            {blog.commentCount || 0}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          {blog.author?.avatar ? (
                            <img
                              src={blog.author.avatar}
                              alt=""
                              className="h-8 w-8 rounded-full object-cover ring-2 ring-orange-500/20"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/15 to-cyan-500/15 text-xs font-extrabold text-orange-700 dark:text-orange-300">
                              {blog.author?.name?.charAt(0) || "?"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-[140px] truncate text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                              {blog.author?.name || "Unknown"}
                            </p>
                            <p className="text-[11px] font-medium capitalize text-slate-500 dark:text-slate-400">
                              {blog.author?.role || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {formatDate(blog.publishedAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/news/${blog.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="View blog"
                            title="View blog"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openEditModal(blog)}
                            aria-label="Edit blog"
                            title="Edit blog"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-700 transition hover:bg-cyan-500/20 dark:text-cyan-300"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(blog)}
                            aria-label="Delete blog"
                            title="Delete blog"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                          >
                            <TrashBinIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                          <DocumentTextIcon className="h-7 w-7" />
                        </div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {search ? "No blogs found" : "No blogs yet"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {search
                            ? "Try a different keyword or clear the search."
                            : "Get started by creating your first blog post."}
                        </p>
                        {!search && (
                          <Button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-emerald-500 px-4 py-2 text-xs font-extrabold text-white shadow-md"
                          >
                            <DocumentPlusIcon className="h-4 w-4" />
                            Create your first blog
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateBlogModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleCreateBlog}
      />
      <EditBlogModal
        isOpen={isEditModalOpen}
        blog={selectedBlog}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedBlog(null);
        }}
        onSave={handleEditBlog}
      />
      <DeleteBlogModal
        isOpen={isDeleteModalOpen}
        blog={selectedBlog}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedBlog(null);
        }}
        onConfirm={handleDeleteBlog}
      />
    </>
  );
};

export default AllBlogs;