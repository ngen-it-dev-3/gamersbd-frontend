import type { Metadata } from "next";
import CategoryLandingPage from "@/components/shared/CategoryLandingPage";

export const metadata: Metadata = {
  title: "Sports | GamersBD",
  description:
    "Explore sports products and match-day essentials at GamersBD, from cricket and football to more.",
};

export default function SportsPage() {
  return <CategoryLandingPage variant="sports" />;
}
