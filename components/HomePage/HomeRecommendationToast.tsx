"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import { getAssistantCatalog } from "@/services/assistantCatalog";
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
    const controller = new AbortController();
    let active = true;
    const loadProducts = async () => {
      let ids: string[] = [];
      try {
        ids = getRecentlyViewedProductIds().slice(0, 3);
      } catch (error) {
        console.warn("Could not read recently viewed products:", error);
      }

      const [recent, catalog] = await Promise.all([
        Promise.all(
          ids.map(async (id): Promise<Product | null> => {
            try {
              const response = await fetch(
                `${API_ROOT_URL}/products/${encodeURIComponent(id)}`,
                { signal: controller.signal },
              );
              if (!response.ok) return null;
              const payload = await response.json();
              const item = payload?.data;
              if (!item?._id) return null;
              const price = Number(item.price || 0);
              const discountPrice = Number(item.discountPrice);
              return {
                id: item._id,
                name: item.name,
                price,
                image: item.mainImage || item.images?.[0] || "/images/fallback/fallback-product.jpeg",
                category: "Recently viewed",
                discount:
                  Number.isFinite(discountPrice) &&
                  discountPrice > 0 &&
                  discountPrice < price
                    ? Math.round((1 - discountPrice / price) * 100)
                    : undefined,
                href: `/product/${item._id}`,
              } satisfies Product;
            } catch (error) {
              if (!(error instanceof Error && error.name === "AbortError")) {
                console.warn(`Could not load recently viewed product ${id}:`, error);
              }
              return null;
            }
          }),
        ),
        getAssistantCatalog().catch((error: unknown) => {
          console.warn("Could not load recommended products:", error);
          return [];
        }),
      ]);

      const recentProducts = recent.filter((item): item is Product => item != null);
      const recentIds = new Set(recentProducts.map((item) => item.id));
      const recommendations = catalog
        .filter((item) => item.inStock && !recentIds.has(item.id))
        .sort((left, right) => right.discountPercent - left.discountPercent)
        .slice(0, 3)
        .map(
          (item): Product => ({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.images?.[0] || "/images/fallback/fallback-product.jpeg",
            category: "You may also like",
            discount: item.discountPercent || undefined,
            href: item.url,
          }),
        );

      if (active) setProducts([...recentProducts, ...recommendations]);
    };
    void loadProducts();
    return () => {
      active = false;
      controller.abort();
    };
  }, [pathname]);

  if (pathname !== "/" || products.length === 0) return null;
  return (
    <ProductNotificationToast
      products={products}
      initialDelay={3500}
      displayDuration={4500}
      cardsPerCycle={products.length}
      position="right"
      cooldownHours={0}
      onSelectProduct={(product) => window.location.assign(product.href || "/shop")}
    />
  );
}
