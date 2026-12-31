"use client";
import React from "react";
import Link from "next/link";
import { FEATURED_GAME, SIDE_GAMES } from "@/data/freeGamesData";

const StarIcon: React.FC<{ filled?: boolean }> = ({ filled = true }) => (
    <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className={`h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110 ${filled ? "text-amber-400" : "text-zinc-300 dark:text-zinc-600"
            }`}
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

const FreeGamesHeroSection: React.FC = () => {
    return (
        <section
            aria-labelledby="featured-games-heading"
            className="relative w-full overflow-hidden bg-gradient-to-b from-zinc-100 via-zinc-50 to-zinc-100 py-11 text-zinc-900 transition-colors duration-300 sm:py-12 dark:from-[#0e0d0d] dark:via-[#121111] dark:to-[#0e0d0d] dark:text-white"
        >
            {/* Keyframes & Reduced Motion Support */}
            <style>{`
        @keyframes fgFadeSlideUp {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .fg-animate-in {
          animation: fgFadeSlideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .fg-animate-in {
            animation: none !important;
          }
        }
      `}</style>

            {/* Subtle Ambient Accent Glow */}
            <div
                className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl dark:bg-orange-500/10"
                aria-hidden="true"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <div className="fg-animate-in mb-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span
                            className="h-6 w-1.5 rounded-full bg-[#f97316]"
                            aria-hidden="true"
                        />
                        <h2
                            id="featured-games-heading"
                            className="text-lg font-black tracking-wider text-zinc-900 uppercase sm:text-xl lg:text-2xl dark:text-white"
                        >
                            FEATURED GAMES &amp; TOP PICKS
                        </h2>
                    </div>
                </div>

                {/* Main Asymmetric Grid: Left Hero Card + Right 3x2 Grid */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Left Featured Hero Card */}
                    <article
                        style={{ animationDelay: "60ms" }}
                        className="fg-animate-in group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-2xl border border-amber-500/60 bg-zinc-950 p-6 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-xl hover:shadow-orange-500/10 sm:min-h-[430px] sm:p-8 lg:col-span-6 dark:border-amber-500/45"
                    >
                        {/* Full-Card Click Link */}
                        <Link
                            href={`/free-games/${FEATURED_GAME.slug}`}
                            aria-label={`View details for ${FEATURED_GAME.title}`}
                            className="absolute inset-0 z-20"
                        />

                        {/* Hero Background Image */}
                        <img
                            src={FEATURED_GAME.image}
                            alt={FEATURED_GAME.title}
                            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        />

                        {/* Gradient Overlay for Text Readability */}
                        <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20 transition-opacity duration-300 group-hover:opacity-95"
                            aria-hidden="true"
                        />

                        {/* Top-Right Badges */}
                        <div className="relative z-10 mb-auto flex items-center justify-end gap-1.5">
                            <span className="rounded-md bg-amber-400/95 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-zinc-950 uppercase shadow-sm backdrop-blur-md">
                                {FEATURED_GAME.badge}
                            </span>
                            <span className="rounded-md border border-white/15 bg-blue-600/85 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm backdrop-blur-md">
                                {FEATURED_GAME.genre}
                            </span>
                        </div>

                        {/* Bottom Content */}
                        <div className="relative z-30 max-w-md transition-transform duration-300 group-hover:translate-x-0.5">
                            <p className="mb-1 text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                                TOP RECOMMENDED
                            </p>
                            <h3 className="text-2xl font-black tracking-tight text-white uppercase drop-shadow-sm sm:text-3xl">
                                {FEATURED_GAME.title}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-200 sm:text-sm">
                                {FEATURED_GAME.subtitle}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href={`/free-games/${FEATURED_GAME.slug}`}
                                    className="group/btn relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-gradient-to-r from-[#f97316] to-[#ea580c] px-4 py-2 text-xs font-extrabold tracking-wide text-white uppercase shadow-md shadow-orange-600/25 transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                                >
                                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                                    <span className="relative">PLAY NOW</span>
                                </Link>

                                <div className="flex items-center gap-1.5 text-xs text-zinc-200">
                                    <span className="flex items-center" aria-hidden="true">
                                        <StarIcon filled />
                                        <StarIcon filled />
                                        <StarIcon filled />
                                        <StarIcon filled />
                                        <StarIcon filled={false} />
                                    </span>
                                    <span className="font-semibold text-amber-300">
                                        ({FEATURED_GAME.rating})
                                    </span>
                                    <span className="text-zinc-400">|</span>
                                    <span className="text-zinc-300">
                                        {FEATURED_GAME.reviews}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </article>

                    {/* Right 3x2 Game Cards Grid */}
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:col-span-6">
                        {SIDE_GAMES.map((game, index) => (
                            <article
                                key={game.id}
                                style={{ animationDelay: `${120 + index * 55}ms` }}
                                className="fg-animate-in group relative flex flex-col overflow-hidden rounded-xl border border-zinc-200/90 bg-white/95 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:shadow-md dark:border-white/10 dark:bg-[#191717]/95 dark:hover:border-orange-400/45 dark:hover:shadow-black/40"
                            >
                                {/* Full-Card Click Link */}
                                <Link
                                    href={`/free-games/${game.slug}`}
                                    aria-label={`View details for ${game.title}`}
                                    className="absolute inset-0 z-20"
                                />

                                {/* Thumbnail Header Area */}
                                <div className="relative flex h-32 w-full items-start justify-end overflow-hidden bg-zinc-900 p-2 sm:h-36">
                                    <img
                                        src={game.image}
                                        alt={game.title}
                                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                                    />
                                    <div
                                        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30"
                                        aria-hidden="true"
                                    />
                                    <span className="relative z-10 rounded bg-blue-600/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase shadow-sm backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
                                        {game.badge}
                                    </span>
                                </div>

                                {/* Card Body */}
                                <div className="relative z-30 flex flex-1 flex-col justify-between p-3">
                                    <div className="mb-3">
                                        <h4 className="truncate text-xs font-bold text-zinc-900 transition-colors duration-200 group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                                            {game.title}
                                        </h4>
                                        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                                            {game.subtitle}
                                        </p>
                                    </div>

                                    <Link
                                        href={`/free-games/${game.slug}`}
                                        className="group/btn relative flex w-full cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-md bg-gradient-to-r from-[#f97316] to-[#ea580c] px-2.5 py-1.5 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-sm transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                                    >
                                        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                                        <span className="relative">DOWNLOAD</span>
                                        <span className="relative">
                                            <DownloadTrayIcon />
                                        </span>
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FreeGamesHeroSection;
