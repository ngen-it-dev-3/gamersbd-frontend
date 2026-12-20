import type { Metadata } from "next";
import CategoryProductsPage from "@/components/ShopPage/CategoryProductsPage";

export const metadata: Metadata = {
  title: "Gaming Products | GamersBD",
  description: "Browse all products in the Gaming collection at GamersBD.",
};

export default function GamingProductsPage() {
  return <CategoryProductsPage categorySlug="gaming" />;
}
