import type { Metadata } from "next";
import CategoryLandingPage from "@/components/shared/CategoryLandingPage";

export const metadata: Metadata = {
  title: "Gaming | GamersBD",
  description:
    "Explore gaming products, consoles, and gear at GamersBD. Find your next favorite and get ready to play.",
};

export default function GamingPage() {
  return <CategoryLandingPage variant="gaming" />;
}
