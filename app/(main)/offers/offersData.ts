// app/(main)/offers/offersData.ts

export type Zone = "Sports" | "Gym" | "Kids" | "Gaming";
export type OfferType =
  | "Promo"
  | "Coupon"
  | "Buy & get free"
  | "Stock clearance"
  | "Festival"
  | "Flash deal"
  | "Bundle";

export type Offer = {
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

export const ZONE_ACCENT: Record<Zone, { dark: string; light: string }> = {
  Sports: { dark: "#34d27b", light: "#15803d" },
  Gym: { dark: "#ff7a3d", light: "#c2410c" },
  Kids: { dark: "#ffc93c", light: "#a16207" },
  Gaming: { dark: "#b197fc", light: "#6d28d9" },
};

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}