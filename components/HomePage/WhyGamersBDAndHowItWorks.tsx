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
    pill: "border-orange-500/25 bg-orange-50 text-orange-700 dark:border-orange-400/35 dark:bg-orange-500/20 dark:text-orange-200",
    iconBox:
      "bg-orange-500/15 text-orange-600 group-hover:bg-orange-500 group-hover:text-white dark:text-orange-400 dark:group-hover:bg-orange-500 dark:group-hover:text-white",
    borderHover:
      "hover:border-orange-500/50 hover:shadow-orange-950/15 dark:hover:border-orange-400/60 dark:hover:shadow-black/40",
  },
  {
    step: "02",
    icon: CreditCard,
    title: "Checkout Securely",
    desc: "Add items to your cart, confirm your details, and complete your order smoothly.",
    badge: "Pay & Confirm",
    accent: "from-cyan-500 to-sky-500",
    pill: "border-sky-500/25 bg-sky-50 text-sky-700 dark:border-cyan-400/35 dark:bg-cyan-500/20 dark:text-cyan-200",
    iconBox:
      "bg-sky-500/15 text-sky-600 group-hover:bg-sky-500 group-hover:text-white dark:bg-cyan-500/15 dark:text-cyan-400 dark:group-hover:bg-cyan-500 dark:group-hover:text-white",
    borderHover:
      "hover:border-sky-500/50 hover:shadow-sky-950/15 dark:hover:border-cyan-400/60 dark:hover:shadow-black/40",
  },
  {
    step: "03",
    icon: PackageCheck,
    title: "Receive & Play",
    desc: "Get your code or order update quickly, track anytime, and jump straight into action.",
    badge: "Instant Action",
    accent: "from-emerald-500 to-teal-500",
    pill: "border-emerald-500/25 bg-emerald-50 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/20 dark:text-emerald-200",
    iconBox:
      "bg-emerald-500/15 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white dark:text-emerald-400 dark:group-hover:bg-emerald-500 dark:group-hover:text-white",
    borderHover:
      "hover:border-emerald-500/50 hover:shadow-emerald-950/15 dark:hover:border-emerald-400/60 dark:hover:shadow-black/40",
  },
];

export default function WhyGamersBDAndHowItWorks() {
  return (
    <section className="relative overflow-hidden bg-white text-[#0f172a] px-4 py-14 transition-colors duration-300 dark:bg-[#1a1a1a] dark:text-[#f8fafc] sm:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Header Row */}
        <div className="mb-10 flex flex-col gap-4 border-b border-gray-200 pb-6 transition-colors duration-200 dark:border-white/10 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              How It Works &amp; Support
            </span>
            <h2 className="font-lato mt-2.5 text-2xl font-black tracking-tight text-[#0f172a] transition-colors duration-200 dark:text-white sm:text-3xl">
              Smooth Ordering from Start to Finish
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#475569] transition-colors duration-200 dark:text-gray-300">
              Simple steps, transparent information, and reliable assistance
              whenever you need it.
            </p>
          </div>

          <Link
            href="/contact"
            className="group/btn inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-orange-500/25 bg-gray-50 px-4 py-2.5 text-xs font-extrabold text-orange-600 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/50 hover:bg-orange-50 hover:shadow-md active:scale-[0.98] dark:border-orange-400/35 dark:bg-[#242429] dark:text-orange-300 dark:hover:border-orange-400/60 dark:hover:bg-orange-500/15 md:self-auto sm:text-sm"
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
            className="pointer-events-none absolute top-14 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-orange-500/30 via-sky-500/30 to-emerald-500/30 md:block"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-gray-200 bg-white text-[#0f172a] p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl dark:border-white/10 dark:bg-[#242429] dark:text-[#f8fafc] ${item.borderHover}`}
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
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition-transform duration-200 group-hover:scale-105 ${item.pill}`}
                      >
                        {item.badge}
                      </span>
                      <span className="text-xs font-black tracking-widest text-gray-500 transition-colors duration-200 group-hover:text-[#0f172a] dark:text-gray-400 dark:group-hover:text-gray-200">
                        STEP {item.step}
                      </span>
                    </div>
                  </div>

                  <h3 className="mb-2 text-lg font-extrabold tracking-tight text-[#0f172a] transition-colors duration-200 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#475569] transition-colors duration-200 dark:text-gray-300">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-3.5 text-[11px] font-bold uppercase tracking-wider text-gray-500 transition-colors duration-200 dark:border-white/10 dark:text-gray-400">
                  <span>Step {item.step} of 03</span>
                  <span className="inline-flex items-center gap-1 text-[#0f172a] transition-transform duration-200 group-hover:translate-x-1 dark:text-gray-300">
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