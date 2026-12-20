import type { Metadata } from "next";
import CategoryProductsPage from "@/components/ShopPage/CategoryProductsPage";

export const metadata: Metadata = {
  title: "Kids-Zone Products | GamersBD",
  description: "Browse all products in the Kids-Zone collection at GamersBD.",
};

export default function KidsZoneProductsPage() {
  return <CategoryProductsPage categorySlug="kids-zone" />;
}
