export type Zone = "Sports" | "Gym" | "Kids" | "Gaming";
export type OfferType =
  | "Promo"
  | "Coupon"
  | "Buy & get free"
  | "Stock clearance"
  | "Festival"
  | "Flash deal"
  | "Bundle";
export type SortOption = "featured" | "discount" | "ending";
export type CardVariant = "default" | "clearance" | "coupon" | "arch" | "cut" | "large";
export type ZoneFilter = "All zones" | Zone;
export type OfferTypeFilter = "All" | OfferType;

export interface Offer {
  id: string;
  type: OfferType;
  zone: Zone;
  big: string;
  title: string;
  description: string;
  code?: string;
  endsIn?: string;
  stockLeft?: number;
  featured?: boolean;
}

export interface ZonePalette {
  accent: string;
  cardBg: string;
  sectionBg: string;
  chipText: string;
  softText: string;
}

export interface PageTheme {
  pageBg: string;
  pageText: string;
  cardBg: string;
  cardBorder: string;
  subBg: string;
  chipBg: string;
  chipBorder: string;
  chipText: string;
  chipActiveBg: string;
  chipActiveText: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  muted: string;
  subtle: string;
  filterBorder: string;
}

export const ZONE_DARK: Record<Zone, ZonePalette> = {
  Sports: { accent: "#34d27b", cardBg: "#14301f", sectionBg: "#0d1a12", chipText: "#111111", softText: "#cfcfcf" },
  Gym: { accent: "#ff7a3d", cardBg: "#33190d", sectionBg: "#1c110b", chipText: "#111111", softText: "#cfcfcf" },
  Kids: { accent: "#f5b800", cardBg: "#332a0e", sectionBg: "#1c180a", chipText: "#111111", softText: "#cfcfcf" },
  Gaming: { accent: "#b197fc", cardBg: "#241c40", sectionBg: "#130f22", chipText: "#111111", softText: "#cfcfcf" },
};

export const ZONE_LIGHT: Record<Zone, ZonePalette> = {
  Sports: { accent: "#15803d", cardBg: "#ffffff", sectionBg: "#f0fdf4", chipText: "#ffffff", softText: "#4b5563" },
  Gym: { accent: "#c2410c", cardBg: "#ffffff", sectionBg: "#fff7ed", chipText: "#ffffff", softText: "#4b5563" },
  Kids: { accent: "#a16207", cardBg: "#ffffff", sectionBg: "#fefce8", chipText: "#ffffff", softText: "#4b5563" },
  Gaming: { accent: "#6d28d9", cardBg: "#ffffff", sectionBg: "#f5f3ff", chipText: "#ffffff", softText: "#4b5563" },
};

export const ZONE_ACCENT: Record<Zone, { dark: string; light: string }> = {
  Sports: { dark: ZONE_DARK.Sports.accent, light: ZONE_LIGHT.Sports.accent },
  Gym: { dark: ZONE_DARK.Gym.accent, light: ZONE_LIGHT.Gym.accent },
  Kids: { dark: ZONE_DARK.Kids.accent, light: ZONE_LIGHT.Kids.accent },
  Gaming: { dark: ZONE_DARK.Gaming.accent, light: ZONE_LIGHT.Gaming.accent },
};

export const getZonePalette = (zone: Zone, dark: boolean): ZonePalette =>
  dark ? ZONE_DARK[zone] : ZONE_LIGHT[zone];

export const resolveCardVariant = (offer: Offer): CardVariant => {
  if (offer.code) return "coupon";
  if (offer.stockLeft != null) return "clearance";
  if (offer.type === "Buy & get free") return "arch";
  if (offer.type === "Festival") return "large";
  if (offer.type === "Bundle") return "cut";
  return "default";
};

export const OFFERS: Offer[] = [
  { id: "gym-yoga", type: "Flash deal", zone: "Gym", big: "20%", title: "Yoga mats", description: "Ends tonight.", endsIn: "03h 15m", featured: true },
  { id: "gaming-controllers", type: "Flash deal", zone: "Gaming", big: "18%", title: "Wireless controllers", description: "PS and Xbox controllers, today only.", endsIn: "05h 42m", featured: true },
  { id: "sports-tt", type: "Flash deal", zone: "Sports", big: "20%", title: "Table tennis bats", description: "Today only.", endsIn: "05h 42m", featured: true },
  { id: "kids-rideon", type: "Stock clearance", zone: "Kids", big: "30%", title: "Ride-on cars", description: "Display and last-piece models.", stockLeft: 12, featured: true },
  { id: "gym-bands", type: "Stock clearance", zone: "Gym", big: "35%", title: "Resistance bands", description: "Older colours, same strength.", stockLeft: 25, featured: true },
  { id: "sports-jerseys-clear", type: "Stock clearance", zone: "Sports", big: "40%", title: "Last season jerseys", description: "Final sizes only.", stockLeft: 18, featured: true },
  { id: "sports-cricket", type: "Promo", zone: "Sports", big: "25%", title: "Cricket bats & pads", description: "Up to 25% off English and Kashmir willow bats." },
  { id: "sports-boots", type: "Coupon", zone: "Sports", big: "15%", title: "Football boots", description: "Extra 15% off any boots with this code.", code: "KICKOFF15" },
  { id: "sports-shuttle", type: "Buy & get free", zone: "Sports", big: "2+1", title: "Shuttlecock tubes", description: "Buy 2 tubes, the 3rd is free." },
  { id: "sports-jerseys", type: "Stock clearance", zone: "Sports", big: "40%", title: "Last season jerseys", description: "Final sizes only.", stockLeft: 18 },
  { id: "sports-tt-zone", type: "Flash deal", zone: "Sports", big: "20%", title: "Table tennis bats", description: "Today only.", endsIn: "05h 42m" },
  { id: "gym-dumbbells", type: "Promo", zone: "Gym", big: "30%", title: "Dumbbells & plates", description: "Up to 30% off rubber hex dumbbells." },
  { id: "gym-starter", type: "Bundle", zone: "Gym", big: "Save 15%", title: "Home gym starter kit", description: "Mat + resistance bands + shaker in one box." },
  { id: "gym-accessory", type: "Coupon", zone: "Gym", big: "10%", title: "Any gym accessory", description: "10% off belts, gloves and straps.", code: "LIFT10" },
  { id: "gym-yoga-zone", type: "Flash deal", zone: "Gym", big: "20%", title: "Yoga mats", description: "Ends tonight.", endsIn: "03h 15m" },
  { id: "gym-bands-zone", type: "Stock clearance", zone: "Gym", big: "35%", title: "Resistance bands", description: "Older colours, same strength.", stockLeft: 25 },
  { id: "kids-puzzles", type: "Buy & get free", zone: "Kids", big: "1+1", title: "Jigsaw puzzles", description: "Buy one, get one free." },
  { id: "kids-fest", type: "Festival", zone: "Kids", big: "Toy Fest", title: "Winter holiday toy fest", description: "Gifts for every age, up to 25% off plus free gift wrap." },
  { id: "kids-stem", type: "Promo", zone: "Kids", big: "20%", title: "STEM & science kits", description: "Up to 20% off learning kits." },
  { id: "kids-first", type: "Coupon", zone: "Kids", big: "12%", title: "First kids order", description: "12% off your first order in Kids Zone.", code: "PLAY12" },
  { id: "kids-rideon-zone", type: "Stock clearance", zone: "Kids", big: "30%", title: "Ride-on cars", description: "Display and last-piece models.", stockLeft: 12 },
  { id: "gaming-controllers-zone", type: "Flash deal", zone: "Gaming", big: "18%", title: "Wireless controllers", description: "PS and Xbox controllers, today only.", endsIn: "05h 42m" },
  { id: "gaming-bundle", type: "Bundle", zone: "Gaming", big: "Save 12%", title: "Headset + mouse pad", description: "Any headset, add a pad at bundle price." },
  { id: "gaming-keys", type: "Buy & get free", zone: "Gaming", big: "3 for 2", title: "Game & software keys", description: "Buy 2 digital keys, the 3rd is free." },
  { id: "gaming-chairs", type: "Coupon", zone: "Gaming", big: "8%", title: "Gaming chairs", description: "8% off any gaming chair.", code: "LEVELUP" },
  { id: "gaming-keyboards", type: "Stock clearance", zone: "Gaming", big: "25%", title: "Mechanical keyboards", description: "Last-gen switches, full warranty.", stockLeft: 30 },
];

export const OFFER_TYPE_LABELS: Array<{ key: OfferTypeFilter; label: string }> = [
  { key: "All", label: "All" },
  { key: "Promo", label: "Promo" },
  { key: "Coupon", label: "Coupon" },
  { key: "Buy & get free", label: "Buy & get free" },
  { key: "Stock clearance", label: "Stock clearance" },
  { key: "Festival", label: "Festival" },
  { key: "Flash deal", label: "Flash deal" },
  { key: "Bundle", label: "Bundle" },
];

export const ZONES: ZoneFilter[] = ["All zones", "Sports", "Gym", "Kids", "Gaming"];

export const ZONE_SECTIONS: Array<{ zone: Zone; code: string; description: string }> = [
  { zone: "Sports", code: "ZONE 01", description: "Cricket, football, badminton and outdoor gear." },
  { zone: "Gym", code: "ZONE 02", description: "Weights, mats, bands and training accessories." },
  { zone: "Kids", code: "ZONE 03", description: "Toys, ride-ons, puzzles and learning kits." },
  { zone: "Gaming", code: "ZONE 04", description: "Controllers, headsets, chairs and game keys." },
];

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const element = document.createElement("textarea");
    element.value = text;
    element.setAttribute("readonly", "");
    element.style.position = "fixed";
    element.style.opacity = "0";
    document.body.appendChild(element);
    element.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(element);
    return copied;
  } catch {
    return false;
  }
}
