import React from "react";
import AllProducts from "../../../components/ShopPage/AllProducts";
import PageBanner from "../../../components/PageBanner/PageBanner";
import { categoryOffers } from "@/config/categoryOffers";

interface ShopPageProps {
  searchParams: Promise<{
    offers?: string | string[];
    category?: string | string[];
  }>;
}

const page = async ({ searchParams }: ShopPageProps) => {
  const params = await searchParams;
  const offersParam = Array.isArray(params.offers)
    ? params.offers[0]
    : params.offers;
  const categoryParam = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const categorySlug = categoryParam || "";
  const categoryLabel = categoryOffers.find(
    (category) => category.slug === categorySlug
  )?.label;
  const offersOnly = offersParam === "1";
  const title = offersOnly
    ? `${categoryLabel ? `${categoryLabel} ` : ""}Offers`
    : "All Products";

  return (
    <div>
      <PageBanner
        title={title}
        breadcrumbs={[{ label: "All Games", href: "/games" }]}
      />
      <AllProducts
        initialCategorySlug={categorySlug}
        initialOffersOnly={offersOnly}
      />
    </div>
  );
};

export default page;
