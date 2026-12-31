"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
    FREE_MOBILE_GAMES,
    FreeGameItem,
    TRENDING_MOBILE_GAMES,
} from "@/data/freeGamesData";

type GameCategory = "ALL" | "ACTION" | "CASUAL" | "STRATEGY" | "FUN";

const CATEGORIES: { id: GameCategory; label: string }[] = [
    { id: "ALL", label: "ALL" },
    { id: "ACTION", label: "ACTION" },
    { id: "CASUAL", label: "CASUAL" },
    { id: "STRATEGY", label: "STRATEGY" },
    { id: "FUN", label: "FUN" },
];

const StarIcon: React.FC = () => (
    <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5 shrink-0 text-amber-400 transition-transform duration-300 group-hover:scale-110"
        aria-hidden="true"
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const DownloadTrayIcon: React.FC = () => (
    <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/btn:translate-y-0.5"
        aria-hidden="true"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 3.5v9m0 0l-3-3m3 3l3-3M4 14.5v1a1 1 0 001 1h10a1 1 0 001-1v-1"
        />
    </svg>
);

const CategoryGlyph: React.FC<{ category: GameCategory }> = ({ category }) => {
    switch (category) {
        case "ALL":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <path d="M3 4a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm8 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V4zM3 12a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H4a1 1 0 01-1-1v-4zm8 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
            );
        case "ACTION":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
            );
        case "CASUAL":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            );
        case "STRATEGY":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM8 16a2 2 0 104 0H8z" />
                </svg>
            );
        case "FUN":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-.464 5.535a1 1 0 10-1.415-1.414 3 3 0 01-4.242 0 1 1 0 00-1.415 1.414 5 5 0 007.072 0z" clipRule="evenodd" />
                </svg>
            );
    }
};

interface GameCardProps {
    game: FreeGameItem;
    index: number;
}

const MobileGameCard: React.FC<GameCardProps> = ({
    game,
    index,
}) => (
    <Link
        href={`/free-games/${game.slug}`}
        style={{ animationDelay: `${80 + index * 50}ms` }}
        className="fg-card-in group flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white/95 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:shadow-md dark:border-white/10 dark:bg-[#191717]/95 dark:hover:border-orange-400/45 dark:hover:shadow-black/45"
    >
        {/* Square-ish Poster Area */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
            <img
                src={game.image}
                alt={game.title}
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
            />
            <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25"
                aria-hidden="true"
            />
            <span className="absolute top-2 right-2 z-10 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-white uppercase shadow-sm backdrop-blur-sm">
                {game.badge}
            </span>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between p-3">
            <div className="mb-3">
                <h4 className="truncate text-xs font-bold text-zinc-900 transition-colors duration-200 group-hover:text-orange-600 sm:text-sm dark:text-white dark:group-hover:text-orange-400">
                    {game.title}
                </h4>
                <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                    {game.subtitle}
                </p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                    <StarIcon />
                    <span>{game.rating}</span>
                </div>
            </div>

            <span className="group/btn relative flex w-full items-center justify-center gap-1.5 overflow-hidden rounded-md bg-gradient-to-r from-[#f97316] to-[#ea580c] px-2.5 py-2 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-sm transition-all duration-200 group-hover:brightness-110">
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                <span className="relative">DOWNLOAD</span>
                <span className="relative">
                    <DownloadTrayIcon />
                </span>
            </span>
        </div>
    </Link>
);

const FreeMobileGamesSection: React.FC = () => {
    const [activeCategory, setActiveCategory] = useState<GameCategory>("ALL");

    const filteredFreeGames = useMemo(() => {
        if (activeCategory === "ALL") return FREE_MOBILE_GAMES;
        return FREE_MOBILE_GAMES.filter((game) => game.category === activeCategory);
    }, [activeCategory]);

    return (
        <section
            aria-labelledby="free-mobile-games-heading"
            className="relative w-full overflow-hidden bg-gradient-to-b from-zinc-100 via-zinc-50 to-zinc-100 py-11 text-zinc-900 transition-colors duration-300 sm:py-12 dark:from-[#0e0d0d] dark:via-[#121111] dark:to-[#0e0d0d] dark:text-white"
        >
            <style>{`
        @keyframes fgCardEnter {
          0% {
            opacity: 0;
            transform: translateY(12px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .fg-card-in {
          animation: fgCardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .fg-card-in {
            animation: none !important;
          }
        }
      `}</style>

            {/* Ambient Glow */}
            <div
                className="pointer-events-none absolute top-1/3 right-1/4 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Top Block: FREE MOBILE GAMES */}
                <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <span
                                className="h-6 w-1.5 rounded-full bg-[#f97316]"
                                aria-hidden="true"
                            />
                            <h2
                                id="free-mobile-games-heading"
                                className="text-lg font-black tracking-wider text-zinc-900 uppercase sm:text-xl lg:text-2xl dark:text-white"
                            >
                                FREE MOBILE GAMES
                            </h2>
                            <span className="rounded-md border border-orange-500/30 bg-orange-500/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-orange-600 uppercase dark:text-orange-400">
                                TOP 105 MOBILE PICKS
                            </span>
                        </div>
                    </div>

                    <p className="mb-4 text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">
                        Download our trending free mobile games anytime across action, casual, and strategy.
                    </p>

                    {/* Category Filter Pills */}
                    <div
                        role="tablist"
                        aria-label="Mobile game categories"
                        className="mb-5 flex flex-wrap items-center gap-2"
                    >
                        {CATEGORIES.map((cat) => {
                            const active = activeCategory === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider uppercase transition-all duration-200 ${active
                                            ? "bg-[#f97316] text-white shadow-sm shadow-orange-600/30"
                                            : "border border-zinc-300/90 bg-white/85 text-zinc-700 hover:border-orange-500/50 hover:text-orange-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-orange-400/40 dark:hover:text-orange-400"
                                        }`}
                                >
                                    <CategoryGlyph category={cat.id} />
                                    <span>{cat.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* 5-Column Cards Grid */}
                    <div
                        key={activeCategory}
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
                    >
                        {filteredFreeGames.map((game, index) => (
                            <MobileGameCard
                                key={game.id}
                                game={game}
                                index={index}
                            />
                        ))}
                    </div>
                </div>

                {/* Lower Block: Trending Mobile Games */}
                <div className="mt-10 border-t border-zinc-200/80 pt-8 dark:border-white/10">
                    <div className="mb-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span
                                className="h-6 w-1.5 rounded-full bg-[#f97316]"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-[10px] font-extrabold tracking-widest text-orange-600 uppercase dark:text-orange-400">
                                    TRENDING MOBILE GAMES
                                </p>
                                <h3 className="text-lg font-black tracking-wider text-zinc-900 uppercase sm:text-xl lg:text-2xl dark:text-white">
                                    Trending Mobile Games
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                    Most popular favorites right now
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 bg-white/80 text-xs text-zinc-500 dark:border-white/15 dark:bg-white/5 dark:text-zinc-400">
                                &lsaquo;
                            </span>
                            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 bg-white/80 text-xs text-zinc-500 dark:border-white/15 dark:bg-white/5 dark:text-zinc-400">
                                &rsaquo;
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                        {TRENDING_MOBILE_GAMES.map((game, index) => (
                            <MobileGameCard
                                key={game.id}
                                game={game}
                                index={index}
                            />
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default FreeMobileGamesSection;
