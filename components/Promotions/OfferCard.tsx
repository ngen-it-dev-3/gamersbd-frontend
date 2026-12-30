"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Clock } from "lucide-react";
import { copyText, getZonePalette, type CardVariant, type Offer } from "./types";

interface OfferCardProps {
  offer: Offer;
  variant: CardVariant;
  dark: boolean;
}

const SHELL_SIZE: Record<CardVariant, string> = {
  default: "w-[270px] rounded-[20px]",
  clearance: "w-[250px] rounded-[6px]",
  coupon: "w-[320px] rounded-[14px]",
  arch: "w-[260px] rounded-[130px_130px_20px_20px]",
  cut: "w-[340px] rounded-[20px_60px_20px_20px]",
  large: "w-[440px] rounded-[28px]",
};

const INNER_PAD: Record<CardVariant, string> = {
  default: "p-[22px]",
  clearance: "px-5 pb-5 pt-[18px]",
  coupon: "px-[26px] py-[22px]",
  arch: "px-[30px] pb-[22px] pt-[58px]",
  cut: "p-[22px]",
  large: "p-[28px]",
};

export function OfferCard({ offer, variant, dark }: OfferCardProps) {
  const palette = getZonePalette(offer.zone, dark);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!offer.code) return;
    if (await copyText(offer.code)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const bigSize = variant === "large"
    ? "text-[72px]"
    : offer.big.length > 5
      ? "text-[52px]"
      : variant === "clearance"
        ? "text-[56px]"
        : "text-[64px]";

  return (
    <article
      className={`relative h-[340px] flex-none snap-start overflow-hidden font-sans flex flex-col ${SHELL_SIZE[variant]}`}
      style={{
        backgroundColor: palette.cardBg,
        border: variant === "default" ? `2px solid ${palette.accent}` : "0",
        boxShadow: dark ? "none" : "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
      }}
    >
      {variant === "clearance" && (
        <div
          aria-hidden="true"
          className="h-4 flex-none"
          style={{
            background: `repeating-linear-gradient(-45deg, ${palette.accent} 0px, ${palette.accent} 12px, ${dark ? "#121212" : "#1f2937"} 12px, ${dark ? "#121212" : "#1f2937"} 24px)`,
          }}
        />
      )}
      {offer.code && (
        <>
          <div aria-hidden="true" className="absolute -left-[14px] top-[250px] h-7 w-7 rounded-full" style={{ backgroundColor: dark ? "#121212" : "#f8fafc" }} />
          <div aria-hidden="true" className="absolute -right-[14px] top-[250px] h-7 w-7 rounded-full" style={{ backgroundColor: dark ? "#121212" : "#f8fafc" }} />
        </>
      )}
      <div className={`flex min-h-0 flex-1 flex-col gap-2 ${INNER_PAD[variant]}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="whitespace-nowrap rounded-full px-2.5 py-[5px] text-[11px] font-bold uppercase tracking-[0.06em]" style={{ backgroundColor: palette.accent, color: palette.chipText }}>
            {offer.type}
          </span>
          <span className="whitespace-nowrap text-xs font-semibold" style={{ color: palette.accent }}>{offer.zone}</span>
        </div>
        <div className={`mt-2 font-['Space_Grotesk'] font-bold leading-none ${bigSize}`} style={{ color: palette.accent }}>{offer.big}</div>
        <h3 className="mt-1 text-[17px] font-semibold leading-[1.3]" style={{ color: dark ? "#f5f5f5" : "#0f172a" }}>{offer.title}</h3>
        <p className="m-0 text-[13px] leading-[1.45]" style={{ color: palette.softText }}>{offer.description}</p>
        <div className="flex-1" />
        {offer.endsIn && (
          <div className="flex items-center gap-2 text-[13px]" style={{ color: dark ? "#d6d6d6" : "#475569" }}>
            <Clock className="h-4 w-4" /> Ends in <strong className="font-['Space_Grotesk'] text-base" style={{ color: palette.accent }}>{offer.endsIn}</strong>
          </div>
        )}
        {offer.stockLeft != null && (
          <div className="flex flex-col gap-1.5">
            <div className="text-xs" style={{ color: dark ? "#d6d6d6" : "#475569" }}>Only <strong style={{ color: palette.accent }}>{offer.stockLeft}%</strong> stock left</div>
            <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: dark ? "#121212" : "#e5e7eb" }}>
              <div className="h-2 rounded-full" style={{ width: `${offer.stockLeft}%`, backgroundColor: palette.accent }} />
            </div>
          </div>
        )}
        {offer.code && (
          <div className="flex items-center gap-2 border-t-[1.5px] border-dashed pt-2.5" style={{ borderColor: dark ? "#4a4a4a" : "#cbd5e1" }}>
            <div className="flex-1 rounded-[10px] border-[1.5px] border-dashed px-3 py-2.5 font-['Space_Grotesk'] text-base font-bold tracking-[0.08em]" style={{ borderColor: palette.accent, color: dark ? "#f5f5f5" : "#0f172a", backgroundColor: dark ? "transparent" : "#f8fafc" }}>
              {offer.code}
            </div>
            <button type="button" onClick={handleCopy} aria-label={copied ? `Copied ${offer.code}` : `Copy code ${offer.code}`} className="inline-flex h-11 min-w-[74px] items-center justify-center gap-1.5 rounded-[10px] px-3.5 text-[13px] font-bold transition active:scale-95" style={{ backgroundColor: palette.accent, color: palette.chipText }}>
              {copied ? <><Check className="h-4 w-4" /><span>Copied</span></> : <span>Copy</span>}
            </button>
          </div>
        )}
        <Link href={`/promotions/${offer.id}`} onClick={(event) => event.stopPropagation()} className="inline-flex min-h-8 items-center text-sm font-semibold no-underline transition hover:opacity-80" style={{ color: palette.accent }}>
          Shop the offer →
        </Link>
      </div>
    </article>
  );
}
