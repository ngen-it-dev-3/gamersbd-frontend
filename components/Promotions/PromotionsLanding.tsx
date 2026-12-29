// components/OffersHub/OffersHubPage.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  X,
} from "lucide-react";

/* ---------------------------------- types --------------------------------- */

type Zone = "Sports" | "Gym" | "Kids" | "Gaming";
type OfferType =
  | "Promo"
  | "Coupon"
  | "Buy & get free"
  | "Stock clearance"
  | "Festival"
  | "Flash deal"
  | "Bundle";

type Offer = {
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

/* ---------------------------------- theme --------------------------------- */

type ZonePalette = {
  accent: string;
  cardBg: string;
  sectionBg: string;
  chipText: string;
  softText: string;
};

const ZONE_DARK: Record<Zone, ZonePalette> = {
  Sports: { accent: "#34d27b", cardBg: "#14301f", sectionBg: "#0d1a12", chipText: "#111111", softText: "#cfcfcf" },
  Gym: { accent: "#ff7a3d", cardBg: "#33190d", sectionBg: "#1c110b", chipText: "#111111", softText: "#cfcfcf" },
  Kids: { accent: "#f5b800", cardBg: "#332a0e", sectionBg: "#1c180a", chipText: "#111111", softText: "#cfcfcf" },
  Gaming: { accent: "#b197fc", cardBg: "#241c40", sectionBg: "#130f22", chipText: "#111111", softText: "#cfcfcf" },
};

const ZONE_LIGHT: Record<Zone, ZonePalette> = {
  Sports: { accent: "#15803d", cardBg: "#ffffff", sectionBg: "#f0fdf4", chipText: "#ffffff", softText: "#4b5563" },
  Gym: { accent: "#c2410c", cardBg: "#ffffff", sectionBg: "#fff7ed", chipText: "#ffffff", softText: "#4b5563" },
  Kids: { accent: "#a16207", cardBg: "#ffffff", sectionBg: "#fefce8", chipText: "#ffffff", softText: "#4b5563" },
  Gaming: { accent: "#6d28d9", cardBg: "#ffffff", sectionBg: "#f5f3ff", chipText: "#ffffff", softText: "#4b5563" },
};

const getZonePalette = (zone: Zone, dark: boolean): ZonePalette =>
  dark ? ZONE_DARK[zone] : ZONE_LIGHT[zone];

/* ---------------------------------- data ---------------------------------- */

const OFFERS: Offer[] = [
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

const OFFER_TYPE_LABELS: Array<{ key: "All" | OfferType; label: string }> = [
  { key: "All", label: "All" },
  { key: "Promo", label: "Promo" },
  { key: "Coupon", label: "Coupon" },
  { key: "Buy & get free", label: "Buy & get free" },
  { key: "Stock clearance", label: "Stock clearance" },
  { key: "Festival", label: "Festival" },
  { key: "Flash deal", label: "Flash deal" },
  { key: "Bundle", label: "Bundle" },
];

const ZONES: Array<"All zones" | Zone> = ["All zones", "Sports", "Gym", "Kids", "Gaming"];

const ZONE_SECTIONS: Array<{ zone: Zone; code: string; description: string }> = [
  { zone: "Sports", code: "ZONE 01", description: "Cricket, football, badminton and outdoor gear." },
  { zone: "Gym", code: "ZONE 02", description: "Weights, mats, bands and training accessories." },
  { zone: "Kids", code: "ZONE 03", description: "Toys, ride-ons, puzzles and learning kits." },
  { zone: "Gaming", code: "ZONE 04", description: "Controllers, headsets, chairs and game keys." },
];

/* ------------------------------ Copy helper ------------------------------- */

async function copyText(text: string): Promise<boolean> {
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

/* ------------------------------ OfferCard --------------------------------- */

type CardVariant = "default" | "clearance" | "coupon" | "arch" | "cut" | "large";

function OfferCard({
  offer,
  variant,
  dark,
}: {
  offer: Offer;
  variant: CardVariant;
  dark: boolean;
}) {
  const z = getZonePalette(offer.zone, dark);
  const isClearance = offer.stockLeft != null;
  const isCoupon = !!offer.code;
  const isEnding = !!offer.endsIn;
  const isLarge = variant === "large";

  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!offer.code) return;
    const ok = await copyText(offer.code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const shellSize: Record<CardVariant, string> = {
    default: "w-[270px] rounded-[20px]",
    clearance: "w-[250px] rounded-[6px]",
    coupon: "w-[320px] rounded-[14px]",
    arch: "w-[260px] rounded-[130px_130px_20px_20px]",
    cut: "w-[340px] rounded-[20px_60px_20px_20px]",
    large: "w-[440px] rounded-[28px]",
  };

  const innerPad: Record<CardVariant, string> = {
    default: "p-[22px]",
    clearance: "px-5 pb-5 pt-[18px]",
    coupon: "px-[26px] py-[22px]",
    arch: "px-[30px] pb-[22px] pt-[58px]",
    cut: "p-[22px]",
    large: "p-[28px]",
  };

  const bigSize = isLarge
    ? "text-[72px]"
    : offer.big.length > 5
      ? "text-[52px]"
      : variant === "clearance"
        ? "text-[56px]"
        : "text-[64px]";

  const titleColor = dark ? "#f5f5f5" : "#0f172a";
  const mutedLine = dark ? "#d6d6d6" : "#475569";

  return (
    <article
      className={`relative h-[340px] flex-none snap-start overflow-hidden font-sans flex flex-col ${shellSize[variant]}`}
      style={{
        backgroundColor: z.cardBg,
        border: variant === "default" ? `2px solid ${z.accent}` : "0",
        boxShadow: dark ? "none" : "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
      }}
    >
      {variant === "clearance" && (
        <div
          aria-hidden="true"
          className="h-4 flex-none"
          style={{
            background: `repeating-linear-gradient(-45deg, ${z.accent} 0px, ${z.accent} 12px, ${dark ? "#121212" : "#1f2937"
              } 12px, ${dark ? "#121212" : "#1f2937"} 24px)`,
          }}
        />
      )}

      {isCoupon && (
        <>
          <div
            aria-hidden="true"
            className="absolute -left-[14px] top-[250px] h-7 w-7 rounded-full"
            style={{ backgroundColor: dark ? "#121212" : "#f8fafc" }}
          />
          <div
            aria-hidden="true"
            className="absolute -right-[14px] top-[250px] h-7 w-7 rounded-full"
            style={{ backgroundColor: dark ? "#121212" : "#f8fafc" }}
          />
        </>
      )}

      <div className={`flex min-h-0 flex-1 flex-col gap-2 ${innerPad[variant]}`}>
        <div className="flex items-center justify-between gap-2">
          <span
            className="whitespace-nowrap rounded-full px-2.5 py-[5px] text-[11px] font-bold uppercase tracking-[0.06em]"
            style={{ backgroundColor: z.accent, color: z.chipText }}
          >
            {offer.type}
          </span>
          <span className="whitespace-nowrap text-xs font-semibold" style={{ color: z.accent }}>
            {offer.zone}
          </span>
        </div>

        <div
          className={`mt-2 font-['Space_Grotesk'] font-bold leading-none ${bigSize}`}
          style={{ color: z.accent }}
        >
          {offer.big}
        </div>

        <h3 className="mt-1 text-[17px] font-semibold leading-[1.3]" style={{ color: titleColor }}>
          {offer.title}
        </h3>

        <p className="m-0 text-[13px] leading-[1.45]" style={{ color: z.softText }}>
          {offer.description}
        </p>

        <div className="flex-1" />

        {isEnding && (
          <div className="flex items-center gap-2 text-[13px]" style={{ color: mutedLine }}>
            <Clock className="h-4 w-4" />
            Ends in{" "}
            <strong className="font-['Space_Grotesk'] text-base" style={{ color: z.accent }}>
              {offer.endsIn}
            </strong>
          </div>
        )}

        {isClearance && (
          <div className="flex flex-col gap-1.5">
            <div className="text-xs" style={{ color: mutedLine }}>
              Only <strong style={{ color: z.accent }}>{offer.stockLeft}%</strong> stock left
            </div>
            <div
              className="h-2 overflow-hidden rounded-full"
              style={{ backgroundColor: dark ? "#121212" : "#e5e7eb" }}
            >
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${offer.stockLeft}%`, backgroundColor: z.accent }}
              />
            </div>
          </div>
        )}

        {isCoupon && (
          <div
            className="flex items-center gap-2 border-t-[1.5px] border-dashed pt-2.5"
            style={{ borderColor: dark ? "#4a4a4a" : "#cbd5e1" }}
          >
            <div
              className="flex-1 rounded-[10px] border-[1.5px] border-dashed px-3 py-2.5 font-['Space_Grotesk'] text-base font-bold tracking-[0.08em]"
              style={{
                borderColor: z.accent,
                color: titleColor,
                backgroundColor: dark ? "transparent" : "#f8fafc",
              }}
            >
              {offer.code}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? `Copied ${offer.code}` : `Copy code ${offer.code}`}
              className="inline-flex h-11 min-w-[74px] items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-bold transition active:scale-95"
              style={{ backgroundColor: z.accent, color: z.chipText }}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy</span>
              )}
            </button>
          </div>
        )}

        <Link
          href={`/offers/${offer.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex min-h-8 items-center text-sm font-semibold no-underline transition hover:opacity-80"
          style={{ color: z.accent }}
        >
          Shop the offer →
        </Link>
      </div>
    </article>
  );
}

/* --------------------------- Horizontal Slider ---------------------------- */

function CardSlider({
  children,
  dark,
}: {
  children: React.ReactNode;
  dark: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.8, 320), behavior: "smooth" });
  };

  const arrowBase =
    "absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95";

  return (
    <div className="group/slider relative">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth pb-2.5 pl-0 pr-7 pt-1 [scroll-snap-type:x_mandatory]"
      >
        {children}
      </div>

      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => scrollBy(-1)}
        disabled={!canLeft}
        className={`${arrowBase} left-2 opacity-0 group-hover/slider:opacity-100 ${canLeft ? "" : "pointer-events-none !opacity-0"
          }`}
        style={{
          backgroundColor: dark ? "rgba(0,0,0,0.65)" : "rgba(255,255,255,0.95)",
          borderColor: dark ? "rgba(255,255,255,0.2)" : "#d1d5db",
          color: dark ? "#ffffff" : "#111827",
        }}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => scrollBy(1)}
        disabled={!canRight}
        className={`${arrowBase} right-2 opacity-0 group-hover/slider:opacity-100 ${canRight ? "" : "pointer-events-none !opacity-0"
          }`}
        style={{
          backgroundColor: dark ? "rgba(0,0,0,0.65)" : "rgba(255,255,255,0.95)",
          borderColor: dark ? "rgba(255,255,255,0.2)" : "#d1d5db",
          color: dark ? "#ffffff" : "#111827",
        }}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

/* ------------------------------- main page -------------------------------- */

export default function OffersHubPage() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"featured" | "discount" | "ending">("featured");
  const [offerType, setOfferType] = useState<"All" | OfferType>("All");
  const [zone, setZone] = useState<"All zones" | Zone>("All zones");
  const [dark, setDark] = useState(false);
  const [couponCopied, setCouponCopied] = useState(false);

  useEffect(() => {
    const sync = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark" ||
        document.documentElement.classList.contains("dark") ||
        document.documentElement.classList.contains("dark-theme");
      setDark(isDark);
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true });
    return () => obs.disconnect();
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: OFFERS.length };
    OFFER_TYPE_LABELS.forEach(({ key }) => {
      if (key === "All") return;
      c[key] = OFFERS.filter((o) => o.type === key).length;
    });
    return c;
  }, []);

  const filtered = useMemo(() => {
    let list = OFFERS.filter((o) => {
      const matchType = offerType === "All" || o.type === offerType;
      const matchZone = zone === "All zones" || o.zone === zone;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q) ||
        (o.code ?? "").toLowerCase().includes(q) ||
        o.zone.toLowerCase().includes(q);
      return matchType && matchZone && matchQuery;
    });

    if (sort === "discount") {
      list = [...list].sort((a, b) => parseInt(b.big) - parseInt(a.big));
    } else if (sort === "ending") {
      list = [...list].sort((a, b) => (b.endsIn ? 1 : 0) - (a.endsIn ? 1 : 0));
    }
    return list;
  }, [query, sort, offerType, zone]);

  const endingSoon = useMemo(() => OFFERS.filter((o) => o.featured), []);
  const isFiltering = offerType !== "All" || zone !== "All zones" || query.trim() !== "";

  const T = {
    pageBg: dark ? "#0a0a0b" : "#ffffff",
    pageText: dark ? "#f5f5f5" : "#111827",
    cardBg: dark ? "#1c1c1c" : "#ffffff",
    cardBorder: dark ? "#2e2e2e" : "#e5e7eb",
    subBg: dark ? "#1a1a1a" : "#f8fafc",
    chipBg: dark ? "#1c1c1c" : "#ffffff",
    chipBorder: dark ? "#333333" : "#d1d5db",
    chipText: dark ? "#e6e6e6" : "#1f2937",
    chipActiveBg: dark ? "#f5f5f5" : "#111827",
    chipActiveText: dark ? "#111111" : "#ffffff",
    inputBg: dark ? "#1c1c1c" : "#ffffff",
    inputBorder: dark ? "#333333" : "#d1d5db",
    inputText: dark ? "#f5f5f5" : "#111827",
    muted: dark ? "#bdbdbd" : "#4b5563",
    subtle: dark ? "#8f8f8f" : "#6b7280",
    filterBorder: dark ? "#262626" : "#e5e7eb",
  };

  return (
    <main
      data-dc-tpl="25"
      className="mx-auto flex max-w-[1320px] flex-col gap-9 px-6 pb-20 pt-9 transition-colors duration-300"
      style={{ backgroundColor: T.pageBg, color: T.pageText }}
    >
      {/* hero */}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-[720px]">
          <div className="text-[13px] font-bold tracking-[0.16em]" style={{ color: dark ? "#ffc93c" : "#b45309" }}>
            OFFERS HUB
          </div>
          <h1 className="mt-2 font-['Space_Grotesk'] text-[56px] font-bold leading-[1.02]">
            Every deal, every zone.
          </h1>
          <p className="mt-3 text-[17px] leading-normal" style={{ color: T.muted }}>
            Promos, coupons, buy-and-get-free, stock clearance and festival offers from Sports, Gym, Kids and Gaming — in one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="rounded-2xl border px-[18px] py-3" style={{ backgroundColor: T.cardBg, borderColor: T.cardBorder }}>
            <div className="font-['Space_Grotesk'] text-[28px] font-bold">{OFFERS.length}</div>
            <div className="text-xs" style={{ color: T.muted }}>live offers</div>
          </div>
          <div className="rounded-2xl border px-[18px] py-3" style={{ backgroundColor: T.cardBg, borderColor: T.cardBorder }}>
            <div className="font-['Space_Grotesk'] text-[28px] font-bold">6</div>
            <div className="text-xs" style={{ color: T.muted }}>ending in 48h</div>
          </div>
        </div>
      </div>

      {/* featured row */}
      <div className="flex flex-wrap gap-5">
        <div
          className="relative box-border flex min-h-[440px] flex-[7_1_520px] flex-col gap-4 overflow-hidden rounded-[28px] p-10"
          style={{ backgroundColor: T.cardBg, border: `1px solid ${T.cardBorder}` }}
        >
          <div
            aria-hidden="true"
            className="absolute -bottom-16 -right-4 select-none font-['Space_Grotesk'] text-[240px] font-bold leading-none text-transparent"
            style={{ WebkitTextStroke: `2px ${dark ? "#262626" : "#e5e7eb"}` }}
          >
            2027
          </div>

          <span
            className="relative self-start rounded-full px-3 py-1.5 text-xs font-bold tracking-[0.08em]"
            style={{
              backgroundColor: dark ? "#f5f5f5" : "#111827",
              color: dark ? "#111111" : "#ffffff",
            }}
          >
            FESTIVAL OFFER
          </span>

          <h2 className="relative m-0 max-w-[560px] font-['Space_Grotesk'] text-[64px] font-bold leading-none">
            New Year 2027 Sale
          </h2>

          <p className="relative m-0 max-w-[480px] text-lg leading-normal" style={{ color: T.muted }}>
            Up to 30% off across all four zones. [Start date – End date]
          </p>

          <div className="flex-1" />

          <div className="relative flex flex-wrap gap-2.5">
            <Link
              href="/offers/zone/sports"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold no-underline transition hover:brightness-110"
              style={{ backgroundColor: "#14301f", color: "#34d27b" }}
            >
              Sports
            </Link>
            <Link
              href="/offers/zone/gym"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold no-underline transition hover:brightness-110"
              style={{ backgroundColor: "#33190d", color: "#ff7a3d" }}
            >
              Gym
            </Link>
            <Link
              href="/offers/zone/kids"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold no-underline transition hover:brightness-110"
              style={{ backgroundColor: "#332a0e", color: "#ffc93c" }}
            >
              Kids
            </Link>
            <Link
              href="/offers/zone/gaming"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold no-underline transition hover:brightness-110"
              style={{ backgroundColor: "#241c40", color: "#b197fc" }}
            >
              Gaming
            </Link>
            <Link
              href="/offers/all"
              className="ml-auto inline-flex h-12 items-center rounded-[14px] px-[22px] text-[15px] font-bold no-underline shadow-sm transition hover:brightness-110 active:scale-[0.98]"
              style={{ backgroundColor: dark ? "#f5f5f5" : "#ffc93c", color: "#111111" }}
            >
              Shop the sale →
            </Link>
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-[5_1_360px] flex-col gap-5">
          {/* Flash deal */}
          <div
            className="flex flex-1 flex-col gap-2.5 box-border rounded-3xl p-[26px]"
            style={{
              backgroundColor: dark ? "#241c40" : "#f5f3ff",
              border: `2px solid ${dark ? "#b197fc" : "#c4b5fd"}`,
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="rounded-full px-2.5 py-[5px] text-[11px] font-bold tracking-[0.08em]"
                style={{
                  backgroundColor: dark ? "#b197fc" : "#6d28d9",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                FLASH DEAL
              </span>
              <span className="text-[13px] font-semibold" style={{ color: dark ? "#b197fc" : "#6d28d9" }}>
                Gaming Zone
              </span>
            </div>
            <div
              className="font-['Space_Grotesk'] text-[30px] font-bold leading-[1.1]"
              style={{ color: dark ? "#f5f5f5" : "#111827" }}
            >
              Wireless controllers <span style={{ color: dark ? "#b197fc" : "#6d28d9" }}>−18%</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px]" style={{ color: dark ? "#cfc6f2" : "#5b21b6" }}>
                Ends in
              </span>
              {["05", "42", "10"].map((v, i) => (
                <span key={i} className="contents">
                  <span
                    className="rounded-[10px] px-2.5 py-2 font-['Space_Grotesk'] text-[22px] font-bold"
                    style={{
                      backgroundColor: dark ? "#130f22" : "#ede9fe",
                      color: dark ? "#f5f5f5" : "#4c1d95",
                    }}
                  >
                    {v}
                  </span>
                  {i < 2 && (
                    <span aria-hidden="true" style={{ color: dark ? "#f5f5f5" : "#6d28d9" }}>
                      :
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Coupon of the day */}
          <div
            className="relative flex flex-1 flex-col gap-3 box-border rounded-[18px] p-[26px]"
            style={{ backgroundColor: dark ? "#332a0e" : "#fefce8" }}
          >
            <div
              aria-hidden="true"
              className="absolute -left-[14px] top-1/2 -mt-[14px] h-7 w-7 rounded-full"
              style={{ backgroundColor: T.pageBg }}
            />
            <div
              aria-hidden="true"
              className="absolute -right-[14px] top-1/2 -mt-[14px] h-7 w-7 rounded-full"
              style={{ backgroundColor: T.pageBg }}
            />
            <div className="flex items-center justify-between">
              <span
                className="rounded-full px-2.5 py-[5px] text-[11px] font-bold tracking-[0.08em]"
                style={{
                  backgroundColor: dark ? "#ffc93c" : "#a16207",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                COUPON OF THE DAY
              </span>
              <span className="text-[13px] font-semibold" style={{ color: dark ? "#ffc93c" : "#a16207" }}>
                Kids Zone
              </span>
            </div>
            <div
              className="font-['Space_Grotesk'] text-[26px] font-bold leading-[1.15]"
              style={{ color: dark ? "#f5f5f5" : "#111827" }}
            >
              12% off your first kids order
            </div>
            <div className="flex items-center gap-2.5">
              <div
                className="flex-1 rounded-xl border-[1.5px] border-dashed px-3.5 py-[11px] font-['Space_Grotesk'] text-lg font-bold tracking-[0.1em]"
                style={{
                  borderColor: dark ? "#ffc93c" : "#a16207",
                  color: dark ? "#f5f5f5" : "#111827",
                  backgroundColor: dark ? "transparent" : "#ffffff",
                }}
              >
                PLAY12
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await copyText("PLAY12");
                  if (ok) {
                    setCouponCopied(true);
                    window.setTimeout(() => setCouponCopied(false), 1800);
                  }
                }}
                className="inline-flex h-12 min-w-[86px] items-center justify-center gap-1.5 rounded-xl px-[18px] text-sm font-bold transition active:scale-95"
                style={{
                  backgroundColor: dark ? "#ffc93c" : "#a16207",
                  color: dark ? "#111111" : "#ffffff",
                }}
              >
                {couponCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied</span>
                  </>
                ) : (
                  "Copy"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* filters */}
      <div
        className="sticky top-0 z-[5] flex flex-col gap-3.5 rounded-3xl border-b px-5 py-4 backdrop-blur-md"
        style={{
          backgroundColor: dark ? "rgba(18,18,18,0.95)" : "rgba(255,255,255,0.95)",
          borderColor: T.filterBorder,
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <label
            className="flex h-[52px] flex-[1_1_320px] items-center gap-2.5 rounded-[14px] border px-4 transition focus-within:border-[#ffc93c]"
            style={{ backgroundColor: T.inputBg, borderColor: T.inputBorder }}
          >
            <Search className="h-5 w-5" style={{ color: dark ? "#BDBDBD" : "#6b7280" }} />
            <span className="sr-only">Search offers</span>
            <input
              type="search"
              placeholder="Search offers, products or coupon codes…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent font-sans text-base outline-none"
              style={{ color: T.inputText }}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="rounded-full p-1 transition hover:opacity-70"
                style={{ color: T.subtle }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <label
            className="flex h-[52px] items-center gap-2.5 rounded-[14px] border px-3.5 text-sm"
            style={{ backgroundColor: T.inputBg, borderColor: T.inputBorder, color: T.muted }}
          >
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "featured" | "discount" | "ending")}
              className="h-11 cursor-pointer border-0 bg-transparent font-sans text-[15px] font-semibold outline-none"
              style={{ color: T.inputText }}
            >
              <option value="featured">Featured</option>
              <option value="discount">Biggest discount</option>
              <option value="ending">Ending soonest</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSort("featured");
              setOfferType("All");
              setZone("All zones");
            }}
            className="h-[52px] rounded-[14px] border px-[18px] text-sm font-semibold transition hover:opacity-80"
            style={{ backgroundColor: "transparent", borderColor: T.inputBorder, color: T.inputText }}
          >
            Reset
          </button>
        </div>

        {/* offer type chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-[92px] text-xs font-bold tracking-[0.12em]" style={{ color: T.subtle }}>
            OFFER TYPE
          </span>
          {OFFER_TYPE_LABELS.map(({ key, label }) => {
            const active = offerType === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setOfferType(key)}
                className="h-11 rounded-full px-4 text-sm font-semibold transition active:scale-95"
                style={
                  active
                    ? { backgroundColor: T.chipActiveBg, border: `1px solid ${T.chipActiveBg}`, color: T.chipActiveText }
                    : { backgroundColor: T.chipBg, border: `1px solid ${T.chipBorder}`, color: T.chipText }
                }
              >
                {label} <span style={{ opacity: 0.7 }}>{counts[key]}</span>
              </button>
            );
          })}
        </div>

        {/* zone chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-[92px] text-xs font-bold tracking-[0.12em]" style={{ color: T.subtle }}>
            ZONE
          </span>
          {ZONES.map((z) => {
            const active = zone === z;
            const dot = z === "All zones" ? T.chipActiveText : getZonePalette(z as Zone, dark).accent;
            return (
              <button
                key={z}
                type="button"
                aria-pressed={active}
                onClick={() => setZone(z)}
                className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-95"
                style={
                  active
                    ? { backgroundColor: T.chipActiveBg, border: `1px solid ${T.chipActiveBg}`, color: T.chipActiveText }
                    : { backgroundColor: T.chipBg, border: `1px solid ${T.chipBorder}`, color: T.chipText }
                }
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: dot }} />
                {z}
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="-mt-4 text-sm" style={{ color: T.muted }}>
        Showing {filtered.length} of {OFFERS.length} offers
      </div>

      {/* ending soon */}
      {!isFiltering && (
        <section
          className="flex flex-col gap-[18px] rounded-[28px] py-7 pl-7 pr-0"
          style={{ backgroundColor: T.subBg }}
        >
          <div className="flex flex-wrap items-end justify-between gap-4 pr-7">
            <div>
              <div className="text-xs font-bold tracking-[0.14em]" style={{ color: dark ? "#f5f5f5" : "#a16207" }}>
                HURRY
              </div>
              <h2 className="mt-1 font-['Space_Grotesk'] text-[34px] leading-[1.1]">Ending soon</h2>
              <p className="mt-1.5 text-sm" style={{ color: T.muted }}>
                Flash deals and clearance that close within 48 hours.
              </p>
            </div>
            <Link
              href="/offers/all?filter=ending"
              className="inline-flex min-h-11 items-center text-sm font-semibold no-underline transition hover:opacity-80"
              style={{ color: dark ? "#f5f5f5" : "#111827" }}
            >
              See all {endingSoon.length} →
            </Link>
          </div>

          <CardSlider dark={dark}>
            {endingSoon.map((offer) => {
              const isClearance = offer.stockLeft != null;
              return (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  variant={isClearance ? "clearance" : "default"}
                  dark={dark}
                />
              );
            })}
          </CardSlider>
        </section>
      )}

      {/* zone sections */}
      {!isFiltering &&
        ZONE_SECTIONS.map(({ zone: z, code, description }) => {
          const meta = getZonePalette(z, dark);
          const zoneOffers = OFFERS.filter((o) => o.zone === z && !o.featured);
          if (zoneOffers.length === 0) return null;

          return (
            <section
              key={z}
              className="flex flex-col gap-[18px] rounded-[28px] py-7 pl-7 pr-0"
              style={{ backgroundColor: meta.sectionBg }}
            >
              <div className="flex flex-wrap items-end justify-between gap-4 pr-7">
                <div>
                  <div className="text-xs font-bold tracking-[0.14em]" style={{ color: meta.accent }}>
                    {code}
                  </div>
                  <h2
                    className="mt-1 font-['Space_Grotesk'] text-[34px] leading-[1.1]"
                    style={{ color: dark ? "#f5f5f5" : "#111827" }}
                  >
                    {z} Zone
                  </h2>
                  <p className="mt-1.5 text-sm" style={{ color: dark ? "#bdbdbd" : "#4b5563" }}>
                    {description}
                  </p>
                </div>
                <Link
                  href={`/offers/zone/${z.toLowerCase()}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold no-underline transition hover:opacity-80"
                  style={{ color: meta.accent }}
                >
                  See all {zoneOffers.length} in {z} →
                </Link>
              </div>

              <CardSlider dark={dark}>
                {zoneOffers.map((offer) => {
                  const isCoupon = !!offer.code;
                  const isClearance = offer.stockLeft != null;
                  const isArch = offer.type === "Buy & get free";
                  const isLarge = offer.type === "Festival";
                  const isCut = offer.type === "Bundle";

                  const variant: CardVariant = isCoupon
                    ? "coupon"
                    : isClearance
                      ? "clearance"
                      : isArch
                        ? "arch"
                        : isLarge
                          ? "large"
                          : isCut
                            ? "cut"
                            : "default";

                  return <OfferCard key={offer.id} offer={offer} variant={variant} dark={dark} />;
                })}
              </CardSlider>
            </section>
          );
        })}

      {/* filtered grid */}
      {isFiltering && (
        <section className="flex flex-wrap gap-4">
          {filtered.map((offer) => {
            const isCoupon = !!offer.code;
            const isClearance = offer.stockLeft != null;
            const isArch = offer.type === "Buy & get free";
            const isLarge = offer.type === "Festival";
            const isCut = offer.type === "Bundle";

            const variant: CardVariant = isCoupon
              ? "coupon"
              : isClearance
                ? "clearance"
                : isArch
                  ? "arch"
                  : isLarge
                    ? "large"
                    : isCut
                      ? "cut"
                      : "default";

            return <OfferCard key={offer.id} offer={offer} variant={variant} dark={dark} />;
          })}
          {filtered.length === 0 && (
            <div className="text-sm" style={{ color: T.muted }}>
              No offers match your filters.
            </div>
          )}
        </section>
      )}
    </main>
  );
}