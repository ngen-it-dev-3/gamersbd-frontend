"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  ArrowPathIcon,
  XMarkIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  StarIcon,
  EyeIcon as ViewsIcon,
} from "@heroicons/react/24/outline";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";
import { ThumbsUpIcon } from "lucide-react";

/* ---------------------------------------------------------------- */
/* Types & Constants                                                 */
/* ---------------------------------------------------------------- */

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  popular: boolean;
  order: number;
  views: number;
  helpful: { yes: number; no: number };
  isActive: boolean;
  createdAt: string;
}

const CATEGORIES = [
  { id: "orders", name: "Orders & Shipping", color: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30" },
  { id: "payment", name: "Payment & Billing", color: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30" },
  { id: "returns", name: "Returns & Refunds", color: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30" },
  { id: "account", name: "Account Management", color: "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30" },
  { id: "games", name: "Games & Digital", color: "bg-pink-50 text-pink-700 ring-pink-600/20 dark:bg-pink-500/10 dark:text-pink-300 dark:ring-pink-400/30" },
  { id: "technical", name: "Technical Support", color: "bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-400/30" },
];

/* ---------------------------------------------------------------- */
/* Main Component                                                    */
/* ---------------------------------------------------------------- */

export default function Faq() {
  const { token } = useAuth();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [selectedFaq, setSelectedFaq] = useState<FAQ | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const [toast, setToast] = useState<{ show: boolean; message: string; type: "success" | "error" }>({ show: false, message: "", type: "success" });
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3200);
  }, []);

  /* ------------------ Fetch ------------------ */
  const fetchFAQs = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_ROOT_URL}/faqs`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch FAQs");
      setFaqs(data.data);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to load FAQs", "error");
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => { if (token) void fetchFAQs(); }, [token, fetchFAQs]);

  /* ------------------ Debounce ------------------ */
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  /* ------------------ Filter ------------------ */
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesSearch = faq.question.toLowerCase().includes(debouncedSearch.toLowerCase()) || faq.answer.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [faqs, debouncedSearch, selectedCategory]);

  /* ------------------ Stats ------------------ */
  const stats = useMemo(() => {
    const total = faqs.length;
    const popular = faqs.filter(f => f.popular).length;
    const views = faqs.reduce((sum, f) => sum + (f.views || 0), 0);
    const yes = faqs.reduce((sum, f) => sum + (f.helpful?.yes || 0), 0);
    const no = faqs.reduce((sum, f) => sum + (f.helpful?.no || 0), 0);
    const helpfulRate = yes + no > 0 ? Math.round((yes / (yes + no)) * 100) : 0;
    return { total, popular, views, helpfulRate, categories: new Set(faqs.map(f => f.category)).size };
  }, [faqs]);

  /* ------------------ CRUD ------------------ */
  const handleCreateFAQ = async (faqData: any) => {
    try {
      const res = await fetch(`${API_ROOT_URL}/faqs`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(faqData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create FAQ");
      await fetchFAQs();
      setIsCreateModalOpen(false);
      showToast("FAQ created successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to create FAQ", "error");
      throw error;
    }
  };

  const handleUpdateFAQ = async (faqData: any) => {
    if (!selectedFaq) return;
    try {
      const res = await fetch(`${API_ROOT_URL}/faqs/${selectedFaq._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(faqData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update FAQ");
      await fetchFAQs();
      setIsEditModalOpen(false);
      setSelectedFaq(null);
      showToast("FAQ updated successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to update FAQ", "error");
      throw error;
    }
  };

  const handleDeleteFAQ = async () => {
    if (!selectedFaq) return;
    try {
      const res = await fetch(`${API_ROOT_URL}/faqs/${selectedFaq._id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete FAQ");
      await fetchFAQs();
      setIsDeleteModalOpen(false);
      setSelectedFaq(null);
      showToast("FAQ deleted successfully", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to delete FAQ", "error");
    }
  };

  const togglePopular = async (faq: FAQ) => {
    try {
      const res = await fetch(`${API_ROOT_URL}/faqs/${faq._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ popular: !faq.popular }),
      });
      if (!res.ok) throw new Error("Failed to update FAQ");
      await fetchFAQs();
      showToast(`FAQ ${!faq.popular ? "marked as popular" : "removed from popular"}`, "success");
    } catch (error: any) {
      showToast(error.message || "Failed to update FAQ", "error");
    }
  };

  const exportToCSV = () => {
    const headers = ["Question", "Category", "Popular", "Views", "Helpful Yes", "Helpful No", "Created Date"];
    const csvData = filteredFaqs.map((faq) => [faq.question, faq.category, faq.popular ? "Yes" : "No", faq.views, faq.helpful.yes, faq.helpful.no, new Date(faq.createdAt).toLocaleDateString()]);
    const csvContent = [headers.join(","), ...csvData.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `faqs_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV exported successfully", "success");
  };

  /* ------------------ Render ------------------ */
  if (loading && faqs.length === 0) {
    return (
      <>
        <PageMeta title="FAQs | GamersBD Admin" description="Manage FAQs" />
        <PageBreadcrumb pageTitle="FAQ Management" />
        <div className="min-h-screen bg-slate-50 p-6 lg:p-8 dark:bg-slate-950">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />)}
            </div>
            <div className="h-96 animate-pulse rounded-2xl bg-white shadow-sm dark:bg-slate-900" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageMeta title="FAQs | GamersBD Admin" description="Manage FAQs" />

      {/* Toast */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${toast.type === "success" ? "bg-emerald-600" : "bg-rose-600"}`} style={{ animation: "toastIn .25s ease-out" }}>
          {toast.type === "success" ? <CheckCircleIcon className="h-4 w-4" /> : <XCircleIcon className="h-4 w-4" />}
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast({ show: false, message: "", type: "success" })} className="rounded p-0.5 hover:bg-white/10"><XMarkIcon className="h-4 w-4" /></button>
        </div>
      )}

      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <div className="mx-auto container p-4 sm:p-6 lg:p-8">

          {/* Header */}
          <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <ChatBubbleLeftRightIcon className="h-3.5 w-3.5" />
                Support
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                FAQ Management
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage frequently asked questions to help your customers.
              </p>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-700 hover:to-red-700"
            >
              <PlusIcon className="h-4 w-4" /> Create FAQ
            </button>
          </header>

          {/* Stat Cards */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Total FAQs" value={stats.total} accent="bg-orange-500 text-orange-600" icon={<ChatBubbleLeftRightIcon className="h-5 w-5 text-orange-600" />} />
            <StatCard label="Popular" value={stats.popular} accent="bg-amber-500 text-amber-600" icon={<StarIcon className="h-5 w-5 text-amber-600" />} />
            <StatCard label="Total Views" value={stats.views} accent="bg-blue-500 text-blue-600" icon={<ViewsIcon className="h-5 w-5 text-blue-600" />} />
            <StatCard label="Helpful Rate" value={`${stats.helpfulRate}%`} accent="bg-emerald-500 text-emerald-600" icon={<ThumbsUpIcon className="h-5 w-5 text-emerald-600" />} />
            <StatCard label="Categories" value={stats.categories} accent="bg-violet-500 text-violet-600" icon={<ChatBubbleLeftRightIcon className="h-5 w-5 text-violet-600" />} />
          </section>

          {/* Filters */}
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search FAQs by question or answer…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:!border-slate-700 dark:!bg-slate-800 dark:!text-white dark:placeholder:text-slate-400 dark:focus:!bg-slate-800"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"><XMarkIcon className="h-4 w-4" /></button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => void fetchFAQs()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
                  <ArrowPathIcon className="h-4 w-4" /> Refresh
                </button>
                <button onClick={exportToCSV} className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <DocumentArrowDownIcon className="h-4 w-4" /> Export CSV
                </button>
              </div>
            </div>

            {/* Category Chips */}
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${selectedCategory === "all" ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"}`}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${selectedCategory === cat.id ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </section>

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-slate-50/80 backdrop-blur dark:bg-slate-900/80">
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="px-6 py-3.5">Question</th>
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Views</th>
                    <th className="px-6 py-3.5">Helpful</th>
                    <th className="px-6 py-3.5">Created</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredFaqs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                          <ChatBubbleLeftRightIcon className="h-7 w-7 text-slate-400" />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {search || selectedCategory !== "all" ? "No FAQs match your filters" : "No FAQs yet"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {search || selectedCategory !== "all" ? "Try adjusting your search or category." : "Create your first FAQ to help customers."}
                        </p>
                        {(search || selectedCategory !== "all") && (
                          <button onClick={() => { setSearch(""); setSelectedCategory("all"); }} className="mt-4 text-sm font-medium text-orange-600 hover:underline">Clear all filters</button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredFaqs.map((faq) => {
                      const cat = CATEGORIES.find(c => c.id === faq.category) || CATEGORIES[0];
                      return (
                        <tr key={faq._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                          <td className="px-6 py-4">
                            <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">{faq.question}</p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{faq.answer}</p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cat.color}`}>{cat.name}</span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4">
                            <button onClick={() => togglePopular(faq)} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset transition ${faq.popular ? "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300" : "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300"}`}>
                              <StarIcon className={`h-3 w-3 ${faq.popular ? "fill-current" : ""}`} />
                              {faq.popular ? "Popular" : "Normal"}
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{faq.views || 0}</td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-600 dark:text-emerald-400">👍 {faq.helpful?.yes || 0}</span>
                              <span className="text-slate-300 dark:text-slate-600">|</span>
                              <span className="text-rose-600 dark:text-rose-400">👎 {faq.helpful?.no || 0}</span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                            {new Date(faq.createdAt).toLocaleDateString()}
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button onClick={() => { setSelectedFaq(faq); setIsViewModalOpen(true); }} className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10" title="View"><EyeIcon className="h-4 w-4" /></button>
                              <button onClick={() => { setSelectedFaq(faq); setIsEditModalOpen(true); }} className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10" title="Edit"><PencilSquareIcon className="h-4 w-4" /></button>
                              <button onClick={() => { setSelectedFaq(faq); setIsDeleteModalOpen(true); }} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" title="Delete"><TrashIcon className="h-4 w-4" /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      <CreateFAQModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} onSave={handleCreateFAQ} />
      <EditFAQModal isOpen={isEditModalOpen} faq={selectedFaq} onClose={() => { setIsEditModalOpen(false); setSelectedFaq(null); }} onSave={handleUpdateFAQ} />
      <ViewFAQModal isOpen={isViewModalOpen} faq={selectedFaq} onClose={() => { setIsViewModalOpen(false); setSelectedFaq(null); }} />
      <DeleteFAQModal isOpen={isDeleteModalOpen} faq={selectedFaq} onClose={() => { setIsDeleteModalOpen(false); setSelectedFaq(null); }} onConfirm={handleDeleteFAQ} />

      <style>{`@keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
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

const ACCENT_MAP: Record<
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
  const matched = (Object.keys(ACCENT_MAP) as StatAccent[]).find((key) =>
    normalized.includes(key)
  );
  return matched ?? "emerald";
};

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  accent: string;
  icon: React.ReactNode;
}) {
  const styles = ACCENT_MAP[resolveAccent(accent)];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:border-slate-700 dark:hover:shadow-black/30">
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
        </div>
        <div
          className={`flex h-11 w-11 flex-none items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-105 ${styles.badge} ${styles.ring}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Modals                                                            */
/* ---------------------------------------------------------------- */

function ModalShell({ isOpen, onClose, title, subtitle, children }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"><XMarkIcon className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CreateFAQModal({ isOpen, onClose, onSave }: any) {
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    category: "orders",
    popular: false,
    order: 0,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      setFormData({
        question: "",
        answer: "",
        category: "orders",
        popular: false,
        order: 0,
      });
    } finally {
      setSaving(false);
    }
  };

  // Shared input styles — perfect in both light and dark mode, including focus.
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 caret-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 " +
    "dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:caret-white dark:placeholder:text-slate-500 " +
    "dark:focus:border-orange-500 dark:focus:bg-slate-900 dark:focus:ring-orange-500/20";

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Create New FAQ"
      subtitle="Add a new question and answer."
    >
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Question *
            </label>
            <textarea
              rows={2}
              value={formData.question}
              onChange={(e) =>
                setFormData({ ...formData, question: e.target.value })
              }
              className={inputClass}
              placeholder="Enter the question…"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Answer *
            </label>
            <textarea
              rows={5}
              value={formData.answer}
              onChange={(e) =>
                setFormData({ ...formData, answer: e.target.value })
              }
              className={inputClass}
              placeholder="Enter the answer…"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className={`${inputClass} appearance-none`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Order
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    order: parseInt(e.target.value) || 0,
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              checked={formData.popular}
              onChange={(e) =>
                setFormData({ ...formData, popular: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500 dark:border-slate-600 dark:bg-slate-800"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Mark as Popular
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !formData.question || !formData.answer}
            className="rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60"
          >
            {saving ? "Creating..." : "Create FAQ"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function EditFAQModal({ isOpen, faq, onClose, onSave }: any) {
  const [formData, setFormData] = useState({ question: "", answer: "", category: "orders", popular: false, order: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (faq) setFormData({ question: faq.question || "", answer: faq.answer || "", category: faq.category || "orders", popular: faq.popular || false, order: faq.order || 0 });
  }, [faq]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try { await onSave(formData); } finally { setSaving(false); }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Edit FAQ" subtitle="Update this question and answer.">
      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="max-h-[60vh] overflow-y-auto p-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Question *</label>
            <textarea rows={2} value={formData.question} onChange={e => setFormData({ ...formData, question: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" required />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Answer *</label>
            <textarea rows={5} value={formData.answer} onChange={e => setFormData({ ...formData, answer: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Category</label>
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                {CATEGORIES.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Order</label>
              <input type="number" value={formData.order} onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
            </div>
          </div>
          <label className="flex items-center gap-2 pt-2">
            <input type="checkbox" checked={formData.popular} onChange={e => setFormData({ ...formData, popular: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500" />
            <span className="text-sm text-slate-700 dark:text-slate-300">Mark as Popular</span>
          </label>
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">Cancel</button>
          <button type="submit" disabled={saving || !formData.question || !formData.answer} className="rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:from-orange-700 hover:to-red-700 disabled:opacity-60">{saving ? "Updating..." : "Save Changes"}</button>
        </div>
      </form>
    </ModalShell>
  );
}

function ViewFAQModal({ isOpen, faq, onClose }: any) {
  if (!faq) return null;
  const cat = CATEGORIES.find(c => c.id === faq.category) || CATEGORIES[0];
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="FAQ Details">
      <div className="max-h-[60vh] overflow-y-auto p-6 space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Question</label>
          <p className="text-base font-medium text-slate-900 dark:text-white">{faq.question}</p>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Answer</label>
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{faq.answer}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs font-medium text-slate-500">Category</label><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${cat.color}`}>{cat.name}</span></div>
          <div><label className="block text-xs font-medium text-slate-500">Status</label><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${faq.popular ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{faq.popular ? "Popular" : "Normal"}</span></div>
          <div><label className="block text-xs font-medium text-slate-500">Views</label><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{faq.views || 0}</p></div>
          <div><label className="block text-xs font-medium text-slate-500">Order</label><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{faq.order || 0}</p></div>
          <div><label className="block text-xs font-medium text-slate-500">Helpful Votes</label><div className="mt-1 flex gap-3 text-sm"><span className="text-emerald-600">👍 {faq.helpful?.yes || 0}</span><span className="text-rose-600">👎 {faq.helpful?.no || 0}</span></div></div>
          <div><label className="block text-xs font-medium text-slate-500">Created</label><p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{new Date(faq.createdAt).toLocaleDateString()}</p></div>
        </div>
      </div>
      <div className="flex items-center justify-end border-t border-slate-100 px-6 py-4 dark:border-slate-800">
        <button onClick={onClose} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">Close</button>
      </div>
    </ModalShell>
  );
}

function DeleteFAQModal({ isOpen, faq, onClose, onConfirm }: any) {
  const [deleting, setDeleting] = useState(false);
  if (!faq) return null;
  const handleConfirm = async () => {
    setDeleting(true);
    try { await onConfirm(); } finally { setDeleting(false); }
  };
  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Delete FAQ">
      <div className="p-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/10">
          <TrashIcon className="h-7 w-7 text-rose-600 dark:text-rose-400" />
        </div>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Are you sure you want to delete this FAQ? This action cannot be undone.
        </p>
        <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
          <strong>Q:</strong> {faq.question.substring(0, 100)}...
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
        <button onClick={onClose} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Cancel</button>
        <button onClick={handleConfirm} disabled={deleting} className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-rose-700 disabled:opacity-60">{deleting ? "Deleting..." : "Delete"}</button>
      </div>
    </ModalShell>
  );
}