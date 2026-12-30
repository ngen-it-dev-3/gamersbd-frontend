import Link from "next/link";
import type { ReactNode } from "react";
import { CardSlider } from "./CardSlider";

interface PromotionSectionProps {
  title: string;
  eyebrow: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  dark: boolean;
  background: string;
  accent?: string;
  children: ReactNode;
}

export function PromotionSection({ title, eyebrow, description, actionLabel, actionHref, dark, background, accent, children }: PromotionSectionProps) {
  return (
    <section className="flex flex-col gap-[18px] rounded-[28px] py-7 pl-7 pr-0" style={{ backgroundColor: background }}>
      <div className="flex flex-wrap items-end justify-between gap-4 pr-7">
        <div>
          <div className="text-xs font-bold tracking-[0.14em]" style={{ color: accent ?? (dark ? "#f5f5f5" : "#a16207") }}>{eyebrow}</div>
          <h2 className="mt-1 font-['Space_Grotesk'] text-[34px] leading-[1.1]" style={{ color: dark ? "#f5f5f5" : "#111827" }}>{title}</h2>
          <p className="mt-1.5 text-sm" style={{ color: dark ? "#bdbdbd" : "#4b5563" }}>{description}</p>
        </div>
        <Link href={actionHref} className="inline-flex min-h-11 items-center text-sm font-semibold no-underline transition hover:opacity-80" style={{ color: accent ?? (dark ? "#f5f5f5" : "#111827") }}>{actionLabel}</Link>
      </div>
      <CardSlider dark={dark}>{children}</CardSlider>
    </section>
  );
}
