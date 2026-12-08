// components/HomePage/WhyGamersBDAndHowItWorks.tsx
"use client";

import React from "react";
import Link from "next/link";
import {
    Search,
    CreditCard,
    PackageCheck,
    Headphones,
    ArrowRight,
    Sparkles,
} from "lucide-react";

const STEPS = [
    {
        step: "01",
        icon: Search,
        title: "Pick Your Game or Gear",
        desc: "Browse trending titles, gift cards, bundles, and accessories with clear pricing and stock info.",
        badge: "Browse",
        accent: "from-orange-500 to-amber-500",
        pill: "border-orange-400/35 bg-orange-500/20 text-orange-200 dark:border-orange-300 dark:bg-orange-100 dark:text-orange-800",
        iconBox:
            "bg-orange-500/15 text-orange-400 group-hover:bg-orange-500 group-hover:text-white dark:bg-orange-500/10 dark:text-orange-600",
        borderHover:
            "hover:border-orange-400/60 hover:shadow-orange-950/40 dark:hover:border-orange-400 dark:hover:shadow-orange-500/15",
    },
    {
        step: "02",
        icon: CreditCard,
        title: "Checkout Securely",
        desc: "Add items to your cart, confirm your details, and complete your order smoothly.",
        badge: "Pay & Confirm",
        accent: "from-cyan-500 to-sky-500",
        pill: "border-cyan-400/35 bg-cyan-500/20 text-cyan-200 dark:border-sky-300 dark:bg-sky-100 dark:text-sky-800",
        iconBox:
            "bg-cyan-500/15 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white dark:bg-cyan-500/10 dark:text-cyan-600",
        borderHover:
            "hover:border-cyan-400/60 hover:shadow-cyan-950/40 dark:hover:border-sky-400 dark:hover:shadow-sky-500/15",
    },
    {
        step: "03",
        icon: PackageCheck,
        title: "Receive & Play",
        desc: "Get your code or order update quickly, track anytime, and jump straight into action.",
        badge: "Instant Action",
        accent: "from-emerald-500 to-teal-500",
        pill: "border-emerald-400/35 bg-emerald-500/20 text-emerald-200 dark:border-emerald-300 dark:bg-emerald-100 dark:text-emerald-800",
        iconBox:
            "bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-600",
        borderHover:
            "hover:border-emerald-400/60 hover:shadow-emerald-950/40 dark:hover:border-emerald-400 dark:hover:shadow-emerald-500/15",
    },
];

export default function WhyGamersBDAndHowItWorks() {
    return (
        <section className="relative overflow-hidden bg-[#191919] px-4 py-14 transition-colors duration-200 dark:bg-[#fff] sm:py-16">
            <div className="mx-auto max-w-7xl">
                {/* Header Row */}
                <div className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-6 dark:border-slate-200 md:flex-row md:items-end md:justify-between">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-400 dark:bg-orange-500/10 dark:text-orange-600">
                            <Sparkles className="h-3.5 w-3.5" />
                            How It Works &amp; Support
                        </span>
                        <h2 className="font-lato mt-2.5 text-2xl font-black tracking-tight text-white dark:text-slate-900 sm:text-3xl">
                            Smooth Ordering from Start to Finish
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-sm text-slate-300 dark:text-slate-600">
                            Simple steps, transparent information, and reliable assistance
                            whenever you need it.
                        </p>
                    </div>

                    <Link
                        href="/contact"
                        className="group/btn inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-orange-400/35 bg-[#222227] px-4 py-2.5 text-xs font-extrabold text-orange-300 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400/60 hover:bg-orange-500/15 hover:shadow-md dark:border-orange-500/25 dark:bg-white dark:text-orange-600 dark:hover:border-orange-500/50 dark:hover:bg-orange-50/70 md:self-auto sm:text-sm"
                    >
                        <Headphones className="h-4 w-4 transition-transform duration-200 group-hover/btn:scale-110" />
                        <span>Need Help? Contact Support</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                    </Link>
                </div>

                {/* Step Cards Grid */}
                <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
                    {/* Desktop Connector Line */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-14 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-orange-500/30 via-cyan-500/30 to-emerald-500/30 md:block"
                    />

                    {STEPS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.step}
                                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#222227] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-200 dark:bg-[#fff] dark:shadow-2xs ${item.borderHover}`}
                            >
                                {/* Top Gradient Accent Bar */}
                                <span
                                    aria-hidden="true"
                                    className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent} opacity-80 transition-opacity duration-300 group-hover:opacity-100`}
                                />

                                <div>
                                    <div className="mb-5 flex items-center justify-between gap-3">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${item.iconBox}`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${item.pill}`}
                                            >
                                                {item.badge}
                                            </span>
                                            <span className="text-xs font-black tracking-widest text-slate-400 transition-colors duration-200 group-hover:text-slate-200 dark:group-hover:text-slate-700">
                                                STEP {item.step}
                                            </span>
                                        </div>
                                    </div>

                                    <h3 className="mb-2 text-lg font-extrabold tracking-tight text-white dark:text-slate-900">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-slate-300 dark:text-slate-600">
                                        {item.desc}
                                    </p>
                                </div>

                                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-100">
                                    <span>Step {item.step} of 03</span>
                                    <span className="inline-flex items-center gap-1 text-slate-300 transition-transform duration-200 group-hover:translate-x-1 dark:text-slate-500">
                                        <span>Ready</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}