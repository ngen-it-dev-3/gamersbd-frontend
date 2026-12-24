"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { API_ROOT_URL } from "@/services/apiBase";
import { uploadImage } from "@/services/imageUpload.service";
import PageMeta from "../../components/common/PageMeta";
import { useAuth } from "../../context/AuthContext";

interface PromotionProduct {
  _id: string;
  name: string;
  sku?: string;
  price: number;
  discountPrice?: number;
  mainImage?: string;
  stock?: number;
  category?: string | { name?: string };
}

interface Promotion {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerImage: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  products: (PromotionProduct | string)[];
  isActive: boolean;
}

interface PromotionForm {
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerImage: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  products: string[];
}

const emptyForm = (): PromotionForm => ({
  title: "",
  slug: "",
  summary: "",
  description: "",
  bannerImage: "",
  discountType: "percentage",
  discountValue: "",
  products: [],
});

const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

const extractProducts = (payload: unknown): PromotionProduct[] => {
  if (!payload || typeof payload !== "object") return [];
  const data = (payload as { data?: unknown }).data;
  return Array.isArray(data) ? (data as PromotionProduct[]) : [];
};

export default function Promotions() {
  const { token } = useAuth();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [products, setProducts] = useState<PromotionProduct[]>([]);
  const [form, setForm] = useState<PromotionForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [slugWasEdited, setSlugWasEdited] = useState(false);
  const [promotionToDelete, setPromotionToDelete] = useState<Promotion | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [promotionResponse, productResponse] = await Promise.all([
        fetch(`${API_ROOT_URL}/promotions/admin`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_ROOT_URL}/products?limit=0`, {
          headers,
          cache: "no-store",
        }),
      ]);
      const [promotionPayload, productPayload] = await Promise.all([
        promotionResponse.json(),
        productResponse.json(),
      ]);
      if (!promotionResponse.ok || !promotionPayload.success) {
        throw new Error(promotionPayload.message || "Could not load promotions");
      }
      if (!productResponse.ok || !productPayload.success) {
        throw new Error(productPayload.message || "Could not load products");
      }
      setPromotions(promotionPayload.promotions || []);
      setProducts(extractProducts(productPayload));
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not load promotions",
        error: true,
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) void loadData();
  }, [loadData, token]);

  useEffect(() => {
    if (!promotionToDelete) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        setPromotionToDelete(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [promotionToDelete, isDeleting]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      `${product.name} ${product.sku || ""}`.toLowerCase().includes(query),
    );
  }, [productSearch, products]);

  const updateForm = <K extends keyof PromotionForm>(
    key: K,
    value: PromotionForm[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
    setSlugWasEdited(false);
    setProductSearch("");
  };

  const startEditing = (promotion: Promotion) => {
    setEditingId(promotion._id);
    setForm({
      title: promotion.title,
      slug: promotion.slug,
      summary: promotion.summary || "",
      description: promotion.description || "",
      bannerImage: promotion.bannerImage || "",
      discountType: promotion.discountType,
      discountValue: String(promotion.discountValue),
      products: promotion.products
        .map((product) => (typeof product === "string" ? product : product._id))
        .filter(Boolean),
    });
    setSlugWasEdited(true);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSelectedProduct = (productId: string) => {
    setForm((current) => ({
      ...current,
      products: current.products.includes(productId)
        ? current.products.filter((id) => id !== productId)
        : [...current.products, productId],
    }));
  };

  const savePromotion = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setIsSaving(true);
    setNotice(null);
    try {
      const response = await fetch(
        editingId
          ? `${API_ROOT_URL}/promotions/${editingId}`
          : `${API_ROOT_URL}/promotions`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            slug: slugify(form.slug || form.title),
            discountValue: Number(form.discountValue),
          }),
        },
      );
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Could not save promotion");
      }
      setNotice({
        text: editingId
          ? "Promotion updated. Activate it when you are ready to publish."
          : "Promotion saved as a draft. Activate it to publish and apply its prices.",
        error: false,
      });
      resetForm();
      await loadData();
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not save promotion",
        error: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const setPromotionActive = async (promotion: Promotion) => {
    if (!token) return;
    setNotice(null);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/promotions/${promotion._id}/active`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ isActive: !promotion.isActive }),
        },
      );
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Could not change promotion status");
      }
      setNotice({
        text: promotion.isActive
          ? "Promotion deactivated. Previous product prices have been restored."
          : "Promotion is live. Its discount is now applied to the selected products.",
        error: false,
      });
      await loadData();
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not change promotion status",
        error: true,
      });
    }
  };

  const requestDeletePromotion = (promotion: Promotion) => {
    if (!token || promotion.isActive || isDeleting) return;
    setNotice(null);
    setPromotionToDelete(promotion);
  };

  const confirmDeletePromotion = async () => {
    if (!token || !promotionToDelete || promotionToDelete.isActive || isDeleting) return;

    const target = promotionToDelete;
    setIsDeleting(true);
    setNotice(null);

    try {
      const response = await fetch(`${API_ROOT_URL}/promotions/${target._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Could not delete promotion");
      }
      if (editingId === target._id) resetForm();
      setPromotionToDelete(null);
      setNotice({ text: "Promotion deleted.", error: false });
      await loadData();
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not delete promotion",
        error: true,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBannerUpload = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setNotice(null);
    try {
      updateForm("bannerImage", await uploadImage(file, token || undefined));
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "Could not upload banner",
        error: true,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Promotions | GamersBD Admin"
        description="Create and manage product promotion campaigns"
      />
      <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                Marketing
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight">
                Offers &amp; promotions
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Build a campaign, choose products, set a real discount, and publish it to the storefront.
                Deactivating a campaign restores each product&apos;s previous pricing.
              </p>
            </div>
          </header>

          {notice && (
            <div
              role={notice.error ? "alert" : "status"}
              className={`mb-5 rounded-xl border px-4 py-3 text-sm ${notice.error
                ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                }`}
            >
              {notice.text}
            </div>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
            <form
              onSubmit={savePromotion}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">
                    {editingId ? "Edit campaign draft" : "Create campaign"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Saved campaigns start as drafts. Activate to apply prices and publish.
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    aria-label="Cancel editing"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Campaign name *</span>
                  <input
                    required
                    maxLength={100}
                    value={form.title}
                    onChange={(event) => {
                      const title = event.target.value;
                      setForm((current) => ({
                        ...current,
                        title,
                        slug: slugWasEdited ? current.slug : slugify(title),
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950"
                    placeholder="Winter Gaming Deals"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Page URL *</span>
                  <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-950">
                    <span className="shrink-0 text-xs text-slate-500">/promotions/</span>
                    <input
                      required
                      maxLength={120}
                      value={form.slug}
                      onChange={(event) => {
                        setSlugWasEdited(true);
                        updateForm("slug", slugify(event.target.value));
                      }}
                      className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm outline-none"
                      placeholder="winter-gaming-deals"
                    />
                  </div>
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Short description</span>
                  <input
                    maxLength={220}
                    value={form.summary}
                    onChange={(event) => updateForm("summary", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950"
                    placeholder="Limited-time savings on selected gear"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Campaign details</span>
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950"
                    placeholder="Tell customers what this offer includes."
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Discount type *</span>
                  <select
                    value={form.discountType}
                    onChange={(event) =>
                      updateForm("discountType", event.target.value as PromotionForm["discountType"])
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="percentage">Percent off</option>
                    <option value="fixed">৳ amount off</option>
                  </select>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">
                    {form.discountType === "percentage" ? "Percent off *" : "৳ off per item *"}
                  </span>
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={form.discountType === "percentage" ? "99.99" : undefined}
                    step="0.01"
                    value={form.discountValue}
                    onChange={(event) => updateForm("discountValue", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold">Campaign banner</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold hover:border-orange-500 dark:border-slate-700">
                      {isUploading ? "Uploading…" : "Upload image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        disabled={isUploading}
                        className="sr-only"
                        onChange={(event) => {
                          void handleBannerUpload(event.target.files?.[0]);
                          event.currentTarget.value = "";
                        }}
                      />
                    </label>
                    {form.bannerImage && (
                      <button
                        type="button"
                        onClick={() => updateForm("bannerImage", "")}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove image
                      </button>
                    )}
                  </div>
                  {form.bannerImage && (
                    <div className="relative mt-3 h-32 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                      <Image
                        src={form.bannerImage}
                        alt="Promotion banner preview"
                        fill
                        unoptimized
                        sizes="600px"
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="promotion-product-search" className="text-sm font-semibold">
                      Select products * <span className="text-orange-600">({form.products.length} selected)</span>
                    </label>
                    <input
                      id="promotion-product-search"
                      value={productSearch}
                      onChange={(event) => setProductSearch(event.target.value)}
                      placeholder="Search product or SKU"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 sm:w-56 dark:border-slate-700 dark:bg-slate-950"
                    />
                  </div>
                  <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    {filteredProducts.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500">No products match this search.</p>
                    ) : (
                      filteredProducts.map((product) => (
                        <label
                          key={product._id}
                          className="flex cursor-pointer items-center gap-3 border-b border-slate-100 p-3 last:border-0 hover:bg-orange-50/60 dark:border-slate-800 dark:hover:bg-orange-950/20"
                        >
                          <input
                            type="checkbox"
                            checked={form.products.includes(product._id)}
                            onChange={() => toggleSelectedProduct(product._id)}
                            className="h-4 w-4 accent-orange-600"
                          />
                          {product.mainImage ? (
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                              <Image
                                src={product.mainImage}
                                alt=""
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover"
                              />
                            </span>
                          ) : (
                            <span className="h-11 w-11 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{product.name}</span>
                            <span className="block text-xs text-slate-500">
                              ৳{Number(product.price).toLocaleString("en-BD")} · stock {product.stock ?? 0}
                              {product.sku ? ` · ${product.sku}` : ""}
                            </span>
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    A product can only be part of one active campaign. Products already on sale return to their previous price when this campaign ends.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isSaving || form.products.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? <ArrowPathIcon className="h-4 w-4 animate-spin" /> : editingId ? <CheckCircleIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
                  {isSaving ? "Saving…" : editingId ? "Save draft" : "Create draft"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Campaign library</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Active campaigns appear in the storefront offers menu.
                  </p>
                </div>
                <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700 dark:bg-orange-500/10 dark:text-orange-300">
                  {promotions.filter((promotion) => promotion.isActive).length} live
                </span>
              </div>

              {isLoading ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-950">
                  Loading campaigns…
                </p>
              ) : promotions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                  <p className="font-semibold">No campaigns yet</p>
                  <p className="mt-1 text-sm text-slate-500">Create a draft to start your first promotion.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {promotions.map((promotion) => {
                    const productCount = promotion.products.length;
                    return (
                      <article
                        key={promotion._id}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold">{promotion.title}</h3>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${promotion.isActive
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                }`}>
                                {promotion.isActive ? "Live" : "Draft"}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-xs text-slate-500">
                              /promotions/{promotion.slug}
                            </p>
                            <p className="mt-2 text-sm text-orange-700 dark:text-orange-300">
                              {promotion.discountType === "percentage"
                                ? `${promotion.discountValue}% off`
                                : `৳${promotion.discountValue.toLocaleString("en-BD")} off`}
                              {" · "}{productCount} products
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void setPromotionActive(promotion)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${promotion.isActive
                                ? "border border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-950/30"
                                : "bg-emerald-600 text-white hover:bg-emerald-700"
                                }`}
                            >
                              {promotion.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              disabled={promotion.isActive}
                              onClick={() => startEditing(promotion)}
                              title={promotion.isActive ? "Deactivate before editing" : "Edit draft"}
                              className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={promotion.isActive || isDeleting}
                              onClick={() => requestDeletePromotion(promotion)}
                              title={promotion.isActive ? "Deactivate before deleting" : "Delete draft"}
                              className="cursor-pointer rounded-lg border border-slate-300 p-1.5 text-red-600 hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        {promotion.summary && (
                          <p className="mt-3 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                            {promotion.summary}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>

        {promotionToDelete && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-promotion-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            onClick={() => {
              if (!isDeleting) setPromotionToDelete(null);
            }}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400">
                  <ExclamationTriangleIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3
                    id="delete-promotion-title"
                    className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                  >
                    Delete Promotion?
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      &ldquo;{promotionToDelete.title}&rdquo;
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setPromotionToDelete(null)}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void confirmDeletePromotion()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? (
                    <>
                      <ArrowPathIcon className="h-4 w-4 animate-spin" />
                      <span>Deleting…</span>
                    </>
                  ) : (
                    <>
                      <TrashIcon className="h-4 w-4" />
                      <span>Delete</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
