"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import { getRecentlyViewedProductIds } from "@/services/trackingClient";
import {
  ProductNotificationToast,
  type Product,
} from "@/components/Extension/ProductNotificationToast";

export default function HomeRecommendationToast() {
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (pathname !== "/") return;
    const ids = getRecentlyViewedProductIds().slice(0, 3);
    if (ids.length === 0) return;
    const controller = new AbortController();
    Promise.all(
      ids.map(async (id) => {
        const response = await fetch(
          `${API_ROOT_URL}/products/${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );
        if (!response.ok) return null;
        const payload = await response.json();
        const item = payload?.data;
        if (!item?._id) return null;
        const product: Product = {
          id: item._id,
          name: item.name,
          price: Number(item.price || 0),
          image: item.mainImage || item.images?.[0] || "/images/fallback/fallback-product.jpeg",
          category: item.category?.name || "Recommended",
          discount:
            item.discountPrice && item.discountPrice < item.price
              ? Math.round((1 - item.discountPrice / item.price) * 100)
              : undefined,
          href: `/product/${item._id}`,
        };
        return product;
      }),
    )
      .then((items) =>
        setProducts(
          items.filter((item): item is Product => item != null),
        ),
      )
      .catch(() => undefined);
    return () => controller.abort();
  }, [pathname]);

  if (pathname !== "/" || products.length === 0) return null;
  return (
    <ProductNotificationToast
      products={products}
      initialDelay={3500}
      displayDuration={4500}
      cardsPerCycle={products.length}
      position="right"
    />
  );
}
