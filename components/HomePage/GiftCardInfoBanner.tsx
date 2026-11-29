// components/HomePage/GiftCardInfoBanner.tsx
"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Zap, Globe, HelpCircle, ArrowRight } from "lucide-react";

const INFO_POINTS = [
    {
        icon: Zap,
        title: "Instant Digital & Express Delivery",
        desc: "Get digital game codes & gift cards fast, and quick dispatch on physical gear.",
    },
    {
        icon: Globe,
        title: "Region & Platform Guidance",
        desc: "Clear region notes before checkout so you buy the exact code or edition you need.",
    },
    {
        icon: ShieldCheck,
        title: "Verified & Genuine Stock",
        desc: "Authentic keys, official accessories, and transparent stock availability.",
    },
    {
        icon: HelpCircle,
        title: "Easy Order & Code Support",
        desc: "Track your order anytime or reach our support team if you need help redeeming.",
    },
];

export default function GiftCardInfoBanner() {
    return (
        <section className="py-12 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4">
                <div className="rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200 p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 mb-6 border-b border-white/10 dark:border-gray-200">
                        <div>
                            <span className="inline-block text-xs font-bold uppercase tracking-wider text-orange-400 dark:text-orange-600 mb-1">
                                Buyer Guide &amp; Info
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-white dark:text-gray-900 font-lato">
                                Gift Cards, Codes &amp; Gear — Made Simple
                            </h2>
                            <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">
                                Everything you should know before grabbing your next game, top-up, or controller.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <Link
                                href="/track-order"
                                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 dark:bg-gray-200 text-white dark:text-gray-900 hover:bg-white/15 dark:hover:bg-gray-300 transition-colors"
                            >
                                Track Order
                            </Link>
                            <Link
                                href="/shop"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-orange-600 hover:bg-orange-700 text-white transition-colors"
                            >
                                <span>Explore Store</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {INFO_POINTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="rounded-xl bg-[#1c1c21] dark:bg-white border border-white/10 dark:border-gray-200 p-4"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-orange-500/15 text-orange-400 dark:text-orange-600 flex items-center justify-center mb-3">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-sm font-bold text-white dark:text-gray-900 mb-1">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-gray-400 dark:text-gray-600 leading-relaxed">
                                        {item.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}