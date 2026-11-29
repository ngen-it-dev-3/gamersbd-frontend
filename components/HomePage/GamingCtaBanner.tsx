"use client";

import React from "react";
import Link from "next/link";
import {
    Gamepad2,
    Zap,
    ShieldCheck,
    Gift,
    ArrowRight,
    Flame,
    Trophy,
} from "lucide-react";

interface GamingCtaBannerProps {
    badgeText?: string;
    title?: string;
    highlightText?: string;
    description?: string;
    primaryCtaText?: string;
    primaryCtaHref?: string;
    secondaryCtaText?: string;
    secondaryCtaHref?: string;
    promoCode?: string;
}

export default function GamingCtaBanner({
    badgeText = "GAMERS BD EXCLUSIVE PASS",
    title = "Level Up Your",
    highlightText = "Gaming Arsenal",
    description = "Instant digital game keys, wallet top-ups, and pro gaming gear at unbeatable BD prices. Join 50,000+ Bangladeshi gamers getting instant delivery 24/7.",
    primaryCtaText = "Explore Top Deals",
    primaryCtaHref = "/shop",
    secondaryCtaText = "Instant Top-Up",
    secondaryCtaHref = "/top-up",
    promoCode = "GAMERSBD20",
}: GamingCtaBannerProps) {
    return (
        <section className="bg-[#191919] dark:bg-white py-10 px-4">
            <div className="max-w-7xl mx-auto">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121215] via-[#1b1824] to-[#111114] border border-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)]">
                    {/* Ambient Glow Effects (GPU-friendly) */}
                    <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-orange-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl" />

                    {/* Subtle Cyber Grid Pattern */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.06]"
                        style={{
                            backgroundImage:
                                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                            backgroundSize: "36px 36px",
                        }}
                    />

                    <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-7 sm:p-10 lg:p-12">
                        {/* Left Content */}
                        <div className="lg:col-span-7 space-y-5">
                            {/* Top Badge */}
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30">
                                <Flame className="w-3.5 h-3.5 text-orange-400" />
                                <span className="text-[11px] font-bold tracking-wider uppercase text-orange-300">
                                    {badgeText}
                                </span>
                            </div>

                            {/* Headline */}
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.15] tracking-tight font-lato">
                                {title}{" "}
                                <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-purple-400 bg-clip-text text-transparent">
                                    {highlightText}
                                </span>
                            </h2>

                            {/* Description */}
                            <p className="text-gray-300 text-sm sm:text-base max-w-2xl leading-relaxed font-inter">
                                {description}
                            </p>

                            {/* Trust Highlights */}
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-gray-300">
                                <div className="flex items-center gap-1.5">
                                    <Zap className="w-4 h-4 text-orange-400" />
                                    <span>Instant Key & Top-Up Delivery</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                    <span>100% Official & Verified</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Trophy className="w-4 h-4 text-purple-400" />
                                    <span>bKash / Nagad / Card Supported</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-4 pt-3">
                                <Link
                                    href={primaryCtaHref}
                                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-bold text-sm shadow-lg shadow-orange-500/25 transition-transform duration-200 hover:-translate-y-0.5"
                                >
                                    <Gamepad2 className="w-4 h-4" />
                                    <span>{primaryCtaText}</span>
                                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </Link>

                                <Link
                                    href={secondaryCtaHref}
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-sm border border-white/15 transition-colors duration-200"
                                >
                                    <span>{secondaryCtaText}</span>
                                </Link>
                            </div>
                        </div>

                        {/* Right Visual / Offer Card */}
                        <div className="lg:col-span-5">
                            <div className="relative rounded-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/10 p-6 backdrop-blur-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                                        <Gift className="w-4 h-4 text-orange-400" />
                                        Weekend Loot Drop
                                    </span>
                                    <span className="px-2.5 py-0.5 text-[11px] font-black rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                        LIVE NOW
                                    </span>
                                </div>

                                {/* Popular Categories Mini Grid */}
                                <div className="grid grid-cols-2 gap-3 mb-5">
                                    <div className="rounded-xl bg-black/40 border border-white/5 p-3.5">
                                        <div className="text-xs text-gray-400">PC & Console</div>
                                        <div className="text-sm font-bold text-white mt-0.5">
                                            Steam / PSN / Xbox
                                        </div>
                                        <div className="text-[11px] text-orange-400 font-semibold mt-1">
                                            Up to 45% OFF
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-black/40 border border-white/5 p-3.5">
                                        <div className="text-xs text-gray-400">Mobile & Live</div>
                                        <div className="text-sm font-bold text-white mt-0.5">
                                            Valorant / PUBG / FF
                                        </div>
                                        <div className="text-[11px] text-purple-400 font-semibold mt-1">
                                            Auto Top-Up 24/7
                                        </div>
                                    </div>
                                </div>

                                {/* Promo Strip */}
                                <div className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-orange-500/15 to-purple-500/15 border border-orange-500/25 px-4 py-3">
                                    <div>
                                        <div className="text-[10px] uppercase tracking-wider text-gray-400">
                                            First Order Bonus Code
                                        </div>
                                        <div className="text-base font-mono font-black tracking-widest text-white">
                                            {promoCode}
                                        </div>
                                    </div>
                                    <Link
                                        href={primaryCtaHref}
                                        className="px-3.5 py-2 rounded-lg bg-white text-gray-900 hover:bg-orange-400 hover:text-white text-xs font-extrabold uppercase tracking-wide transition-colors"
                                    >
                                        Claim Now
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}