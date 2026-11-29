// components/HomePage/WhyGamersBDAndHowItWorks.tsx
"use client";

import React from "react";
import Link from "next/link";
import { Search, CreditCard, PackageCheck, Headphones, ArrowRight } from "lucide-react";

const STEPS = [
    {
        step: "01",
        icon: Search,
        title: "Pick Your Game or Gear",
        desc: "Browse trending titles, gift cards, bundles, and accessories with clear pricing and stock info.",
    },
    {
        step: "02",
        icon: CreditCard,
        title: "Checkout Securely",
        desc: "Add items to your cart, confirm your details, and complete your order smoothly.",
    },
    {
        step: "03",
        icon: PackageCheck,
        title: "Receive & Play",
        desc: "Get your code or order update quickly, track anytime, and jump straight into action.",
    },
];

export default function WhyGamersBDAndHowItWorks() {
    return (
        <section className="py-14 bg-[#1a1a1a] dark:bg-white transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                    <div>
                        <span className="inline-block text-xs font-bold uppercase tracking-wider text-orange-400 dark:text-orange-600 mb-1">
                            How It Works &amp; Support
                        </span>
                        <h2 className="text-2xl md:text-3xl font-bold text-white dark:text-gray-900 font-lato">
                            Smooth Ordering from Start to Finish
                        </h2>
                        <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">
                            Simple steps, transparent information, and reliable assistance whenever you need it.
                        </p>
                    </div>

                    <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-orange-400 hover:text-orange-300 dark:text-orange-600 dark:hover:text-orange-700 transition-colors self-start md:self-auto"
                    >
                        <Headphones className="w-4 h-4" />
                        <span>Need Help? Contact Support</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {STEPS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.step}
                                className="rounded-2xl bg-[#242429] dark:bg-gray-50 border border-white/10 dark:border-gray-200 hover:border-orange-500/40 p-6 transition-colors"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-11 h-11 rounded-xl bg-orange-600/15 text-orange-400 dark:text-orange-600 flex items-center justify-center">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span className="text-xs font-extrabold tracking-widest text-gray-500 dark:text-gray-400">
                                        STEP {item.step}
                                    </span>
                                </div>

                                <h3 className="text-lg font-bold text-white dark:text-gray-900 mb-2">
                                    {item.title}
                                </h3>
                                <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">
                                    {item.desc}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}