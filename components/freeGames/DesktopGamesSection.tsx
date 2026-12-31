"use client";
import React from "react";
import Link from "next/link";
import {
    DESKTOP_GAME_COLLECTIONS,
    DesktopGameCollection,
    FREE_GAMES,
} from "@/data/freeGamesData";

const DESKTOP_COLUMN_TITLES: Record<DesktopGameCollection, string> = {
    "top-sellers": "Top Sellers",
    "best-value": "Best Value",
    "most-wished": "Most Wished",
};

const DESKTOP_COLUMNS = (Object.keys(DESKTOP_GAME_COLLECTIONS) as DesktopGameCollection[]).map(
    (id) => ({
        id,
        title: DESKTOP_COLUMN_TITLES[id],
        games: FREE_GAMES.filter((game) =>
            DESKTOP_GAME_COLLECTIONS[id].includes(game.slug),
        ),
    }),
);

const ColumnIcon: React.FC<{ id: DesktopGameCollection }> = ({ id }) => {
    switch (id) {
        case "top-sellers":
            return (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4 text-orange-500 dark:text-orange-400"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
                    />
                </svg>
            );
        case "best-value":
            return (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4 text-orange-500 dark:text-orange-400"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
                    />
                </svg>
            );
        case "most-wished":
            return (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-4 w-4 text-orange-500 dark:text-orange-400"
                    aria-hidden="true"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            );
    }
};

const DesktopGamesSection: React.FC = () => {
    return (
        <section
            aria-labelledby="desktop-games-heading"
            className="relative w-full overflow-hidden bg-gradient-to-b from-zinc-50 via-white to-zinc-50 py-14 text-zinc-900 transition-colors duration-300 sm:py-16 dark:from-[#121111] dark:via-[#141313] dark:to-[#121111] dark:text-white"
        >
            <style>{`
        @keyframes dgFadeUp {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .dg-animate-in {
          animation: dgFadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .dg-animate-in {
            animation: none !important;
          }
        }
      `}</style>

            {/* Subtle Ambient Accent Glow */}
            <div
                className="pointer-events-none absolute top-0 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-orange-500/8 blur-3xl dark:bg-orange-500/10"
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Centered Header */}
                <div className="dg-animate-in mx-auto mb-10 max-w-2xl text-center">
                    <h2
                        id="desktop-games-heading"
                        className="text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl lg:text-4xl dark:text-white"
                    >
                        Discover Desktop Games
                    </h2>
                    <p className="mt-2 text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">
                        Explore our top sellers, best value PC titles, and most wished desktop games
                    </p>
                </div>

                {/* 3-Column Grid with Vertical Dividers */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-0">
                    {DESKTOP_COLUMNS.map((column, colIndex) => (
                        <div
                            key={column.id}
                            style={{ animationDelay: `${colIndex * 80}ms` }}
                            className={`dg-animate-in flex flex-col ${colIndex > 0
                                    ? "lg:border-l lg:border-zinc-200 lg:pl-7 dark:lg:border-white/10"
                                    : ""
                                } ${colIndex < DESKTOP_COLUMNS.length - 1 ? "lg:pr-7" : ""
                                }`}
                        >
                            {/* Column Header */}
                            <div className="mb-4 flex items-center gap-2.5 border-b border-zinc-200 pb-3.5 dark:border-white/10">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 shadow-sm">
                                    <ColumnIcon id={column.id} />
                                </span>
                                <h3 className="text-base font-extrabold tracking-tight text-zinc-900 sm:text-lg dark:text-white">
                                    {column.title}
                                </h3>
                            </div>

                            {/* Stacked Horizontal Game Cards */}
                            <div className="flex flex-col gap-3.5">
                                {column.games.map((game, itemIndex) => (
                                    <Link
                                        key={game.id}
                                        href={`/free-games/${game.slug}`}
                                        style={{
                                            animationDelay: `${100 + colIndex * 70 + itemIndex * 50}ms`,
                                        }}
                                        className="dg-animate-in group flex cursor-pointer items-center gap-4 rounded-xl border border-zinc-200/90 bg-white/95 p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-500/45 hover:shadow-md dark:border-white/10 dark:bg-[#191818] dark:hover:border-orange-400/45 dark:hover:bg-[#1f1d1d] dark:hover:shadow-black/40"
                                    >
                                        {/* Thumbnail Box */}
                                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-900 sm:h-24 sm:w-24 dark:border-white/10">
                                            <img
                                                src={game.image}
                                                alt={game.title}
                                                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                                            />
                                            {game.discountBadge && (
                                                <span className="absolute top-1.5 left-1.5 z-10 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white shadow-sm">
                                                    {game.discountBadge}
                                                </span>
                                            )}
                                        </div>

                                        {/* Card Details */}
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                                                {game.category}
                                            </p>
                                            <h4 className="mt-0.5 truncate text-sm font-extrabold text-zinc-900 transition-colors duration-200 group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                                                {game.title}
                                            </h4>

                                            {game.editorsPick && (
                                                <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-amber-500 dark:text-amber-400">
                                                    <span aria-hidden="true">★</span>
                                                    <span>Editor&apos;s Pick</span>
                                                </p>
                                            )}

                                            <div className="mt-2 flex flex-wrap items-baseline gap-2">
                                                <span className="text-sm font-black text-zinc-900 dark:text-white">
                                                    {game.price}
                                                </span>
                                                {game.originalPrice && (
                                                    <span className="text-xs text-zinc-400 line-through dark:text-zinc-500">
                                                        {game.originalPrice}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default DesktopGamesSection;
