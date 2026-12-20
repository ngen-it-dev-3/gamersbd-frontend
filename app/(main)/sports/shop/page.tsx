import type { Metadata } from "next";
import CategoryProductsPage from "@/components/ShopPage/CategoryProductsPage";

export const metadata: Metadata = {
  title: "Sports Products | GamersBD",
  description: "Browse all products in the Sports collection at GamersBD.",
};

export default function SportsProductsPage() {
  return <CategoryProductsPage categorySlug="sports" />;
}
