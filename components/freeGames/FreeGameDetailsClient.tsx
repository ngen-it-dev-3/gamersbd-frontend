"use client";
import React, { useState } from "react";
import Link from "next/link";
import { getRelatedGames } from "@/data/freeGamesData";
import type { FreeGameDetail } from "@/data/freeGamesData";

interface FreeGameDetailsClientProps {
    game: FreeGameDetail;
}

const FreeGameDetailsClient: React.FC<FreeGameDetailsClientProps> = ({
    game,
}) => {
    const [selectedTab, setSelectedTab] = useState<"original" | "cracked">(
        game.sourceType === "cracked" ? "cracked" : "original"
    );

    const isPureOriginal =
        game.sourceType === "original" && Boolean(game.originalDownloadUrl);
    const sourceStatus =
        game.sourceType === "cracked"
            ? "Cracked / Third-Party"
            : isPureOriginal
                ? "Pure Original"
                : game.sourceType === "both" &&
                    game.originalDownloadUrl &&
                    game.crackDownloadUrl
                  ? "Original + Cracked Available"
                  : "Source availability unverified";

    const relatedGames = getRelatedGames(game.slug, 3);
    const downloadUrl =
        selectedTab === "original"
            ? game.originalDownloadUrl
            : game.crackDownloadUrl;

    return (
        <article className="min-h-screen w-full bg-zinc-100 py-8 text-zinc-900 transition-colors duration-300 sm:py-12 dark:bg-[#0e0d0d] dark:text-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Back Breadcrumb */}
                <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    <Link
                        href="/free-games"
                        className="inline-flex items-center gap-1 transition hover:text-orange-600 dark:hover:text-orange-400"
                    >
                        &larr; Back to Free Games
                    </Link>
                    <span>/</span>
                    <span className="truncate text-zinc-800 dark:text-zinc-200">
                        {game.title}
                    </span>
                </div>

                {/* Top Blog-Style Hero: Left Image + Right Quick Info */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Side Large Cover Image */}
                    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 shadow-lg lg:col-span-7 dark:border-white/10">
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <img
                                src={game.image}
                                alt={game.title}
                                className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                            />
                            <div
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
                                aria-hidden="true"
                            />
                            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                                <span className="rounded-md bg-[#f97316] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-white uppercase shadow">
                                    {game.badge}
                                </span>
                                <span className="rounded-md bg-black/65 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-sm">
                                    {game.platform}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side Meta & Download Box */}
                    <aside className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-md sm:p-6 lg:col-span-5 dark:border-white/10 dark:bg-[#171616]">
                        <div>
                            <p className="text-[11px] font-extrabold tracking-widest text-orange-600 uppercase dark:text-orange-400">
                                {game.category}
                            </p>
                            <h1 className="mt-1 text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
                                {game.title}
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                                {game.summary}
                            </p>

                            {/* Quick Specs Grid */}
                            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
                                <div>
                                    <span className="block text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                        Version
                                    </span>
                                    <span className="font-bold text-zinc-900 dark:text-white">
                                        {game.version}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                        File Size
                                    </span>
                                    <span className="font-bold text-zinc-900 dark:text-white">
                                        {game.size}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                        Rating
                                    </span>
                                    <span className="font-bold text-amber-500 dark:text-amber-400">
                                        ★ {game.rating} ({game.reviews})
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-[10px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                        Developer
                                    </span>
                                    <span className="truncate font-bold text-zinc-900 dark:text-white">
                                        {game.developer}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Download Version Switcher */}
                        <div className="mt-6">
                            {game.sourceType === "both" && (
                                <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg bg-zinc-100 p-1 dark:bg-white/5">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTab("original")}
                                        className={`cursor-pointer rounded-md py-1.5 text-[11px] font-extrabold uppercase transition ${selectedTab === "original"
                                                ? "bg-emerald-600 text-white shadow-sm"
                                                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                                            }`}
                                    >
                                        Pure Original
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTab("cracked")}
                                        className={`cursor-pointer rounded-md py-1.5 text-[11px] font-extrabold uppercase transition ${selectedTab === "cracked"
                                                ? "bg-amber-600 text-white shadow-sm"
                                                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                                            }`}
                                    >
                                        Crack / Mod
                                    </button>
                                </div>
                            )}

                            {downloadUrl ? (
                                <a
                                    href={downloadUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold tracking-wider text-white uppercase shadow-md transition hover:brightness-110 active:scale-[0.99] ${selectedTab === "original"
                                            ? "bg-gradient-to-r from-emerald-600 to-green-600"
                                            : "bg-gradient-to-r from-[#f97316] to-[#ea580c]"
                                        }`}
                                >
                                    <span>
                                        {selectedTab === "original"
                                            ? "Download Pure Original"
                                            : "Download Cracked / Offline Build"}
                                    </span>
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-zinc-300 px-4 py-3 text-xs font-extrabold tracking-wider text-zinc-600 uppercase dark:bg-white/10 dark:text-zinc-400"
                                >
                                    <span>
                                        {selectedTab === "original"
                                            ? "Original source unavailable"
                                            : "Cracked source unavailable"}
                                    </span>
                                </button>
                            )}
                        </div>
                    </aside>
                </div>

                {/* Source Status & Disclaimer Box */}
                <div
                    className={`mt-6 rounded-2xl border p-5 shadow-sm ${isPureOriginal
                            ? "border-emerald-500/40 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/10 dark:text-emerald-100"
                            : "border-amber-500/50 bg-amber-50 text-amber-950 dark:bg-amber-500/10 dark:text-amber-100"
                        }`}
                >
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase ${isPureOriginal
                                    ? "bg-emerald-600 text-white"
                                    : "bg-amber-500 text-zinc-950"
                                }`}
                        >
                            {isPureOriginal
                                ? "✓ Pure Original"
                                : game.sourceType === "cracked"
                                    ? "⚠ Cracked / Third-Party"
                                    : sourceStatus}
                        </span>
                        <h2 className="text-sm font-extrabold tracking-wide uppercase">
                            Download Source Disclaimer
                        </h2>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed sm:text-sm">
                        {game.disclaimerNote}
                    </p>
                </div>

                {/* Blog Details Body */}
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8 dark:border-white/10 dark:bg-[#171616]">
                        <section>
                            <h2 className="flex items-center gap-2.5 text-lg font-black text-zinc-900 sm:text-xl dark:text-white">
                                <span className="h-5 w-1.5 rounded-full bg-[#f97316]" />
                                About {game.title}
                            </h2>
                            <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                                {game.description.map((paragraph, idx) => (
                                    <p key={idx}>{paragraph}</p>
                                ))}
                            </div>
                        </section>

                        <section className="border-t border-zinc-200 pt-6 dark:border-white/10">
                            <h2 className="flex items-center gap-2.5 text-lg font-black text-zinc-900 sm:text-xl dark:text-white">
                                <span className="h-5 w-1.5 rounded-full bg-[#f97316]" />
                                Key Features
                            </h2>
                            <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                                {game.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                        <span className="mt-0.5 text-orange-500">✓</span>
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    {/* Right Sidebar: System Requirements */}
                    <aside className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#171616]">
                        <h2 className="flex items-center gap-2.5 text-base font-black text-zinc-900 sm:text-lg dark:text-white">
                            <span className="h-5 w-1.5 rounded-full bg-[#f97316]" />
                            System Requirements
                        </h2>
                        <dl className="mt-4 space-y-3 text-xs sm:text-sm">
                            <div className="border-b border-zinc-200 pb-2.5 dark:border-white/10">
                                <dt className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                    OS
                                </dt>
                                <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                                    {game.requirements.os}
                                </dd>
                            </div>
                            <div className="border-b border-zinc-200 pb-2.5 dark:border-white/10">
                                <dt className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                    Processor
                                </dt>
                                <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                                    {game.requirements.processor}
                                </dd>
                            </div>
                            <div className="border-b border-zinc-200 pb-2.5 dark:border-white/10">
                                <dt className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                    Memory
                                </dt>
                                <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                                    {game.requirements.ram}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-bold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                    Storage
                                </dt>
                                <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-white">
                                    {game.requirements.storage}
                                </dd>
                            </div>
                        </dl>
                    </aside>
                </div>

                {/* Related Games Section */}
                {relatedGames.length > 0 && (
                    <section
                        aria-labelledby="related-games-heading"
                        className="mt-10 border-t border-zinc-200 pt-8 dark:border-white/10"
                    >
                        <div className="mb-5 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <span
                                    className="h-6 w-1.5 rounded-full bg-[#f97316]"
                                    aria-hidden="true"
                                />
                                <div>
                                    <p className="text-[10px] font-extrabold tracking-widest text-orange-600 uppercase dark:text-orange-400">
                                        MORE TO PLAY
                                    </p>
                                    <h2
                                        id="related-games-heading"
                                        className="text-lg font-black tracking-tight text-zinc-900 sm:text-2xl dark:text-white"
                                    >
                                        Related Games
                                    </h2>
                                </div>
                            </div>

                            <Link
                                href="/free-games"
                                className="text-xs font-bold tracking-wide text-zinc-600 transition hover:text-orange-600 sm:text-sm dark:text-zinc-300 dark:hover:text-orange-400"
                            >
                                View all &rsaquo;
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {relatedGames.map((rel) => (
                                <Link
                                    key={rel.slug}
                                    href={`/free-games/${rel.slug}`}
                                    className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:shadow-md dark:border-white/10 dark:bg-[#171616] dark:hover:border-orange-400/45"
                                >
                                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                                        <img
                                            src={rel.image}
                                            alt={rel.title}
                                            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                                        />
                                        <div
                                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
                                            aria-hidden="true"
                                        />
                                        <span className="absolute top-2.5 left-2.5 rounded bg-[#f97316] px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-white uppercase shadow">
                                            {rel.badge}
                                        </span>
                                        <span className="absolute top-2.5 right-2.5 rounded bg-black/65 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase backdrop-blur-sm">
                                            {rel.platform}
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col justify-between p-4">
                                        <div>
                                            <p className="text-[10px] font-bold tracking-wider text-orange-600 uppercase dark:text-orange-400">
                                                {rel.category}
                                            </p>
                                            <h3 className="mt-0.5 truncate text-base font-extrabold text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-white dark:group-hover:text-orange-400">
                                                {rel.title}
                                            </h3>
                                            <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                                                {rel.summary}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs dark:border-white/10">
                                            <span className="font-bold text-amber-500 dark:text-amber-400">
                                                ★ {rel.rating}
                                            </span>
                                            <span className="font-extrabold tracking-wider text-orange-600 uppercase transition-transform group-hover:translate-x-0.5 dark:text-orange-400">
                                                View Details &rsaquo;
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </article>
    );
};

export default FreeGameDetailsClient;
