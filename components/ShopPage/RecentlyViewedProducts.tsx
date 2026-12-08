"use client";

import { useEffect, useState } from "react";
import ProductCard, {
  type ProductCardProduct,
} from "../Product/ProductCard";
import { useLanguage } from "../../app/contexts/languageContext";
import { usePathname } from "next/navigation";
import {
  getRecentlyViewedProductIds,
  isKidsTrackingContext,
} from "@/services/trackingClient";

export default function RecentlyViewedProducts({
  currentProductId,
  categorySlug,
}: {
  currentProductId?: string;
  categorySlug?: string;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [products, setProducts] = useState<ProductCardProduct[]>([]);
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

  useEffect(() => {
    let active = true;
    const loadRecentlyViewed = async () => {
      try {
        if (isKidsTrackingContext(pathname, categorySlug)) {
          setProducts([]);
          return;
        }
        const ids = getRecentlyViewedProductIds()
          .filter((id) => id !== currentProductId)
          .slice(0, 8);
        const results = await Promise.all(
          ids.map(async (id) => {
            const response = await fetch(
              `${apiUrl}/api/products/${encodeURIComponent(id)}`,
            );
            if (!response.ok) return null;
            const payload = await response.json();
            return payload?.success
              ? (payload.data as ProductCardProduct)
              : null;
          }),
        );
        if (active) {
          setProducts(
            results.filter(
              (product): product is ProductCardProduct =>
                Boolean(product?._id),
            ),
          );
        }
      } catch (error) {
        console.error("Could not load recently viewed products:", error);
      }
    };

    loadRecentlyViewed();
    return () => {
      active = false;
    };
  }, [apiUrl, categorySlug, currentProductId, pathname]);

  if (products.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="recently-viewed-heading">
      <h2
        id="recently-viewed-heading"
        className="mb-5 text-2xl font-bold text-white"
      >
        {t("Recently Viewed")}
      </h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            categorySlug="shop"
            viewMode="grid"
          />
        ))}
      </div>
    </section>
  );
}
