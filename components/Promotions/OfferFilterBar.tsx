import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpDown, ChevronLeft, ChevronRight, MapPin, Search, X } from "lucide-react";
import { ZONES, type SortOption, type ZoneFilter } from "./types";

export type { SortOption } from "./types";

export interface OfferTypeTabItem {
    key: string;
    label: string;
}

export interface OfferFilterTheme {
    filterBorder: string;
    inputBg: string;
    inputBorder: string;
    inputText: string;
    muted: string;
    subtle: string;
    chipBg: string;
    chipBorder: string;
    chipText: string;
    chipActiveBg: string;
    chipActiveText: string;
}

export interface OfferFilterBarProps {
    dark?: boolean;
    theme: OfferFilterTheme;
    query: string;
    onQueryChange: (value: string) => void;
    sort: SortOption;
    onSortChange: (value: SortOption) => void;
    offerType: string;
    onOfferTypeChange: (key: string) => void;
    offerTypeLabels: OfferTypeTabItem[];
    counts: Record<string, number>;
    zone: ZoneFilter;
    onZoneChange: (value: ZoneFilter) => void;
    filteredCount: number;
    totalCount: number;
    className?: string;
}

export const OfferFilterBar: React.FC<OfferFilterBarProps> = ({
    dark = false,
    theme: T,
    query,
    onQueryChange,
    sort,
    onSortChange,
    offerType,
    onOfferTypeChange,
    offerTypeLabels,
    counts,
    zone,
    onZoneChange,
    className = "",
}) => {
    const tabsRef = useRef<HTMLDivElement | null>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollButtons = useCallback(() => {
        const el = tabsRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 2);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    }, []);

    useEffect(() => {
        updateScrollButtons();
        window.addEventListener("resize", updateScrollButtons);
        return () => window.removeEventListener("resize", updateScrollButtons);
    }, [updateScrollButtons, offerTypeLabels.length, counts]);

    const scrollTabs = (dir: "left" | "right") => {
        const el = tabsRef.current;
        if (!el) return;
        el.scrollBy({
            left: dir === "left" ? -180 : 180,
            behavior: "smooth",
        });
    };

    const barShadow = dark
        ? "0 10px 30px -10px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.05)"
        : "0 10px 28px -12px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.8)";

    return (
        <div
            className={`sticky top-3 z-[5] flex flex-col gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl transition-all duration-200 lg:flex-row lg:items-center lg:justify-between ${className}`}
            style={{
                backgroundColor: dark ? "rgba(20, 20, 23, 0.88)" : "rgba(255, 255, 255, 0.9)",
                borderColor: T.filterBorder,
                boxShadow: barShadow,
            }}
        >
            {/* Left side: zone selector + scrollable offer tabs + conditional arrows */}
            <div className="order-2 flex min-w-0 flex-1 items-center gap-1.5 lg:order-1">
                <label
                    className="group flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-all duration-150 focus-within:border-[#ffc93c] focus-within:ring-2 focus-within:ring-[#ffc93c]/25"
                    style={{
                        backgroundColor: dark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.03)",
                        borderColor: T.inputBorder,
                        color: T.inputText,
                    }}
                >
                    <MapPin
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: dark ? "#ffc93c" : "#d97706" }}
                    />
                    <span className="sr-only">Filter by zone</span>
                    <select
                        value={zone}
                        onChange={(event) => onZoneChange(event.target.value as ZoneFilter)}
                        className="h-full cursor-pointer border-0 bg-transparent font-sans text-xs font-semibold outline-none"
                        style={{ color: T.inputText }}
                    >
                        {ZONES.map((item) => (
                            <option
                                key={item}
                                value={item}
                                style={{
                                    backgroundColor: dark ? "#18181b" : "#ffffff",
                                    color: dark ? "#f4f4f5" : "#0f172a",
                                }}
                            >
                                {item}
                            </option>
                        ))}
                    </select>
                </label>

                <span
                    aria-hidden="true"
                    className="mx-0.5 h-5 w-px shrink-0"
                    style={{ backgroundColor: T.filterBorder }}
                />

                {canScrollLeft && (
                    <button
                        type="button"
                        aria-label="Scroll offer types left"
                        onClick={() => scrollTabs("left")}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border shadow-sm transition-all duration-150 hover:scale-105 active:scale-95"
                        style={{
                            backgroundColor: T.chipBg,
                            borderColor: T.chipBorder,
                            color: T.chipText,
                        }}
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                )}

                <div
                    ref={tabsRef}
                    onScroll={updateScrollButtons}
                    className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {offerTypeLabels.map(({ key, label }) => {
                        const active = offerType === key;
                        const unavailable = key !== "All" && (counts[key] ?? 0) === 0;
                        return (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={active}
                                disabled={unavailable}
                                title={unavailable ? "No current offers in this category" : undefined}
                                onClick={() => onOfferTypeChange(key)}
                                className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-all duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
                                style={
                                    active
                                        ? {
                                            backgroundColor: T.chipActiveBg,
                                            border: `1px solid ${T.chipActiveBg}`,
                                            color: T.chipActiveText,
                                            boxShadow: dark
                                                ? "0 4px 12px rgba(255, 255, 255, 0.12)"
                                                : "0 4px 12px rgba(15, 23, 42, 0.16)",
                                        }
                                        : {
                                            backgroundColor: T.chipBg,
                                            border: `1px solid ${T.chipBorder}`,
                                            color: T.chipText,
                                        }
                                }
                            >
                                <span>{label}</span>
                                <span
                                    className="rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none"
                                    style={{
                                        backgroundColor: active
                                            ? dark
                                                ? "rgba(0,0,0,0.14)"
                                                : "rgba(255,255,255,0.18)"
                                            : dark
                                                ? "rgba(255,255,255,0.07)"
                                                : "rgba(15,23,42,0.06)",
                                        opacity: active ? 1 : 0.85,
                                    }}
                                >
                                    {counts[key] ?? 0}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {canScrollRight && (
                    <button
                        type="button"
                        aria-label="Scroll offer types right"
                        onClick={() => scrollTabs("right")}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border shadow-sm transition-all duration-150 hover:scale-105 active:scale-95"
                        style={{
                            backgroundColor: T.chipBg,
                            borderColor: T.chipBorder,
                            color: T.chipText,
                        }}
                    >
                        <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>

            {/* Right side: modern search input + sort pill */}
            <div className="order-1 flex shrink-0 items-center gap-2 lg:order-2">
                <label
                    className="flex h-9 w-32 items-center gap-1.5 rounded-xl border px-2.5 transition-all duration-150 focus-within:border-[#ffc93c] focus-within:ring-2 focus-within:ring-[#ffc93c]/25 sm:w-36 lg:w-44"
                    style={{
                        backgroundColor: dark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.03)",
                        borderColor: T.inputBorder,
                    }}
                >
                    <Search
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: dark ? "#d4d4d8" : "#64748b" }}
                    />
                    <span className="sr-only">Search offers</span>
                    <input
                        type="search"
                        placeholder="Search deals…"
                        value={query}
                        onChange={(e) => onQueryChange(e.target.value)}
                        className="min-w-0 flex-1 border-0 bg-transparent font-sans text-xs outline-none"
                        style={{ color: T.inputText }}
                    />
                    {query && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => onQueryChange("")}
                            className="rounded-full p-0.5 transition hover:opacity-75"
                            style={{ color: T.subtle }}
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </label>

                <label
                    className="flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-medium transition-all duration-150 focus-within:border-[#ffc93c] focus-within:ring-2 focus-within:ring-[#ffc93c]/25"
                    style={{
                        backgroundColor: dark ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.03)",
                        borderColor: T.inputBorder,
                        color: T.muted,
                    }}
                >
                    <ArrowUpDown className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <select
                        value={sort}
                        onChange={(e) => onSortChange(e.target.value as SortOption)}
                        className="h-full cursor-pointer border-0 bg-transparent font-sans text-xs font-semibold outline-none"
                        style={{ color: T.inputText }}
                    >
                        <option
                            value="featured"
                            style={{
                                backgroundColor: dark ? "#18181b" : "#ffffff",
                                color: dark ? "#f4f4f5" : "#0f172a",
                            }}
                        >
                            Featured
                        </option>
                        <option
                            value="discount"
                            style={{
                                backgroundColor: dark ? "#18181b" : "#ffffff",
                                color: dark ? "#f4f4f5" : "#0f172a",
                            }}
                        >
                            Biggest discount
                        </option>
                        <option
                            value="ending"
                            style={{
                                backgroundColor: dark ? "#18181b" : "#ffffff",
                                color: dark ? "#f4f4f5" : "#0f172a",
                            }}
                        >
                            Ending soonest
                        </option>
                    </select>
                </label>
            </div>
        </div>
    );
};
