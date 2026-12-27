"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
    RotateCcw,
    ShieldCheck,
    PackageCheck,
    AlertTriangle,
    Clock,
    CreditCard,
    Mail,
    MapPin,
    ChevronRight,
    Home,
} from "lucide-react";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import { useLanguage } from "@/app/contexts/languageContext";

function useResolvedDarkMode(): boolean {
    const { resolvedTheme, theme } = useTheme();
    const [domDark, setDomDark] = useState(false);

    useEffect(() => {
        const readDomTheme = () => {
            if (typeof document === "undefined") return false;
            const root = document.documentElement;
            return (
                root.getAttribute("data-theme") === "dark" ||
                root.classList.contains("dark")
            );
        };

        setDomDark(readDomTheme());

        if (typeof document === "undefined") return;
        const observer = new MutationObserver(() => {
            setDomDark(readDomTheme());
        });
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["class", "data-theme"],
        });

        return () => observer.disconnect();
    }, [resolvedTheme, theme]);

    return (
        resolvedTheme === "dark" ||
        theme === "dark" ||
        (resolvedTheme !== "light" && domDark)
    );
}

const ReturnPolicyPage = () => {
    const isDark = useResolvedDarkMode();
    const pathname = usePathname();
    const storefrontTheme = getStorefrontTheme(pathname);
    const { settings } = usePublicSiteSettings();
    const { t } = useLanguage();

    const brandName = settings?.siteName?.trim() || "GamersBD";
    const supportEmail =
        settings?.contactEmail?.trim() || "support@gamersbd.com";
    const supportAddress =
        settings?.contactAddress?.trim() ||
        "Mahfuza Tower (5th Floor), 36 - 37, Probal Housing, Ring Road, Adabor, Mohammadpur, Dhaka 1207";

    const pageStyle: React.CSSProperties = {
        backgroundColor: isDark ? "#121318" : "#f8fafc",
        color: isDark ? "#f8fafc" : "#0f172a",
        ["--storefront-accent" as string]: storefrontTheme.accent,
    };

    const cardStyle: React.CSSProperties = {
        backgroundColor: isDark ? "#1e2028" : "#ffffff",
        borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
        color: isDark ? "#f8fafc" : "#0f172a",
    };

    const highlights = [
        {
            icon: Clock,
            label: t("Return Window"),
            value: t("7 Calendar Days"),
            detail: t("From the date of order delivery"),
        },
        {
            icon: PackageCheck,
            label: t("Item Condition"),
            value: t("Unused & Sealed"),
            detail: t("Original packaging, tags & accessories intact"),
        },
        {
            icon: CreditCard,
            label: t("Refund Processing"),
            value: t("3–7 Business Days"),
            detail: t("After inspection passes quality check"),
        },
        {
            icon: ShieldCheck,
            label: t("Defective / Wrong Item"),
            value: t("Priority Replacement"),
            detail: t("Zero return fee if we made an error"),
        },
    ];

    const returnSteps = [
        {
            step: "01",
            title: t("Request a Return"),
            description: t(
                "Reach out to our support team with your order number, item details, and clear photos or a brief unboxing video if the item arrived damaged or defective.",
            ),
        },
        {
            step: "02",
            title: t("Receive Return Instructions"),
            description: t(
                "Once eligible, we will confirm return approval and share instructions for dropping off or sending the package back safely.",
            ),
        },
        {
            step: "03",
            title: t("Quality & Condition Check"),
            description: t(
                "Our team inspects the returned product to verify that all seals, cables, manuals, and accessories are present and undamaged.",
            ),
        },
        {
            step: "04",
            title: t("Refund or Exchange"),
            description: t(
                "After approval, we issue your replacement or refund via your original payment method or store credit, minus applicable shipping charges where noted.",
            ),
        },
    ];

    return (
        <div
            style={pageStyle}
            className="min-h-screen transition-colors duration-300"
        >
            {/* Hero Banner */}
            <section
                className="relative overflow-hidden border-b py-12 sm:py-16"
                style={{
                    background: isDark
                        ? "linear-gradient(135deg, rgba(223, 132, 35, 0.16) 0%, rgba(124, 58, 237, 0.14) 55%, rgba(18, 19, 24, 0.96) 100%)"
                        : "linear-gradient(135deg, rgba(223, 132, 35, 0.14) 0%, rgba(79, 70, 229, 0.10) 55%, rgba(255, 255, 255, 0.96) 100%)",
                    borderColor: isDark
                        ? "rgba(255,255,255,0.10)"
                        : "rgba(15,23,42,0.10)",
                }}
            >
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex flex-wrap items-center gap-2 text-sm"
                    >
                        <Link
                            href="/"
                            className="flex items-center gap-1 text-slate-600 transition-colors hover:text-[var(--storefront-accent)] dark:text-slate-400"
                        >
                            <Home className="h-4 w-4" />
                            <span>{t("Home")}</span>
                        </Link>
                        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-600" />
                        <span className="font-semibold text-[var(--storefront-accent)]">
                            {t("Return Policy")}
                        </span>
                    </nav>

                    <div className="max-w-3xl">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{brandName}</span>
                        </div>
                        <h1
                            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                            className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl"
                        >
                            {t("Return & Refund Policy")}
                        </h1>
                        <p
                            style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                            className="mt-4 text-base leading-relaxed sm:text-lg"
                        >
                            {t(
                                "We want every order from {brand} to arrive in top condition. Review our return eligibility rules, non-returnable digital items, and refund timeline below.",
                            ).replace("{brand}", brandName)}
                        </p>
                        <p
                            style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                            className="mt-3 text-xs sm:text-sm"
                        >
                            {t("Last updated: December 2026")}
                        </p>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
                {/* Quick Highlights Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {highlights.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.label}
                                style={cardStyle}
                                className="rounded-2xl border p-5 shadow-sm transition-colors duration-300"
                            >
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--storefront-accent)]/15 text-[var(--storefront-accent)]">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <p
                                    style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                                    className="text-xs font-semibold uppercase tracking-wider"
                                >
                                    {item.label}
                                </p>
                                <p
                                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                                    className="mt-1 text-lg font-bold"
                                >
                                    {item.value}
                                </p>
                                <p
                                    style={{ color: isDark ? "#94a3b8" : "#475569" }}
                                    className="mt-1 text-xs leading-relaxed"
                                >
                                    {item.detail}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Section 1: Eligibility */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <h2
                        style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                        className="text-xl font-bold sm:text-2xl"
                    >
                        1. {t("Eligibility for Physical Returns")}
                    </h2>
                    <p
                        style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                        className="mt-3 text-sm leading-relaxed sm:text-base"
                    >
                        {t(
                            "Eligible physical hardware, gaming peripherals, and merchandise may be returned within 7 calendar days of delivery if all of the following conditions are met:",
                        )}
                    </p>
                    <ul
                        style={{ color: isDark ? "#cbd5e1" : "#334155" }}
                        className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed sm:text-base"
                    >
                        <li>
                            {t(
                                "The item is unused, unactivated, and in the exact same condition you received it.",
                            )}
                        </li>
                        <li>
                            {t(
                                "Factory security seals, protective films, and original retail packaging are intact and unbroken.",
                            )}
                        </li>
                        <li>
                            {t(
                                "All included cables, adapters, manuals, promotional inserts, and freebies are returned together.",
                            )}
                        </li>
                        <li>
                            {t(
                                "You provide valid proof of purchase such as your order number or receipt.",
                            )}
                        </li>
                    </ul>
                </section>

                {/* Section 2: Non-Returnable Items */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-amber-500" />
                        <div>
                            <h2
                                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                                className="text-xl font-bold sm:text-2xl"
                            >
                                2. {t("Non-Returnable & Final Sale Items")}
                            </h2>
                            <p
                                style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                                className="mt-3 text-sm leading-relaxed sm:text-base"
                            >
                                {t(
                                    "For security, hygiene, and licensing reasons, the following items cannot be returned or refunded once delivered or issued:",
                                )}
                            </p>
                            <ul
                                style={{ color: isDark ? "#cbd5e1" : "#334155" }}
                                className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed sm:text-base"
                            >
                                <li>
                                    {t(
                                        "Digital game keys, CD keys, account top-ups, wallet codes, subscriptions, and e-gift cards once revealed, redeemed, or delivered.",
                                    )}
                                </li>
                                <li>
                                    {t(
                                        "Physical game discs or software with broken factory seals or redeemed activation codes.",
                                    )}
                                </li>
                                <li>
                                    {t(
                                        "In-ear earphones, headsets, or personal wearables returned with hygiene seals removed (unless defective on arrival).",
                                    )}
                                </li>
                                <li>
                                    {t(
                                        "Clearance or final-sale items explicitly marked as non-returnable at checkout.",
                                    )}
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Section 3: Damaged, Defective, or Incorrect Orders */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <h2
                        style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                        className="text-xl font-bold sm:text-2xl"
                    >
                        3. {t("Damaged, Defective, or Wrong Items")}
                    </h2>
                    <p
                        style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                        className="mt-3 text-sm leading-relaxed sm:text-base"
                    >
                        {t(
                            "If you receive a damaged package, a manufacturing defect, or the wrong product, please contact us within 24 hours of delivery. We strongly recommend recording a clear unboxing video when opening parcels so we can resolve your claim quickly. When verified, we will arrange a replacement or full refund at no extra return fee.",
                        )}
                    </p>
                </section>

                {/* Section 4: How to Return */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <h2
                        style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                        className="text-xl font-bold sm:text-2xl"
                    >
                        4. {t("How to Initiate a Return")}
                    </h2>
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {returnSteps.map((item) => (
                            <div
                                key={item.step}
                                style={{
                                    backgroundColor: isDark ? "#15171d" : "#f8fafc",
                                    borderColor: isDark
                                        ? "rgba(255,255,255,0.08)"
                                        : "rgba(15,23,42,0.08)",
                                }}
                                className="rounded-xl border p-5"
                            >
                                <span className="text-xs font-extrabold tracking-widest text-[var(--storefront-accent)]">
                                    {t("STEP")} {item.step}
                                </span>
                                <h3
                                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                                    className="mt-1 text-base font-semibold"
                                >
                                    {item.title}
                                </h3>
                                <p
                                    style={{ color: isDark ? "#94a3b8" : "#475569" }}
                                    className="mt-2 text-sm leading-relaxed"
                                >
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section 5: Refunds & Shipping Fees */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <h2
                        style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                        className="text-xl font-bold sm:text-2xl"
                    >
                        5. {t("Refunds & Shipping Charges")}
                    </h2>
                    <p
                        style={{ color: isDark ? "#cbd5e1" : "#475569" }}
                        className="mt-3 text-sm leading-relaxed sm:text-base"
                    >
                        {t(
                            "Once your return passes inspection, refunds are issued back to your original payment method or as store credit within 3 to 7 business days (bank or payment gateway posting times may vary). Original delivery fees are non-refundable unless the return is due to our error or a confirmed defect on arrival.",
                        )}
                    </p>
                </section>

                {/* Contact Card */}
                <section
                    style={cardStyle}
                    className="rounded-2xl border p-6 shadow-sm transition-colors duration-300 sm:p-8"
                >
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="space-y-2">
                            <h2
                                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                                className="text-xl font-bold"
                            >
                                {t("Need Help With a Return?")}
                            </h2>
                            <p
                                style={{ color: isDark ? "#94a3b8" : "#475569" }}
                                className="max-w-xl text-sm leading-relaxed"
                            >
                                {t(
                                    "Have questions about whether your order qualifies for a return or exchange? Reach out to our support team.",
                                )}
                            </p>
                            <div className="flex flex-col gap-2 pt-2 text-sm">
                                <Link
                                    href={`mailto:${supportEmail}`}
                                    className="inline-flex items-center gap-2 font-medium text-[var(--storefront-accent)] hover:underline"
                                >
                                    <Mail className="h-4 w-4 shrink-0" />
                                    <span>{supportEmail}</span>
                                </Link>
                                <span
                                    style={{ color: isDark ? "#94a3b8" : "#475569" }}
                                    className="inline-flex items-start gap-2 text-xs sm:text-sm"
                                >
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--storefront-accent)]" />
                                    <span>{supportAddress}</span>
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/track-order"
                                className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)] dark:border-white/15"
                            >
                                {t("Track Order")}
                            </Link>
                            <Link
                                href="/contact"
                                className="inline-flex items-center justify-center rounded-xl bg-[var(--storefront-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                            >
                                {t("Contact Support")}
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ReturnPolicyPage;