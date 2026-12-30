"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDownTrayIcon, ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { homeSettingsService } from "@/services/homeSettings.service";
import type {
  FreeResourceItem,
  FreeResourcesSection as FreeResourcesSettings,
} from "@/types/homeSettings.types";

const FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

const isSafeLink = (value: string): boolean =>
  (value.startsWith("/") && !value.startsWith("//")) || /^https:\/\//i.test(value);

const ResourceLink = ({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className: string;
}) => {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
};

const ResourceCard = ({ item }: { item: FreeResourceItem }) => {
  const [imageSrc, setImageSrc] = useState(item.imageUrl || FALLBACK_IMAGE);
  const isGame = item.kind === "game";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-orange-500/50">
      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={imageSrc}
          alt={item.title}
          loading="lazy"
          onError={() => {
            if (imageSrc !== FALLBACK_IMAGE) setImageSrc(FALLBACK_IMAGE);
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-slate-950/75 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
          {isGame ? "Free game" : "Free resource"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="line-clamp-2 text-base font-extrabold text-slate-900 dark:text-white">
          {item.title}
        </h3>
        {item.description && (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {item.description}
          </p>
        )}
        <ResourceLink
          href={item.linkUrl}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          {isGame ? (
            <ArrowTopRightOnSquareIcon className="h-4 w-4" />
          ) : (
            <ArrowDownTrayIcon className="h-4 w-4" />
          )}
          {item.linkText || (isGame ? "Play now" : "Open")}
        </ResourceLink>
      </div>
    </article>
  );
};

const FreeResourcesSection = () => {
  const [settings, setSettings] = useState<FreeResourcesSettings | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    homeSettingsService
      .getSettings()
      .then((data) => {
        if (active) setSettings(data.freeResources ?? null);
      })
      .catch((error: unknown) => {
        console.error("Could not load homepage free resources:", error);
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return (
      <p
        role="status"
        className="mx-auto my-6 max-w-7xl px-4 text-sm text-slate-500 dark:text-slate-400 sm:px-6 lg:px-8"
      >
        Free games and resources are temporarily unavailable.
      </p>
    );
  }

  if (!settings?.enabled) return null;

  const items = (settings.items ?? [])
    .filter(
      (item) =>
        item.title.trim() &&
        isSafeLink(item.linkUrl) &&
        (!item.imageUrl || isSafeLink(item.imageUrl)),
    )
    .sort((left, right) => left.order - right.order);

  if (items.length === 0) return null;

  return (
    <section className="my-12 sm:my-16" aria-labelledby="free-resources-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[0.2em] text-orange-600 dark:text-orange-400">
              Curated for you
            </p>
            <h2
              id="free-resources-heading"
              className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl"
            >
              {settings.title || "Free Games & Resources"}
            </h2>
            {settings.description && (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {settings.description}
              </p>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item, index) => (
            <ResourceCard key={item._id || `${item.kind}-${index}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FreeResourcesSection;
