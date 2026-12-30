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
  category?: string | { _id?: string; name?: string };
}

interface PromotionCategory {
  _id: string;
  name: string;
  slug?: string;
  level?: number;
  parent?: string | { _id?: string; name?: string };
}

interface ProductDiscountOverride {
  productId: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
}

interface ProductDiscountOverrideForm {
  productId: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
}

interface Promotion {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerImage: string;
  template: "classic" | "hero" | "countdown" | "minimal";
  zone: "Sports" | "Gym" | "Kids" | "Gaming" | "All";
  offerType: "Promo" | "Coupon" | "Buy & get free" | "Stock clearance" | "Festival" | "Flash deal" | "Bundle";
  discountType: "percentage" | "fixed" | "bogo" | "bundle";
  discountValue: number;
  bigBadge: string;
  couponCode: string;
  startsAt: string;
  endsAt: string | null;
  stockLeft: number | null;
  featured: boolean;
  isCouponOfTheDay: boolean;
  isFlashDeal: boolean;
  categories: (PromotionCategory | string)[];
  products: (PromotionProduct | string)[];
  productDiscounts: ProductDiscountOverride[];
  isActive: boolean;
}

interface PromotionForm {
  title: string;
  slug: string;
  summary: string;
  description: string;
  bannerImage: string;
  template: Promotion["template"];
  zone: Promotion["zone"];
  offerType: Promotion["offerType"];
  discountType: Promotion["discountType"];
  discountValue: string;
  bigBadge: string;
  couponCode: string;
  startsAt: string;
  endsAt: string;
  stockLeft: string;
  featured: boolean;
  isCouponOfTheDay: boolean;
  isFlashDeal: boolean;
  categories: string[];
  products: string[];
  productDiscounts: ProductDiscountOverrideForm[];
}

const emptyForm = (): PromotionForm => ({
  title: "",
  slug: "",
  summary: "",
  description: "",
  bannerImage: "",
  template: "classic",
  zone: "All",
  offerType: "Promo",
  discountType: "percentage",
  discountValue: "",
  bigBadge: "",
  couponCode: "",
  startsAt: new Date().toISOString().slice(0, 16),
  endsAt: "",
  stockLeft: "",
  featured: false,
  isCouponOfTheDay: false,
  isFlashDeal: false,
  categories: [],
  products: [],
  productDiscounts: [],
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
  const [categories, setCategories] = useState<PromotionCategory[]>([]);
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
  const [viewTab, setViewTab] = useState<"builder" | "templates" | "active" | "drafts">("builder");
  const [builderStep, setBuilderStep] = useState<1 | 2 | 3 | 4>(1);

  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [promotionResponse, productResponse, categoryResponse] = await Promise.all([
        fetch(`${API_ROOT_URL}/promotions/admin`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_ROOT_URL}/products?limit=0`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_ROOT_URL}/categories`, {
          headers,
          cache: "no-store",
        }),
      ]);
      const [promotionPayload, productPayload, categoryPayload] = await Promise.all([
        promotionResponse.json(),
        productResponse.json(),
        categoryResponse.json(),
      ]);
      if (!promotionResponse.ok || !promotionPayload.success) {
        throw new Error(promotionPayload.message || "Could not load promotions");
      }
      if (!productResponse.ok || !productPayload.success) {
        throw new Error(productPayload.message || "Could not load products");
      }
      if (!categoryResponse.ok || !categoryPayload.success) {
        throw new Error(categoryPayload.message || "Could not load categories");
      }
      setPromotions(promotionPayload.promotions || []);
      setProducts(extractProducts(productPayload));
      setCategories(Array.isArray(categoryPayload.data) ? categoryPayload.data : []);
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

  const topLevelCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          category.level === 0 ||
          category.parent == null ||
          category.parent === "",
      ),
    [categories],
  );

  const mainCategories = useMemo(() => {
    const allowed = new Set(["Fitness", "Gaming", "Sports", "Kids-Zone"]);
    return topLevelCategories.filter(
      (category) =>
        allowed.has(category.name) ||
        allowed.has(category.slug || ""),
    );
  }, [topLevelCategories]);

  const subCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          category.level != null &&
          category.level > 0 &&
          category.parent != null &&
          category.parent !== "",
      ),
    [categories],
  );

  const selectedMainCategoryIds = useMemo(
    () =>
      form.categories.filter((categoryId) =>
        mainCategories.some((category) => category._id === categoryId),
      ),
    [form.categories, mainCategories],
  );

  const visibleSubCategories = useMemo(
    () =>
      subCategories.filter((category) => {
        const parentId =
          typeof category.parent === "string"
            ? category.parent
            : category.parent?._id;
        return selectedMainCategoryIds.includes(parentId || "");
      }),
    [selectedMainCategoryIds, subCategories],
  );

  const selectableProducts = useMemo(() => {
    const selectedCategoryIds = form.categories;
    if (selectedCategoryIds.length === 0) return filteredProducts;
    return filteredProducts.filter((product) => {
      const productCategoryId =
        typeof product.category === "string"
          ? product.category
          : product.category && "_id" in product.category
            ? product.category._id
            : undefined;
      return productCategoryId
        ? selectedCategoryIds.includes(productCategoryId)
        : false;
    });
  }, [filteredProducts, form.categories]);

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
    setBuilderStep(1);
  };

  const startEditing = (promotion: Promotion) => {
    setEditingId(promotion._id);
    setViewTab("builder");
    setBuilderStep(1);
    setForm({
      title: promotion.title,
      slug: promotion.slug,
      summary: promotion.summary || "",
      description: promotion.description || "",
      bannerImage: promotion.bannerImage || "",
      template: promotion.template || "classic",
      zone: promotion.zone || "All",
      offerType: promotion.offerType || "Promo",
      discountType: promotion.discountType,
      discountValue: String(promotion.discountValue),
      bigBadge: promotion.bigBadge || "",
      couponCode: promotion.couponCode || "",
      startsAt: promotion.startsAt ? promotion.startsAt.slice(0, 16) : "",
      endsAt: promotion.endsAt ? promotion.endsAt.slice(0, 16) : "",
      stockLeft: promotion.stockLeft == null ? "" : String(promotion.stockLeft),
      featured: promotion.featured === true,
      isCouponOfTheDay: promotion.isCouponOfTheDay === true,
      isFlashDeal: promotion.isFlashDeal === true,
      categories: (promotion.categories || []).map((category) =>
        typeof category === "string" ? category : category._id,
      ),
      products: promotion.products
        .map((product) => (typeof product === "string" ? product : product._id))
        .filter(Boolean),
      productDiscounts: (promotion.productDiscounts || []).map((override) => ({
        ...override,
        discountValue: String(override.discountValue),
      })),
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
      productDiscounts: current.products.includes(productId)
        ? current.productDiscounts.filter((item) => item.productId !== productId)
        : current.productDiscounts,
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
            productDiscounts: form.productDiscounts.map((override) => ({
              ...override,
              discountValue: Number(override.discountValue),
            })),
            stockLeft: form.stockLeft === "" ? null : Number(form.stockLeft),
            startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : undefined,
            endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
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

          <div className="mb-6 flex w-full max-w-xl items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {([
              ["builder", "Campaign builder"],
              ["templates", "Templates"],
              ["active", "Active"],
              ["drafts", "Drafts"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewTab(key)}
                className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  viewTab === key
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                {label}
                {key === "active" &&
                  ` (${promotions.filter((item) => item.isActive).length})`}
                {key === "drafts" &&
                  ` (${promotions.filter((item) => !item.isActive).length})`}
              </button>
            ))}
          </div>

          {viewTab === "templates" && (
            <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold">Campaign landing templates</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Select a template, then set the campaign URL and products in the builder.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {([
                  ["classic", "Classic", "Balanced campaign page with product grid"],
                  ["hero", "Hero", "Large promotional hero and bold offer"],
                  ["countdown", "Countdown", "Time-sensitive deal with urgency"],
                  ["minimal", "Minimal", "Clean, focused landing page"],
                ] as const).map(([value, label, description]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      updateForm("template", value);
                      setViewTab("builder");
                      setBuilderStep(3);
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      form.template === value
                        ? "border-orange-500 ring-2 ring-orange-500/20"
                        : "border-slate-200 hover:-translate-y-0.5 hover:border-slate-400 dark:border-slate-700"
                    }`}
                  >
                    <div
                      className={`h-28 rounded-xl ${
                        value === "hero"
                          ? "bg-gradient-to-br from-slate-950 via-purple-900 to-orange-500"
                          : value === "countdown"
                            ? "bg-gradient-to-r from-amber-300 via-orange-500 to-red-600"
                            : value === "minimal"
                              ? "bg-slate-100 dark:bg-slate-800"
                              : "bg-gradient-to-r from-violet-700 to-fuchsia-500"
                      }`}
                    />
                    <h3 className="mt-3 font-bold">{label}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {description}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
            <form
              onSubmit={savePromotion}
              className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 ${
                viewTab === "builder" ? "" : "hidden"
              }`}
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

              <div className="mb-6 grid grid-cols-4 gap-2">
                {[
                  ["1", "Details"],
                  ["2", "Offer"],
                  ["3", "Template"],
                  ["4", "Products"],
                ].map(([step, label]) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setBuilderStep(Number(step) as 1 | 2 | 3 | 4)}
                    className={`rounded-xl px-2 py-2 text-xs font-bold transition ${
                      builderStep === Number(step)
                        ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                        : "border border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400"
                    }`}
                  >
                    <span className="block">{step}</span>
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className={builderStep === 1 ? "contents" : "hidden"}>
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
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
                      className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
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
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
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
                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                    placeholder="Tell customers what this offer includes."
                  />
                </label>
                </div>
                <div className={builderStep === 2 ? "contents" : "hidden"}>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Zone *</span>
                  <select
                    value={form.zone}
                    onChange={(event) => updateForm("zone", event.target.value as PromotionForm["zone"])}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {["All", "Sports", "Gym", "Kids", "Gaming"].map((zone) => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Offer type *</span>
                  <select
                    value={form.offerType}
                    onChange={(event) => updateForm("offerType", event.target.value as PromotionForm["offerType"])}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {["Promo", "Coupon", "Buy & get free", "Stock clearance", "Festival", "Flash deal", "Bundle"].map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Badge text</span>
                  <input
                    maxLength={40}
                    value={form.bigBadge}
                    onChange={(event) => updateForm("bigBadge", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                    placeholder="20%"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Coupon code</span>
                  <input
                    maxLength={32}
                    value={form.couponCode}
                    onChange={(event) => updateForm("couponCode", event.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                    placeholder="PLAY12"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Starts at</span>
                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(event) => updateForm("startsAt", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Ends at</span>
                  <input
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(event) => updateForm("endsAt", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Stock left (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.stockLeft}
                    onChange={(event) => updateForm("stockLeft", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </label>
                <div className="flex flex-wrap items-end gap-4 sm:col-span-2">
                  {([
                    ["featured", "Ending soon"],
                    ["isCouponOfTheDay", "Coupon of the day"],
                    ["isFlashDeal", "Flash deal"],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-2 text-sm font-semibold">
                      <input
                        type="checkbox"
                        checked={form[key]}
                        onChange={(event) => updateForm(key, event.target.checked)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                </div>
                <div className={builderStep === 3 ? "contents" : "hidden"}>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">Discount type *</span>
                  <select
                    value={form.discountType}
                    onChange={(event) =>
                      updateForm("discountType", event.target.value as PromotionForm["discountType"])
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="percentage">Percent off</option>
                    <option value="fixed">৳ amount off</option>
                    <option value="bogo">Buy & get free</option>
                    <option value="bundle">Bundle</option>
                  </select>
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-semibold">
                    {form.discountType === "percentage"
                      ? "Percent off *"
                      : form.discountType === "fixed"
                        ? "৳ off per item *"
                        : form.discountType === "bogo"
                          ? "Buy quantity"
                          : "Bundle saving"}
                  </span>
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={
                      form.discountType === "percentage"
                        ? "99.99"
                        : form.discountType === "bogo"
                          ? "99"
                          : undefined
                    }
                    step="0.01"
                    value={form.discountValue}
                    onChange={(event) => updateForm("discountValue", event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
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
                </div>
                <div className={builderStep === 4 ? "contents" : "hidden"}>
                <div className="sm:col-span-2">
                  <div className="mb-2 text-sm font-semibold">Select categories</div>
                  <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                    {mainCategories.length === 0 ? (
                      <p className="text-xs text-slate-500">No categories available.</p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {mainCategories.map((category) => (
                          <label
                            key={category._id}
                            className="flex items-center gap-2 text-sm"
                          >
                            <input
                              type="checkbox"
                              checked={form.categories.includes(category._id)}
                              onChange={(event) =>
                                updateForm(
                                  "categories",
                                  event.target.checked
                                    ? [...form.categories, category._id]
                                    : form.categories.filter((id) => id !== category._id),
                                )
                              }
                            />
                            <span>{category.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  {visibleSubCategories.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Subcategories
                      </div>
                      <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                        <div className="grid gap-2 sm:grid-cols-2">
                          {visibleSubCategories.map((category) => (
                            <label
                              key={category._id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <input
                                type="checkbox"
                                checked={form.categories.includes(category._id)}
                                onChange={(event) =>
                                  updateForm(
                                    "categories",
                                    event.target.checked
                                      ? [...form.categories, category._id]
                                      : form.categories.filter(
                                          (id) => id !== category._id,
                                        ),
                                  )
                                }
                              />
                              <span>{category.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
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
                    {selectableProducts.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500">No products match this search.</p>
                    ) : (
                      selectableProducts.map((product) => (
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
                {form.products.length > 0 && (
                  <div className="sm:col-span-2">
                    <div className="mb-2 text-sm font-semibold">Product-level discount overrides</div>
                    <div className="space-y-2">
                      {form.products.map((productId) => {
                        const product = products.find((item) => item._id === productId);
                        const override = form.productDiscounts.find(
                          (item) => item.productId === productId,
                        );
                        if (!product) return null;
                        return (
                          <div
                            key={productId}
                            className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_140px_120px] dark:border-slate-700"
                          >
                            <span className="truncate text-sm font-semibold">{product.name}</span>
                            <select
                              value={override?.discountType || ""}
                              onChange={(event) => {
                                const discountType = event.target.value as "" | "percentage" | "fixed";
                                updateForm(
                                  "productDiscounts",
                                  discountType
                                    ? [
                                        ...form.productDiscounts.filter(
                                          (item) => item.productId !== productId,
                                        ),
                                        {
                                          productId,
                                          discountType,
                                          discountValue: override?.discountValue || form.discountValue || "1",
                                        },
                                      ]
                                    : form.productDiscounts.filter(
                                        (item) => item.productId !== productId,
                                      ),
                                );
                              }}
                              className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                              <option value="">Campaign default</option>
                              <option value="percentage">Percentage</option>
                              <option value="fixed">Fixed amount</option>
                            </select>
                            {override && (
                              <input
                                type="number"
                                required
                                min="0.01"
                                step="0.01"
                                value={override.discountValue}
                                onChange={(event) =>
                                  updateForm(
                                    "productDiscounts",
                                    form.productDiscounts.map((item) =>
                                      item.productId === productId
                                        ? {
                                            ...item,
                                            discountValue: event.target.value,
                                          }
                                        : item,
                                    ),
                                  )
                                }
                                className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {builderStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setBuilderStep((builderStep - 1) as 1 | 2 | 3 | 4)}
                    className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold dark:border-slate-700"
                  >
                    Previous
                  </button>
                )}
                {builderStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setBuilderStep((builderStep + 1) as 1 | 2 | 3 | 4)}
                    className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white dark:bg-white dark:text-slate-950"
                  >
                    Next step
                  </button>
                ) : (
                <button
                  type="submit"
                  disabled={
                    isSaving ||
                    (form.products.length === 0 && form.categories.length === 0)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? <ArrowPathIcon className="h-4 w-4 animate-spin" /> : editingId ? <CheckCircleIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
                  {isSaving ? "Saving…" : editingId ? "Save draft" : "Create draft"}
                </button>
                )}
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

            {viewTab === "builder" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <div className="mb-5">
                  <h2 className="text-lg font-bold">Page template & preview</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Choose a storefront campaign page style. The preview updates as you edit.
                  </p>
                </div>

                <div className="mb-5 grid grid-cols-2 gap-2">
                  {([
                    ["classic", "Classic"],
                    ["hero", "Hero"],
                    ["countdown", "Countdown"],
                    ["minimal", "Minimal"],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => updateForm("template", value)}
                      className={`rounded-xl border p-3 text-left transition ${
                        form.template === value
                          ? "border-orange-500 bg-orange-50 ring-2 ring-orange-500/15 dark:bg-orange-950/20"
                          : "border-slate-200 hover:border-slate-400 dark:border-slate-700"
                      }`}
                    >
                      <span className="block text-sm font-bold">{label}</span>
                      <span className="mt-1 block h-12 rounded-lg bg-gradient-to-r from-slate-950 via-violet-900 to-orange-500" />
                    </button>
                  ))}
                </div>

                <div
                  className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white ${
                    form.template === "minimal" ? "p-5" : "p-7"
                  }`}
                >
                  {form.template === "countdown" && (
                    <div className="mb-4 inline-flex rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-slate-950">
                      ENDS SOON
                    </div>
                  )}
                  <div className="text-xs font-bold uppercase tracking-widest text-orange-300">
                    {form.offerType || "Promo"} · {form.zone || "All"}
                  </div>
                  <h3
                    className={`mt-3 font-black leading-tight ${
                      form.template === "hero" ? "text-4xl" : "text-3xl"
                    }`}
                  >
                    {form.title || "Your campaign title"}
                  </h3>
                  <p className="mt-3 max-w-lg text-sm text-slate-300">
                    {form.summary || "Your campaign summary will appear here."}
                  </p>
                  <div className="mt-5 flex items-end justify-between gap-4">
                    <div className="text-4xl font-black text-orange-300">
                      {form.bigBadge ||
                        (form.discountType === "percentage"
                          ? `${form.discountValue || "0"}%`
                          : form.discountType === "fixed"
                            ? `৳${form.discountValue || "0"}`
                            : form.offerType)}
                    </div>
                    <span className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950">
                      Shop offer →
                    </span>
                  </div>
                </div>
                {form.bannerImage && (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                    <img
                      src={form.bannerImage}
                      alt="Campaign banner preview"
                      className="h-44 w-full object-cover"
                    />
                  </div>
                )}
              </section>
            )}

            {viewTab !== "builder" && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 xl:col-span-2">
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
                  {promotions
                    .filter((promotion) =>
                      viewTab === "active" ? promotion.isActive : !promotion.isActive,
                    )
                    .map((promotion) => {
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
            )}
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
