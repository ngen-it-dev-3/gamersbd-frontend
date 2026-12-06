import type { Metadata } from "next";
import CategoryLandingPage from "@/components/shared/CategoryLandingPage";

export const metadata: Metadata = {
  title: "Kids Zone | GamersBD",
  description:
    "Explore toys and playful picks for kids at GamersBD, with something for every little adventure.",
};

export default function KidsZonePage() {
  return <CategoryLandingPage variant="kids" />;
}
