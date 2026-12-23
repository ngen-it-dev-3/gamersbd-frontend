"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Scale, ArrowLeft } from "lucide-react";
import { useCurrency } from "../../contact/CurrencyContext";
import {
  getComparedProductIds,
  setComparedProductIds,
} from "../../../services/compareProducts";
import { useLanguage } from "../../contexts/languageContext";
import { resolveImageSource } from "@/services/imageFallback";

interface BrandItem {
  _id?: string;
  id?: string;
  name?: string;
  title?: string;
  brandName?: string;
}

interface CompareProduct {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  finalPrice?: number;
  currency?: string;
  mainImage?: unknown;
  images?: unknown[];
  stock?: number;
  rating?: number | string;
  category?: string | { name?: string };
  brand?: string | BrandItem;
  brandName?: string;
  platform?: string[] | string;
  platforms?: string[];
  warrantyMonths?: number;
  specifications?: Record<string, unknown>;
  features?: string[];
}

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

const isMongoObjectId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value.trim());

const extractBrandLabel = (brandObj?: BrandItem): string => {
  if (!brandObj) return "";
  return brandObj.name || brandObj.title || brandObj.brandName || "";
};

const getComparisonPrice = (product: CompareProduct) => {
  const price = Number(product.price);
  const discountPrice = Number(product.discountPrice);
  const finalPrice = Number(product.finalPrice);
  if (discountPrice > 0 && (!price || discountPrice < price)) {
    return discountPrice;
  }
  if (price > 0) return price;
  return finalPrice > 0 ? finalPrice : 0;
};

const getPlatforms = (product: CompareProduct) => {
  if (Array.isArray(product.platform)) return product.platform;
  if (typeof product.platform === "string") return [product.platform];
  return product.platforms || [];
};

const getRatingDisplay = (rating: CompareProduct["rating"]) => {
  if (rating === undefined || rating === null || rating === "") return "—";
  const num = Number(rating);
  if (!Number.isNaN(num) && num <= 0) return "—";
  return String(rating);
};

export default function ComparePage() {
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const [brandMap, setBrandMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBrandsMap = async (): Promise<Record<string, string>> => {
    const endpoints = [`${apiUrl}/api/brands`, `${apiUrl}/api/brand`];
    for (const url of endpoints) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const json = await res.json();
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
            ? json.data
            : Array.isArray(json?.brands)
              ? json.brands
              : [];
        if (list.length > 0) {
          const map: Record<string, string> = {};
          for (const item of list as BrandItem[]) {
            const id = item?._id || item?.id;
            const label = extractBrandLabel(item);
            if (id && label) {
              map[String(id)] = label;
            }
          }
          return map;
        }
      } catch {
        // Try next candidate endpoint
      }
    }
    return {};
  };

  const getBrandName = (product: CompareProduct) => {
    if (typeof product.brand === "object" && product.brand !== null) {
      const label = extractBrandLabel(product.brand);
      if (label) return label;
      const nestedId = product.brand._id || product.brand.id;
      if (nestedId && brandMap[nestedId]) return brandMap[nestedId];
    }

    if (typeof product.brand === "string" && product.brand.trim()) {
      const trimmed = product.brand.trim();
      if (brandMap[trimmed]) return brandMap[trimmed];
      if (!isMongoObjectId(trimmed)) return trimmed;
    }

    if (product.brandName && !isMongoObjectId(product.brandName)) {
      return product.brandName;
    }

    return "—";
  };

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const ids = getComparedProductIds();
      const [brands, results] = await Promise.all([
        loadBrandsMap(),
        Promise.all(
          ids.map(async (id) => {
            const response = await fetch(
              `${apiUrl}/api/products/${encodeURIComponent(id)}`,
            );
            if (!response.ok) return null;
            const payload = await response.json();
            if (!payload?.success || !payload.data?._id) return null;
            const product = payload.data as CompareProduct;
            const normalizedProduct: CompareProduct = {
              ...product,
              price: Number(product.price) || 0,
              discountPrice: Number(product.discountPrice) || undefined,
              finalPrice: Number(product.finalPrice) || undefined,
              platform: Array.isArray(product.platform)
                ? product.platform
                : typeof product.platform === "string"
                  ? [product.platform]
                  : product.platforms || [],
            };
            return normalizedProduct;
          }),
        ),
      ]);

      setBrandMap(brands);
      setProducts(
        results.filter((product): product is CompareProduct => product !== null),
      );
    } catch (loadError) {
      console.error("Could not load comparison products:", loadError);
      setError("Could not load comparison products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const specificationNames = useMemo(
    () => [
      ...new Set(
        products.flatMap((product) => Object.keys(product.specifications || {})),
      ),
    ],
    [products],
  );
  const featureNames = useMemo(
    () => [...new Set(products.flatMap((product) => product.features || []))],
    [products],
  );

  const removeProduct = (productId: string) => {
    const ids = getComparedProductIds().filter((id) => id !== productId);
    setComparedProductIds(ids);
    setProducts((current) =>
      current.filter((product) => product._id !== productId),
    );
  };

  const clearComparison = () => {
    setComparedProductIds([]);
    setProducts([]);
  };

  if (loading) {
    return (
      <main className="min-h-[65vh] bg-[#f8fafc] px-4 py-16 text-center text-[#0f172a] dark:bg-[#020617] dark:text-[#e2e8f0]">
        {t("Loading product comparison...")}
      </main>
    );
  }

  const comparisonRows = [
    {
      label: t("Price"),
      values: products.map((product) =>
        formatPrice(getComparisonPrice(product)),
      ),
    },
    {
      label: t("Category"),
      values: products.map((product) =>
        typeof product.category === "object"
          ? product.category?.name || "—"
          : product.category || "—",
      ),
    },
    { label: t("Brand"), values: products.map(getBrandName) },
    {
      label: t("Platforms"),
      values: products.map(
        (product) => getPlatforms(product).join(", ") || "—",
      ),
    },
    {
      label: t("Rating"),
      values: products.map((product) => getRatingDisplay(product.rating)),
    },
    {
      label: t("Stock"),
      values: products.map((product) =>
        product.stock ? "In stock" : "Out of stock",
      ),
    },
    {
      label: t("Warranty"),
      values: products.map((product) =>
        product.warrantyMonths
          ? `${product.warrantyMonths} months`
          : t("Not specified"),
      ),
    },
    ...specificationNames.map((name) => ({
      label: name,
      values: products.map((product) => {
        const value = product.specifications?.[name];
        return value == null
          ? "—"
          : typeof value === "string" || typeof value === "number"
            ? String(value)
            : JSON.stringify(value);
      }),
    })),
    ...featureNames.map((feature) => ({
      label: `Feature: ${feature}`,
      values: products.map((product) =>
        product.features?.includes(feature) ? "Yes" : "—",
      ),
    })),
  ];

  return (
    <main className="min-h-[65vh] bg-[#f8fafc] px-4 py-10 text-[#0f172a] transition-colors duration-300 dark:bg-[#020617] dark:text-[#e2e8f0] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/shop"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:text-[#ffffff]"
            >
              <ArrowLeft size={16} /> Continue shopping
            </Link>
            <h1 className="flex items-center gap-3 text-3xl font-bold text-[#0f172a] dark:text-[#ffffff]">
              <Scale className="text-purple-600 dark:text-purple-400" />{" "}
              {t("Compare products")}
            </h1>
            <p className="mt-2 text-[#475569] dark:text-[#94a3b8]">
              {t("Compare up to 4 products side by side.")}
            </p>
          </div>
          {products.length > 0 && (
            <button
              type="button"
              onClick={clearComparison}
              className="rounded-lg border border-[#cbd5e1] bg-[#ffffff] px-4 py-2 text-sm font-medium text-[#1e293b] hover:bg-[#f1f5f9] dark:border-[#334155] dark:bg-[#0f172a] dark:text-[#e2e8f0] dark:hover:bg-[#1e293b]"
            >
              {t("Clear comparison")}
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="mb-4 text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {products.length < 2 ? (
          <section className="rounded-xl border border-[#e2e8f0] bg-[#ffffff] p-8 text-center shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <p className="text-lg text-[#1e293b] dark:text-[#cbd5e1]">
              {t(
                "Add at least 2 products to compare. You can compare up to 4.",
              )}
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white hover:bg-purple-700"
            >
              {t("Browse products")}
            </Link>
          </section>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#e2e8f0] bg-[#ffffff] shadow-sm dark:border-[#1e293b] dark:bg-[#0f172a]">
            <table className="min-w-full table-fixed border-collapse text-left text-sm">
              <thead className="bg-[#f1f5f9] dark:bg-[#1e293b]">
                <tr>
                  <th className="w-40 p-4 font-semibold text-[#1e293b] dark:text-[#e2e8f0]">
                    {t("Product")}
                  </th>
                  {products.map((product) => (
                    <th
                      key={product._id}
                      className="min-w-52 border-l border-[#e2e8f0] p-4 align-top dark:border-[#334155]"
                    >
                      <div className="flex justify-end">
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} from comparison`}
                          onClick={() => removeProduct(product._id)}
                          className="rounded p-1 text-[#475569] hover:bg-[#e2e8f0] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-[#334155] dark:hover:text-[#ffffff]"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      <Link href={`/product/${product._id}`} className="block">
                        <div className="relative mx-auto mb-3 aspect-square max-w-48 overflow-hidden rounded-lg bg-[#f8fafc] dark:bg-[#0f172a]">
                          <Image
                            src={resolveImageSource(
                              product.mainImage || product.images?.[0],
                            )}
                            alt={product.name}
                            fill
                            sizes="192px"
                            className="object-contain"
                            unoptimized
                          />
                        </div>
                        <span className="font-semibold text-[#0f172a] hover:text-purple-600 dark:text-[#ffffff] dark:hover:text-purple-400">
                          {product.name}
                        </span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, rowIndex) => {
                  const isAltRow = rowIndex % 2 === 1;
                  const rowBgClass = isAltRow
                    ? "bg-[#f8fafc] dark:bg-[#1e293b]/40"
                    : "bg-[#ffffff] dark:bg-[#0f172a]";

                  return (
                    <tr
                      key={row.label}
                      className={`border-t border-[#e2e8f0] dark:border-[#1e293b] ${rowBgClass}`}
                    >
                      <th className="p-4 font-semibold text-[#1e293b] dark:text-[#e2e8f0]">
                        {row.label}
                      </th>
                      {row.values.map((value, index) => (
                        <td
                          key={`${row.label}-${products[index]._id}`}
                          className="border-l border-[#e2e8f0] p-4 text-[#0f172a] dark:border-[#1e293b] dark:text-[#cbd5e1]"
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}