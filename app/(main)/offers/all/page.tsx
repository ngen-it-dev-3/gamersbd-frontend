// app/(main)/offers/all/page.tsx
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ChevronLeft, Clock, Search, X } from "lucide-react";
import {
    OFFERS,
    ZONE_ACCENT,
    copyText,
    type Offer,
    type Zone,
} from "../offersData";

/* ----------------------------- Copy button -------------------------------- */

function CopyButton({
    code,
    accent,
    chipText,
}: {
    code: string;
    accent: string;
    chipText: string;
}) {
    const [copied, setCopied] = useState(false);
    return (
        <button
            type="button"
            onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const ok = await copyText(code);
                if (ok) {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                }
            }}
            className="inline-flex h-11 min-w-[74px] items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-bold transition active:scale-95"
            style={{ backgroundColor: accent, color: chipText }}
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
    );
}

/* ------------------------------ Grid card --------------------------------- */

function GridOfferCard({ offer, dark }: { offer: Offer; dark: boolean }) {
    const accent = ZONE_ACCENT[offer.zone][dark ? "dark" : "light"];
    const cardBg = dark ? "#1c1c1c" : "#ffffff";
    const border = dark ? "#2e2e2e" : "#e5e7eb";
    const titleColor = dark ? "#f5f5f5" : "#0f172a";
    const muted = dark ? "#bdbdbd" : "#4b5563";
    const soft = dark ? "#cfcfcf" : "#4b5563";
    const chipText = dark ? "#111111" : "#ffffff";

    const isCoupon = !!offer.code;
    const isClearance = offer.stockLeft != null;
    const isEnding = !!offer.endsIn;

    return (
        <article
            className="flex h-full flex-col rounded-2xl p-5 transition hover:-translate-y-0.5"
            style={{
                backgroundColor: cardBg,
                border: `1px solid ${border}`,
                boxShadow: dark
                    ? "none"
                    : "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
            }}
        >
            <div className="flex items-center justify-between gap-2">
                <span
                    className="rounded-full px-2.5 py-[5px] text-[11px] font-bold uppercase tracking-[0.06em]"
                    style={{ backgroundColor: accent, color: chipText }}
                >
                    {offer.type}
                </span>
                <span className="text-xs font-semibold" style={{ color: accent }}>
                    {offer.zone}
                </span>
            </div>

            <div
                className="mt-3 font-['Space_Grotesk'] text-[44px] font-bold leading-none"
                style={{ color: accent }}
            >
                {offer.big}
            </div>

            <h3
                className="mt-2 text-base font-semibold leading-snug"
                style={{ color: titleColor }}
            >
                {offer.title}
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed" style={{ color: soft }}>
                {offer.description}
            </p>

            <div className="flex-1" />

            {isEnding && (
                <div
                    className="mt-3 flex items-center gap-1.5 text-xs"
                    style={{ color: muted }}
                >
                    <Clock className="h-3.5 w-3.5" />
                    Ends in{" "}
                    <strong
                        className="font-['Space_Grotesk'] text-sm"
                        style={{ color: accent }}
                    >
                        {offer.endsIn}
                    </strong>
                </div>
            )}

            {isClearance && (
                <div className="mt-3">
                    <div className="text-xs" style={{ color: muted }}>
                        Only <strong style={{ color: accent }}>{offer.stockLeft}%</strong>{" "}
                        stock left
                    </div>
                    <div
                        className="mt-1 h-2 overflow-hidden rounded-full"
                        style={{ backgroundColor: dark ? "#121212" : "#e5e7eb" }}
                    >
                        <div
                            className="h-2 rounded-full"
                            style={{ width: `${offer.stockLeft}%`, backgroundColor: accent }}
                        />
                    </div>
                </div>
            )}

            {isCoupon && (
                <div
                    className="mt-3 flex items-center gap-2 border-t border-dashed pt-3"
                    style={{ borderColor: dark ? "#4a4a4a" : "#cbd5e1" }}
                >
                    <div
                        className="flex-1 truncate rounded-[10px] border border-dashed px-3 py-2 font-['Space_Grotesk'] text-sm font-bold tracking-[0.08em]"
                        style={{
                            borderColor: accent,
                            color: titleColor,
                            backgroundColor: dark ? "transparent" : "#f8fafc",
                        }}
                    >
                        {offer.code}
                    </div>
                    <CopyButton code={offer.code!} accent={accent} chipText={chipText} />
                </div>
            )}

            <Link
                href={`/offers/${offer.id}`}
                className="mt-3 inline-flex items-center text-sm font-semibold no-underline transition hover:opacity-80"
                style={{ color: accent }}
            >
                Shop the offer →
            </Link>
        </article>
    );
}

/* ------------------------------ content ----------------------------------- */

export function AllOffersContent({ initialZone }: { initialZone?: string }) {
    const searchParams = useSearchParams();
    const [dark, setDark] = useState(false);
    const [query, setQuery] = useState("");

    const [zone, setZone] = useState<"All" | Zone>(() => {
        const fromProp = initialZone?.toLowerCase();
        const fromQuery = searchParams.get("zone")?.toLowerCase();
        const map: Record<string, Zone> = {
            sports: "Sports",
            gym: "Gym",
            kids: "Kids",
            gaming: "Gaming",
        };
        return map[fromProp ?? ""] ?? map[fromQuery ?? ""] ?? "All";
    });

    const [sort, setSort] = useState<"featured" | "discount" | "ending">(() =>
        searchParams.get("filter") === "ending" ? "ending" : "featured"
    );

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

    const filtered = useMemo(() => {
        let list = OFFERS.filter((o) => {
            const matchZone = zone === "All" || o.zone === zone;
            const q = query.trim().toLowerCase();
            const matchQuery =
                !q ||
                o.title.toLowerCase().includes(q) ||
                o.description.toLowerCase().includes(q) ||
                (o.code ?? "").toLowerCase().includes(q) ||
                o.zone.toLowerCase().includes(q);
            return matchZone && matchQuery;
        });

        if (sort === "discount") {
            list = [...list].sort((a, b) => parseInt(b.big) - parseInt(a.big));
        } else if (sort === "ending") {
            list = [...list].sort((a, b) => (b.endsIn ? 1 : 0) - (a.endsIn ? 1 : 0));
        }
        return list;
    }, [zone, query, sort]);

    const T = {
        pageBg: dark ? "#0a0a0b" : "#ffffff",
        pageText: dark ? "#f5f5f5" : "#111827",
        inputBg: dark ? "#1c1c1c" : "#ffffff",
        inputBorder: dark ? "#333333" : "#d1d5db",
        inputText: dark ? "#f5f5f5" : "#111827",
        muted: dark ? "#bdbdbd" : "#4b5563",
        subtle: dark ? "#8f8f8f" : "#6b7280",
        chipBg: dark ? "#1c1c1c" : "#ffffff",
        chipBorder: dark ? "#333333" : "#d1d5db",
        chipText: dark ? "#e6e6e6" : "#1f2937",
        chipActiveBg: dark ? "#f5f5f5" : "#111827",
        chipActiveText: dark ? "#111111" : "#ffffff",
    };

    return (
        <main
            className="mx-auto flex max-w-[1320px] flex-col gap-8 px-6 pb-20 pt-9 transition-colors duration-300"
            style={{ backgroundColor: T.pageBg, color: T.pageText }}
        >
            {/* header */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <Link
                        href="/promotions"
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em] no-underline transition hover:opacity-80"
                        style={{ color: T.subtle }}
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Back to Offers Hub
                    </Link>
                    <h1 className="mt-2 font-['Space_Grotesk'] text-[44px] font-bold leading-[1.05]">
                        {zone === "All" ? "All offers" : `${zone} Zone offers`}
                    </h1>
                    <p className="mt-2 text-[15px]" style={{ color: T.muted }}>
                        {zone === "All"
                            ? "Every live promo, coupon, clearance and festival deal in one place."
                            : `All live deals currently available in the ${zone} Zone.`}
                    </p>
                </div>

                <div
                    className="rounded-2xl border px-4 py-3"
                    style={{ backgroundColor: T.inputBg, borderColor: T.inputBorder }}
                >
                    <div className="font-['Space_Grotesk'] text-[26px] font-bold">
                        {filtered.length}
                    </div>
                    <div className="text-xs" style={{ color: T.muted }}>
                        offers
                    </div>
                </div>
            </div>

            {/* filters */}
            <div
                className="flex flex-wrap items-center gap-3 rounded-2xl border p-4"
                style={{ backgroundColor: T.inputBg, borderColor: T.inputBorder }}
            >
                <label
                    className="flex h-[48px] flex-[1_1_280px] items-center gap-2.5 rounded-xl border px-3.5"
                    style={{ backgroundColor: T.pageBg, borderColor: T.inputBorder }}
                >
                    <Search className="h-5 w-5" style={{ color: T.subtle }} />
                    <input
                        type="search"
                        placeholder="Search offers or coupon codes…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
                        style={{ color: T.inputText }}
                    />
                    {query && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setQuery("")}
                            className="p-1"
                            style={{ color: T.subtle }}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </label>

                <label
                    className="flex h-[48px] items-center gap-2 rounded-xl border px-3 text-sm"
                    style={{
                        backgroundColor: T.pageBg,
                        borderColor: T.inputBorder,
                        color: T.muted,
                    }}
                >
                    Sort
                    <select
                        value={sort}
                        onChange={(e) =>
                            setSort(e.target.value as "featured" | "discount" | "ending")
                        }
                        className="h-10 border-0 bg-transparent text-sm font-semibold outline-none"
                        style={{ color: T.inputText }}
                    >
                        <option value="featured">Featured</option>
                        <option value="discount">Biggest discount</option>
                        <option value="ending">Ending soonest</option>
                    </select>
                </label>
            </div>

            {/* zone tabs */}
            <div className="flex flex-wrap items-center gap-2">
                {(["All", "Sports", "Gym", "Kids", "Gaming"] as const).map((z) => {
                    const active = zone === z;
                    const dot =
                        z === "All"
                            ? T.chipActiveText
                            : ZONE_ACCENT[z as Zone][dark ? "dark" : "light"];
                    return (
                        <button
                            key={z}
                            type="button"
                            onClick={() => setZone(z)}
                            className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-95"
                            style={
                                active
                                    ? {
                                        backgroundColor: T.chipActiveBg,
                                        border: `1px solid ${T.chipActiveBg}`,
                                        color: T.chipActiveText,
                                    }
                                    : {
                                        backgroundColor: T.chipBg,
                                        border: `1px solid ${T.chipBorder}`,
                                        color: T.chipText,
                                    }
                            }
                        >
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ background: dot }}
                            />
                            {z === "All" ? "All zones" : z}
                        </button>
                    );
                })}
            </div>

            {/* grid */}
            {filtered.length === 0 ? (
                <div
                    className="rounded-2xl border border-dashed p-10 text-center text-sm"
                    style={{ borderColor: T.inputBorder, color: T.muted }}
                >
                    No offers match your filters.
                </div>
            ) : (
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((offer) => (
                        <GridOfferCard key={offer.id} offer={offer} dark={dark} />
                    ))}
                </section>
            )}
        </main>
    );
}

export default function AllOffersPage() {
    return (
        <Suspense fallback={null}>
            <AllOffersContent />
        </Suspense>
    );
}