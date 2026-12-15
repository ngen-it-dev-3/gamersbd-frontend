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
        <section className="py-12 bg-white text-[#0f172a] dark:bg-[#1a1a1a] dark:text-[#f8fafc] transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4">
                <div className="rounded-2xl bg-gray-50 dark:bg-[#242429] border border-gray-200 dark:border-white/10 p-6 md:p-8 shadow-xs dark:shadow-none transition-colors duration-300">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 mb-6 border-b border-gray-200 dark:border-white/10 transition-colors duration-200">
                        <div>
                            <span className="inline-block text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                                Buyer Guide &amp; Info
                            </span>
                            <h2 className="text-2xl md:text-3xl font-bold text-[#0f172a] dark:text-white font-lato transition-colors duration-200">
                                Gift Cards, Codes &amp; Gear — Made Simple
                            </h2>
                            <p className="text-sm text-[#475569] dark:text-gray-300 mt-1 transition-colors duration-200">
                                Everything you should know before grabbing your next game, top-up, or controller.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <Link
                                href="/track-order"
                                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-white dark:bg-white/10 text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/15 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
                            >
                                Track Order
                            </Link>
                            <Link
                                href="/shop"
                                className="group/cta inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-orange-600 hover:bg-orange-500 text-white shadow-sm hover:shadow-md hover:shadow-orange-600/20 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
                            >
                                <span>Explore Store</span>
                                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/cta:translate-x-1" />
                            </Link>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {INFO_POINTS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="group/card rounded-xl bg-white dark:bg-[#1c1c21] border border-gray-200 dark:border-white/10 p-4 shadow-2xs hover:shadow-md dark:hover:shadow-black/30 hover:-translate-y-1 hover:border-orange-500/40 transition-all duration-300 ease-out"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-3 transition-transform duration-200 group-hover/card:scale-110">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-sm font-bold text-[#0f172a] dark:text-white mb-1 transition-colors duration-200 group-hover/card:text-orange-600 dark:group-hover/card:text-orange-400">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-[#475569] dark:text-gray-300 leading-relaxed transition-colors duration-200">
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