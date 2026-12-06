import { fitnessLanding } from "./fitness";
import { gamingLanding } from "./gaming";
import { kidsLanding } from "./kids";
import { sportsLanding } from "./sports";

export {
  fitnessLanding,
  gamingLanding,
  kidsLanding,
  sportsLanding,
};

export const categoryLandingPages = {
  gaming: gamingLanding,
  sports: sportsLanding,
  kids: kidsLanding,
  fitness: fitnessLanding,
} as const;

export type LandingVariant = keyof typeof categoryLandingPages;
