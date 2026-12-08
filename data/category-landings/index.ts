import { fitnessLanding } from "./fitness";
import { gamingLanding } from "./gaming";
import { kidsLanding } from "./kids";
import { sportsLanding } from "./sports";
import type { LandingSection } from "./types";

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

export const defaultLandingSections: LandingSection[] = [
  {
    id: "trending",
    type: "trending",
    enabled: true,
    order: 1,
    eyebrow: "TRENDING",
    title: "The spotlight picks",
    description: "A few products to get you started.",
    image: "",
    buttonText: "",
    buttonUrl: "",
    productLimit: 4,
  },
  {
    id: "subcategories",
    type: "subcategories",
    enabled: true,
    order: 2,
    eyebrow: "FIND YOUR LANE",
    title: "Shop by subcategory",
    description: "Start with what you are into. We’ll narrow the picks to match.",
    image: "",
    buttonText: "",
    buttonUrl: "",
    productLimit: 4,
  },
  {
    id: "catalog",
    type: "catalog",
    enabled: true,
    order: 3,
    eyebrow: "THE FULL EDIT",
    title: "Explore the collection",
    description: "Curated products with category filters, ratings, and clear pricing.",
    image: "",
    buttonText: "",
    buttonUrl: "",
    productLimit: 24,
  },
  {
    id: "collections",
    type: "collections",
    enabled: true,
    order: 4,
    eyebrow: "MADE FOR YOUR MOMENT",
    title: "Curated collections",
    description: "Find a place to start.",
    image: "",
    buttonText: "",
    buttonUrl: "",
    productLimit: 3,
  },
  {
    id: "top-rated",
    type: "top-rated",
    enabled: true,
    order: 5,
    eyebrow: "COMMUNITY FAVORITES",
    title: "Top-rated picks",
    description: "",
    image: "",
    buttonText: "",
    buttonUrl: "",
    productLimit: 3,
  },
  {
    id: "guide",
    type: "guide",
    enabled: true,
    order: 6,
    eyebrow: "GOOD TO KNOW",
    title: "Buying guide",
    description: "",
    image: "",
    buttonText: "Explore the guide",
    buttonUrl: "",
    productLimit: 0,
  },
  {
    id: "value-props",
    type: "value-props",
    enabled: true,
    order: 7,
    eyebrow: "GOOD TO KNOW",
    title: "A better way to find your next pick",
    description: "Helpful service and product guidance from GamersBD.",
    image: "",
    buttonText: "Talk to our team",
    buttonUrl: "/contact",
    productLimit: 4,
  },
  {
    id: "editorial-spotlight",
    type: "editorial",
    enabled: true,
    order: 8,
    eyebrow: "THE GAMERSBD EDIT",
    title: "Find your next favorite",
    description: "A little inspiration for your next great day of play.",
    image: "",
    buttonText: "Browse the collection",
    buttonUrl: "/shop",
    productLimit: 0,
  },
  {
    id: "start-exploring",
    type: "text",
    enabled: true,
    order: 9,
    eyebrow: "READY WHEN YOU ARE",
    title: "Your next favorite starts here",
    description: "Explore the collection and find something made for you.",
    image: "",
    buttonText: "Explore the shop",
    buttonUrl: "/shop",
    productLimit: 0,
  },
];

export type LandingVariant = keyof typeof categoryLandingPages;

const categorySectionCopy: Record<
  LandingVariant,
  { catalogDescription: string; editorialTitle: string; editorialDescription: string; closingTitle: string; closingDescription: string }
> = {
  gaming: {
    catalogDescription: "Explore games, gear, and setup upgrades for your next session.",
    editorialTitle: "Make your setup your own",
    editorialDescription: "From the first upgrade to the finishing touch, find ideas for your next gaming session.",
    closingTitle: "Ready for one more round?",
    closingDescription: "Explore gaming gear and discover a new favorite for your setup.",
  },
  sports: {
    catalogDescription: "Explore equipment and essentials for practice, match day, and play.",
    editorialTitle: "Get set for game day",
    editorialDescription: "Find inspiration for your next practice, friendly match, or outdoor adventure.",
    closingTitle: "Your next match starts here",
    closingDescription: "Explore sports essentials and find the gear that fits your game.",
  },
  kids: {
    catalogDescription: "Explore playful finds for curious minds and every age.",
    editorialTitle: "Make room for big adventures",
    editorialDescription: "Discover ideas for creative afternoons, playful learning, and everyday fun.",
    closingTitle: "Let the next adventure begin",
    closingDescription: "Explore playful picks made for little moments and big imaginations.",
  },
  fitness: {
    catalogDescription: "Explore practical essentials for home workouts and training days.",
    editorialTitle: "Make space for your next move",
    editorialDescription: "Find inspiration for building a routine that works for your space and your goals.",
    closingTitle: "One step at a time",
    closingDescription: "Explore fitness essentials and find a good fit for your next workout.",
  },
};

export function getDefaultLandingSections(variant: LandingVariant): LandingSection[] {
  const content = categorySectionCopy[variant];
  const artwork = categoryLandingPages[variant].guideImage;

  return defaultLandingSections.map((section) => {
    const sectionWithArtwork = { ...section, image: artwork };
    if (section.id === "catalog") {
      return { ...sectionWithArtwork, description: content.catalogDescription };
    }
    if (section.id === "guide") {
      return {
        ...sectionWithArtwork,
        eyebrow: categoryLandingPages[variant].guideEyebrow,
        title: categoryLandingPages[variant].guideTitle,
        description: categoryLandingPages[variant].guideDescription,
        image: artwork,
      };
    }
    if (section.id === "editorial-spotlight") {
      return {
        ...sectionWithArtwork,
        title: content.editorialTitle,
        description: content.editorialDescription,
        image: artwork,
      };
    }
    if (section.id === "start-exploring") {
      return {
        ...sectionWithArtwork,
        title: content.closingTitle,
        description: content.closingDescription,
      };
    }
    return sectionWithArtwork;
  });
}

export function getLandingVariantForCategory(slug?: string): LandingVariant | undefined {
  if (slug === "kids" || slug === "kid-zone" || slug === "kids-zone") return "kids";
  if (slug === "gaming" || slug === "sports" || slug === "fitness") return slug;
  return undefined;
}
