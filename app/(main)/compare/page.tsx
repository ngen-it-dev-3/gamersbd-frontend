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

interface CompareProduct {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  finalPrice?: number;
  currency?: string;
  mainImage?: string;
  images?: string[];
  stock?: number;
  rating?: number | string;
  category?: string | { name?: string };
  brand?: string;
  platform?: string[];
  warrantyMonths?: number;
  specifications?: Record<string, unknown>;
  features?: string[];
}

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

export default function ComparePage() {
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();
  const [products, setProducts] = useState<CompareProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const ids = getComparedProductIds();
      const results = await Promise.all(
        ids.map(async (id) => {
          const response = await fetch(
            `${apiUrl}/api/products/${encodeURIComponent(id)}`,
          );
          if (!response.ok) return null;
          const payload = await response.json();
          return payload?.success ? (payload.data as CompareProduct) : null;
        }),
      );
      setProducts(results.filter((product): product is CompareProduct => Boolean(product?._id)));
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
    () => [...new Set(products.flatMap((product) => Object.keys(product.specifications || {})))],
    [products],
  );
  const featureNames = useMemo(
    () => [...new Set(products.flatMap((product) => product.features || []))],
    [products],
  );

  const removeProduct = (productId: string) => {
    const ids = getComparedProductIds().filter((id) => id !== productId);
    setComparedProductIds(ids);
    setProducts((current) => current.filter((product) => product._id !== productId));
  };

  const clearComparison = () => {
    setComparedProductIds([]);
    setProducts([]);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-300">
        {t("Loading product comparison...")}
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/shop" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
            <ArrowLeft size={16} /> Continue shopping
          </Link>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
            <Scale className="text-purple-400" />             {t("Compare products")}
          </h1>
          <p className="mt-2 text-gray-400">{t("Compare up to 4 products side by side.")}</p>
        </div>
        {products.length > 0 && (
          <button
            type="button"
            onClick={clearComparison}
            className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            {t("Clear comparison")}
          </button>
        )}
      </div>

      {error && <p role="alert" className="mb-4 text-red-400">{error}</p>}

      {products.length < 2 ? (
        <section className="rounded-xl border border-gray-800 bg-[#202020] p-8 text-center">
          <p className="text-lg text-gray-200">
            {t("Add at least 2 products to compare. You can compare up to 4.")}
          </p>
          <Link href="/shop" className="mt-5 inline-block rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white hover:bg-purple-700">
            {t("Browse products")}
          </Link>
        </section>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="min-w-full table-fixed border-collapse text-left text-sm text-gray-200">
            <thead className="bg-[#202020]">
              <tr>
                <th className="w-40 p-4 text-gray-400">{t("Product")}</th>
                {products.map((product) => (
                  <th key={product._id} className="min-w-52 border-l border-gray-800 p-4 align-top">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        aria-label={`Remove ${product.name} from comparison`}
                        onClick={() => removeProduct(product._id)}
                        className="rounded p-1 text-gray-400 hover:bg-gray-700 hover:text-white"
                      >
                        <X size={18} />
                      </button>
                    </div>
                    <Link href={`/product/${product._id}`} className="block">
                      <div className="relative mx-auto mb-3 aspect-square max-w-48 overflow-hidden rounded-lg bg-[#151515]">
                        <Image
                          src={product.mainImage || product.images?.[0] || "/placeholder.png"}
                          alt={product.name}
                          fill
                          sizes="192px"
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                      <span className="font-semibold text-white hover:text-purple-300">{product.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                {
                  label: t("Price"),
                  values: products.map((product) =>
                    formatPrice(product.finalPrice ?? product.discountPrice ?? product.price),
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
                { label: t("Brand"), values: products.map((product) => product.brand || "—") },
                { label: t("Platforms"), values: products.map((product) => product.platform?.join(", ") || "—") },
                { label: t("Rating"), values: products.map((product) => String(product.rating ?? "—")) },
                { label: t("Stock"), values: products.map((product) => product.stock ? "In stock" : "Out of stock") },
                { label: t("Warranty"), values: products.map((product) => product.warrantyMonths ? `${product.warrantyMonths} months` : t("Not specified")) },
                ...specificationNames.map((name) => ({
                  label: name,
                  values: products.map((product) => {
                    const value = product.specifications?.[name];
                    return value == null ? "—" : typeof value === "string" || typeof value === "number"
                      ? String(value)
                      : JSON.stringify(value);
                  }),
                })),
                ...featureNames.map((feature) => ({
                  label: `Feature: ${feature}`,
                  values: products.map((product) => product.features?.includes(feature) ? "Yes" : "—"),
                })),
              ].map((row) => (
                <tr key={row.label} className="border-t border-gray-800 odd:bg-[#1b1b1b]">
                  <th className="p-4 font-medium text-gray-400">{row.label}</th>
                  {row.values.map((value, index) => (
                    <td key={`${row.label}-${products[index]._id}`} className="border-l border-gray-800 p-4">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
