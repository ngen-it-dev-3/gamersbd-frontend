import type { Metadata } from "next";
import CategoryProductsPage from "@/components/ShopPage/CategoryProductsPage";

export const metadata: Metadata = {
  title: "Fitness Products | GamersBD",
  description: "Browse all products in the Fitness collection at GamersBD.",
};

export default function FitnessProductsPage() {
  return <CategoryProductsPage categorySlug="fitness" />;
}
