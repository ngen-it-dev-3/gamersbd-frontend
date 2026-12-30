"use client";

import Link from "next/link";
import { Check, Clock, Copy, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { copyText, OFFERS, getZonePalette, type Offer } from "./types";

export default function StaticOfferDetails({ offer }: { offer: Offer }) {
  const [copied, setCopied] = useState(false);
  const palette = getZonePalette(offer.zone, false);
  const related = OFFERS.filter((item) => item.zone === offer.zone && item.id !== offer.id).slice(0, 4);

  const copyCode = async () => {
    if (!offer.code) return;
    if (await copyText(offer.code)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/promotions" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> All promotions
      </Link>
      <section className="mt-6 overflow-hidden rounded-3xl p-8 sm:p-12" style={{ backgroundColor: palette.cardBg, border: `1px solid ${palette.accent}` }}>
        <span className="inline-flex rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: palette.accent, color: palette.chipText }}>{offer.type}</span>
        <div className="mt-5 font-['Space_Grotesk'] text-6xl font-bold" style={{ color: palette.accent }}>{offer.big}</div>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-5xl">{offer.title}</h1>
        <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-300">{offer.description}</p>
        {offer.endsIn && <p className="mt-4 inline-flex items-center gap-2 text-sm"><Clock className="h-4 w-4" /> Ends in {offer.endsIn}</p>}
        {offer.code && (
          <div className="mt-6 flex max-w-md items-center gap-3">
            <code className="flex-1 rounded-xl border border-dashed px-4 py-3 font-bold" style={{ borderColor: palette.accent }}>{offer.code}</code>
            <button type="button" onClick={copyCode} className="inline-flex h-12 items-center gap-2 rounded-xl px-5 font-bold" style={{ backgroundColor: palette.accent, color: palette.chipText }}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}
      </section>
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold">More offers in {offer.zone}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link key={item.id} href={`/promotions/${item.id}`} className="rounded-2xl border p-5 transition hover:-translate-y-0.5">
                <span className="text-xs font-bold" style={{ color: palette.accent }}>{item.type}</span>
                <div className="mt-2 text-3xl font-bold" style={{ color: palette.accent }}>{item.big}</div>
                <h3 className="mt-2 font-bold">{item.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
