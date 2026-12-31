"use client";
import React from "react";
import Link from "next/link";
import { FREE_GAME_GENRES } from "@/data/freeGamesData";
import type { FreeGameGenre } from "@/data/freeGamesData";

const GenreGlyph: React.FC<{ iconKey: FreeGameGenre["iconKey"] }> = ({ iconKey }) => {
    switch (iconKey) {
        case "action":
            return (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16L16 4M12 4h4v4M4 4l4 4m4 4l4 4" />
                </svg>
            );
        case "strategy":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M10 2a1.5 1.5 0 011.5 1.5c0 .54-.29 1.01-.72 1.27l1.82 2.55 2.4-1.32a1.5 1.5 0 111.5 2.6l-2.6 1.43L15.5 15h-11l.7-4.92-2.6-1.43a1.5 1.5 0 111.5-2.6l2.4 1.32 1.82-2.55A1.5 1.5 0 0110 2z" />
                </svg>
            );
        case "casual":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M5 6a3 3 0 00-3 3v2a3 3 0 003 3h1.2l1.1-1.6a1 1 0 01.83-.44h3.74a1 1 0 01.83.44L13.8 14H15a3 3 0 003-3V9a3 3 0 00-3-3H5zm2 3a1 1 0 11-2 0 1 1 0 012 0zm6 0a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
            );
        case "sports":
            return (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                    <circle cx="10" cy="10" r="7" />
                    <path strokeLinecap="round" d="M10 3v14M3 10h14" />
                </svg>
            );
        case "puzzles":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M8.5 3a2 2 0 012 2v.5H12a1.5 1.5 0 011.5 1.5v1.5h.5a2 2 0 110 4h-.5V13a1.5 1.5 0 01-1.5 1.5h-1.5V15a2 2 0 11-4 0v-.5H5A1.5 1.5 0 013.5 13v-1.5H3a2 2 0 110-4h.5V6A1.5 1.5 0 015 4.5h1.5V4a2 2 0 012-1z" />
                </svg>
            );
        case "sim":
            return (
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M4 9h4v8H4V9zm5-5h4v13H9V4zm5 4h4v9h-4V8z" />
                </svg>
            );
    }
};

const MobileGameGenresSection: React.FC = () => {
    return (
        <section
            aria-labelledby="explore-genres-heading"
            className="relative w-full overflow-hidden bg-gradient-to-b from-zinc-100 via-zinc-50 to-zinc-100 py-12 text-zinc-900 transition-colors duration-300 sm:py-14 dark:from-[#0e0d0d] dark:via-[#121111] dark:to-[#0e0d0d] dark:text-white"
        >
            <style>{`
        @keyframes mgGenreEnter {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .mg-genre-in {
          animation: mgGenreEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .mg-genre-in {
            animation: none !important;
          }
        }
      `}</style>

            {/* Ambient Glow */}
            <div
                className="pointer-events-none absolute -top-20 right-1/3 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl"
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header Row */}
                <div className="mg-genre-in mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-extrabold tracking-widest text-orange-600 uppercase dark:text-orange-400">
                            CATEGORIES &amp; REVIEW
                        </p>
                        <div className="mt-1 flex items-center gap-3">
                            <span
                                className="h-6 w-1.5 rounded-full bg-[#f97316]"
                                aria-hidden="true"
                            />
                            <h2
                                id="explore-genres-heading"
                                className="text-xl font-black tracking-tight text-zinc-900 sm:text-2xl lg:text-3xl dark:text-white"
                            >
                                Explore Mobile Game Genres
                            </h2>
                        </div>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-600 sm:text-sm dark:text-zinc-400">
                            <span className="text-amber-500 dark:text-amber-400" aria-hidden="true">
                                ★
                            </span>
                            <span>Most Played Mobile Favorites</span>
                        </p>
                    </div>

                    <Link
                        href="/free-games"
                        className="cursor-pointer text-xs font-bold tracking-wide text-zinc-700 transition hover:text-orange-600 sm:text-sm dark:text-zinc-300 dark:hover:text-orange-400"
                    >
                        View all
                    </Link>
                </div>

                {/* 6-Card 3x2 Genre Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {FREE_GAME_GENRES.map((card, index) => (
                            <Link
                                key={card.id}
                                href="/free-games"
                                style={{ animationDelay: `${80 + index * 60}ms` }}
                                className={`mg-genre-in group relative flex min-h-[168px] overflow-hidden rounded-2xl border bg-zinc-950 p-5 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-h-[184px] sm:p-6 ${card.borderClass}`}
                            >
                                {/* Clearer Background Genre Artwork */}
                                <img
                                    src={card.image}
                                    alt={card.title}
                                    className="absolute inset-0 h-full w-full object-cover object-right opacity-90 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:opacity-100"
                                />

                                {/* Soft Left-to-Right Gradient Overlay (Keeps Image Clear on Right) */}
                                <div
                                    className={`pointer-events-none absolute inset-0 bg-gradient-to-r transition-all duration-300 ${card.overlayClass}`}
                                    aria-hidden="true"
                                />

                                {/* Left Content Stack */}
                                <div className="relative z-10 flex flex-1 flex-col justify-between">
                                    <div>
                                        <span
                                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg shadow-sm transition-transform duration-300 group-hover:scale-105 ${card.iconBadgeClass}`}
                                        >
                                            <GenreGlyph iconKey={card.iconKey} />
                                        </span>

                                        <h3 className="mt-3 text-lg font-extrabold tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] sm:text-xl">
                                            {card.title}
                                        </h3>
                                        <p className="mt-0.5 text-xs font-medium text-zinc-100/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                                            {card.subtitle}
                                        </p>
                                    </div>

                                    <div className="mt-4">
                                        <span className="group/cta relative inline-flex items-center gap-1.5 overflow-hidden rounded-md border border-white/25 bg-zinc-950/75 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white uppercase shadow-sm backdrop-blur-sm transition-all duration-200 group-hover:border-orange-400/80 group-hover:bg-orange-500 group-hover:text-white">
                                            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/cta:translate-x-full" />
                                            <span className="relative">{card.ctaLabel}</span>
                                            <span
                                                className="relative transition-transform duration-200 group-hover/cta:translate-x-0.5"
                                                aria-hidden="true"
                                            >
                                                &rsaquo;
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                </div>

            </div>
        </section>
    );
};

export default MobileGameGenresSection;
