// app/(main)/offers/[id]/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Check,
    Clock,
    Copy,
    Info,
    Share2,
    ShoppingBag,
    Sparkles,
} from "lucide-react";
import {
    OFFERS,
    ZONE_ACCENT,
    copyText,
    type Offer,
} from "../offersData";

/* ----------------------------- Helper Components -------------------------- */

function CopyCodeButton({
    code,
    accent,
    chipText,
}: {
    code: string;
    accent: string;
    chipText: string;
}) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const ok = await copyText(code);
        if (ok) {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-12 min-w-[130px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold shadow-lg transition active:scale-95"
            style={{ backgroundColor: accent, color: chipText }}
        >
            {copied ? (
                <>
                    <Check className="h-4 w-4" />
                    Copied!
                </>
            ) : (
                <>
                    <Copy className="h-4 w-4" />
                    Copy Code
                </>
            )}
        </button>
    );
}

/* --------------------------------- Page ----------------------------------- */

export default function OfferDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [dark, setDark] = useState(false);
    const [offer, setOffer] = useState<Offer | null>(null);
    const [relatedOffers, setRelatedOffers] = useState<Offer[]>([]);
    const [shareCopied, setShareCopied] = useState(false);

    // Theme Sync
    useEffect(() => {
        const sync = () => {
            const isDark =
                document.documentElement.getAttribute("data-theme") === "dark" ||
                document.documentElement.classList.contains("dark") ||
                document.documentElement.classList.contains("dark-theme");
            setDark(isDark);
        };
        sync();
        const obs = new MutationObserver(sync);
        obs.observe(document.documentElement, { attributes: true });
        return () => obs.disconnect();
    }, []);

    // Resolve Params + Data
    useEffect(() => {
        params.then(({ id }) => {
            const found = OFFERS.find((o) => o.id === id);
            if (!found) {
                notFound();
            } else {
                setOffer(found);
                // একই জোনের অপর অফারগুলো খুঁজে বের করা (সর্বোচ্চ ৪টি)
                const related = OFFERS.filter(
                    (o) => o.zone === found.zone && o.id !== found.id
                ).slice(0, 4);
                setRelatedOffers(related);
            }
        });
    }, [params]);

    // Share Handler
    const handleShare = async () => {
        if (typeof window === "undefined") return;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: offer?.title,
                    text: `Check out this offer: ${offer?.title} - ${offer?.big} off!`,
                    url: window.location.href,
                });
            } catch (err) {
                // user cancelled share
            }
        } else {
            const ok = await copyText(window.location.href);
            if (ok) {
                setShareCopied(true);
                window.setTimeout(() => setShareCopied(false), 2000);
            }
        }
    };

    if (!offer) return null; // Suspense বা notFound() হ্যান্ডেল করবে

    const accent = ZONE_ACCENT[offer.zone][dark ? "dark" : "light"];
    const chipText = dark ? "#111111" : "#ffffff";

    // Dual Theme Tokens
    const T = {
        pageBg: dark ? "#0a0a0b" : "#ffffff",
        pageText: dark ? "#f5f5f5" : "#111827",
        cardBg: dark ? "#1c1c1c" : "#ffffff",
        cardBorder: dark ? "#2e2e2e" : "#e5e7eb",
        subCardBg: dark ? "#141414" : "#f8fafc",
        muted: dark ? "#bdbdbd" : "#4b5563",
        subtle: dark ? "#8f8f8f" : "#6b7280",
    };

    const isEnding = !!offer.endsIn;
    const isClearance = offer.stockLeft != null;
    const isCoupon = !!offer.code;

    return (
        <main
            className="mx-auto flex max-w-[1320px] flex-col gap-10 px-6 pb-24 pt-8 transition-colors duration-300"
            style={{ backgroundColor: T.pageBg, color: T.pageText }}
        >
            {/* Top Navigation */}
            <div className="flex items-center justify-between">
                <Link
                    href="/offers"
                    className="inline-flex items-center gap-2 text-sm font-semibold transition hover:opacity-80"
                    style={{ color: T.subtle }}
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Offers Hub
                </Link>

                <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition hover:opacity-80"
                    style={{
                        backgroundColor: T.cardBg,
                        borderColor: T.cardBorder,
                        color: T.pageText,
                    }}
                >
                    {shareCopied ? (
                        <>
                            <Check className="h-4 w-4 text-emerald-500" />
                            Link Copied!
                        </>
                    ) : (
                        <>
                            <Share2 className="h-4 w-4" />
                            Share Offer
                        </>
                    )}
                </button>
            </div>

            {/* Main Offer Hero */}
            <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Left: Main Offer Box */}
                <div
                    className="col-span-1 flex flex-col justify-between gap-8 rounded-3xl p-8 lg:col-span-2 lg:p-10"
                    style={{
                        backgroundColor: T.cardBg,
                        border: `1px solid ${T.cardBorder}`,
                        boxShadow: dark
                            ? "0 10px 40px rgba(0,0,0,0.5)"
                            : "0 4px 24px rgba(0,0,0,0.06)",
                    }}
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <span
                                    className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
                                    style={{ backgroundColor: accent, color: chipText }}
                                >
                                    {offer.type}
                                </span>
                                <span
                                    className="rounded-full border px-3 py-1 text-xs font-semibold"
                                    style={{
                                        borderColor: T.cardBorder,
                                        color: accent,
                                    }}
                                >
                                    {offer.zone} Zone Exclusive
                                </span>
                            </div>

                            {isEnding && (
                                <div
                                    className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                                    style={{
                                        backgroundColor: dark ? "rgba(255,255,255,0.06)" : "#f3f4f6",
                                        color: T.muted,
                                    }}
                                >
                                    <Clock className="h-3.5 w-3.5" style={{ color: accent }} />
                                    Ends in <strong style={{ color: accent }}>{offer.endsIn}</strong>
                                </div>
                            )}
                        </div>

                        <div
                            className="mt-8 font-['Space_Grotesk'] text-[72px] font-bold leading-none sm:text-[96px]"
                            style={{ color: accent }}
                        >
                            {offer.big}
                        </div>

                        <h1 className="mt-4 font-['Space_Grotesk'] text-3xl font-bold leading-tight sm:text-4xl">
                            {offer.title}
                        </h1>
                        <p className="mt-3 max-w-2xl text-base leading-relaxed" style={{ color: T.muted }}>
                            {offer.description}
                        </p>

                        {isClearance && (
                            <div className="mt-6 max-w-md">
                                <div className="flex items-center justify-between text-xs font-medium" style={{ color: T.muted }}>
                                    <span>Limited Stock</span>
                                    <span>
                                        Only <strong style={{ color: accent }}>{offer.stockLeft}%</strong> left
                                    </span>
                                </div>
                                <div
                                    className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full"
                                    style={{ backgroundColor: dark ? "#121212" : "#e5e7eb" }}
                                >
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${offer.stockLeft}%`,
                                            backgroundColor: accent,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Coupon Code Action Block */}
                    {isCoupon && (
                        <div
                            className="mt-6 flex flex-col gap-4 rounded-2xl border border-dashed p-5 sm:flex-row sm:items-center sm:justify-between"
                            style={{
                                borderColor: accent,
                                backgroundColor: dark
                                    ? "rgba(255,255,255,0.02)"
                                    : "#f8fafc",
                            }}
                        >
                            <div>
                                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: T.subtle }}>
                                    Use Coupon Code at Checkout
                                </div>
                                <div
                                    className="mt-1 font-['Space_Grotesk'] text-2xl font-bold tracking-widest"
                                    style={{ color: T.pageText }}
                                >
                                    {offer.code}
                                </div>
                            </div>
                            <CopyCodeButton code={offer.code!} accent={accent} chipText={chipText} />
                        </div>
                    )}

                    {/* CTA Buttons */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t pt-6" style={{ borderColor: T.cardBorder }}>
                        <Link
                            href="/shop"
                            className="inline-flex h-12 items-center gap-2 rounded-xl px-8 text-sm font-bold shadow-md transition hover:brightness-110 active:scale-95"
                            style={{ backgroundColor: accent, color: chipText }}
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Shop the offer →
                        </Link>
                    </div>
                </div>

                {/* Right: Info & How-to-Claim Sidebar */}
                <div className="flex flex-col gap-6">
                    {/* How to Claim Card */}
                    <div
                        className="rounded-3xl p-6"
                        style={{
                            backgroundColor: T.cardBg,
                            border: `1px solid ${T.cardBorder}`,
                        }}
                    >
                        <h3 className="flex items-center gap-2 font-['Space_Grotesk'] text-lg font-bold">
                            <Sparkles className="h-5 w-5" style={{ color: accent }} />
                            How to Claim
                        </h3>
                        <ol className="mt-4 flex flex-col gap-4 text-sm" style={{ color: T.muted }}>
                            <li className="flex gap-3">
                                <span
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                                    style={{ backgroundColor: accent, color: chipText }}
                                >
                                    1
                                </span>
                                <span>
                                    {isCoupon
                                        ? `Copy the coupon code "${offer.code}" from above.`
                                        : "Click on 'Shop the offer' to visit the eligible collection."}
                                </span>
                            </li>
                            <li className="flex gap-3">
                                <span
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                                    style={{ backgroundColor: accent, color: chipText }}
                                >
                                    2
                                </span>
                                <span>Add your favourite items from {offer.zone} Zone to your cart.</span>
                            </li>
                            <li className="flex gap-3">
                                <span
                                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                                    style={{ backgroundColor: accent, color: chipText }}
                                >
                                    3
                                </span>
                                <span>
                                    {isCoupon
                                        ? "Paste the code at checkout and click Apply to get your discount."
                                        : "The discount will be applied automatically at checkout."}
                                </span>
                            </li>
                        </ol>
                    </div>

                    {/* Terms & Conditions */}
                    <div
                        className="rounded-3xl p-6"
                        style={{
                            backgroundColor: T.subCardBg,
                            border: `1px solid ${T.cardBorder}`,
                        }}
                    >
                        <h3 className="flex items-center gap-2 font-['Space_Grotesk'] text-base font-bold">
                            <Info className="h-4 w-4" style={{ color: accent }} />
                            Offer Terms
                        </h3>
                        <ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed" style={{ color: T.subtle }}>
                            <li>• Valid for a limited time only or while stocks last.</li>
                            <li>• Applicable only on selected products in the {offer.zone} Zone.</li>
                            <li>• Cannot be clubbed with other promotional offers or coupons.</li>
                            <li>• GamersBD reserves the right to modify or cancel the offer.</li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Related Offers (More from this Zone) */}
            {relatedOffers.length > 0 && (
                <section className="flex flex-col gap-6 border-t pt-10" style={{ borderColor: T.cardBorder }}>
                    <div className="flex items-end justify-between">
                        <div>
                            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                                More deals
                            </div>
                            <h2 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold">
                                More from {offer.zone} Zone
                            </h2>
                        </div>
                        <Link
                            href={`/offers/zone/${offer.zone.toLowerCase()}`}
                            className="text-sm font-semibold hover:opacity-80"
                            style={{ color: accent }}
                        >
                            See all in {offer.zone} →
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {relatedOffers.map((rel) => (
                            <Link
                                key={rel.id}
                                href={`/offers/${rel.id}`}
                                className="group flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-1"
                                style={{
                                    backgroundColor: T.cardBg,
                                    border: `1px solid ${T.cardBorder}`,
                                }}
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span
                                            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                                            style={{ backgroundColor: accent, color: chipText }}
                                        >
                                            {rel.type}
                                        </span>
                                        <span className="text-xs font-semibold" style={{ color: accent }}>
                                            {rel.zone}
                                        </span>
                                    </div>
                                    <div
                                        className="mt-4 font-['Space_Grotesk'] text-4xl font-bold leading-none"
                                        style={{ color: accent }}
                                    >
                                        {rel.big}
                                    </div>
                                    <h3 className="mt-2 text-base font-semibold">{rel.title}</h3>
                                    <p className="mt-1 line-clamp-2 text-xs" style={{ color: T.muted }}>
                                        {rel.description}
                                    </p>
                                </div>

                                <div className="mt-4 inline-flex items-center text-xs font-bold" style={{ color: accent }}>
                                    View offer <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}