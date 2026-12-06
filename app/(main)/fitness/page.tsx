import type { Metadata } from "next";
import CategoryLandingPage from "@/components/shared/CategoryLandingPage";

export const metadata: Metadata = {
  title: "Fitness | GamersBD",
  description:
    "Find fitness equipment for home workouts, training, and active living at GamersBD.",
};

export default function FitnessPage() {
  return <CategoryLandingPage variant="fitness" />;
}
