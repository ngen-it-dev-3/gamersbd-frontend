"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  aboutPageService,
  type AboutPage,
  type AboutSection,
} from "@/services/admin/aboutPage.service";

const FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

function SectionButton({ section }: { section: AboutSection }) {
  if (!section.buttonText || !section.buttonUrl) return null;
  const className =
    "inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-purple-700 dark:bg-white dark:text-neutral-950 dark:shadow-none dark:hover:bg-purple-100";
  return /^https:\/\//i.test(section.buttonUrl) ? (
    <Link
      href={section.buttonUrl}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {section.buttonText}
      <ArrowRight size={16} />
    </Link>
  ) : (
    <Link href={section.buttonUrl} className={className}>
      {section.buttonText}
      <ArrowRight size={16} />
    </Link>
  );
}

function SectionImage({ section }: { section: AboutSection }) {
  const [imgSrc, setImgSrc] = useState<string | null>(
    section.image?.trim() || null,
  );

  useEffect(() => {
    setImgSrc(section.image?.trim() || null);
  }, [section.image]);

  const handleError = () => {
    if (imgSrc !== FALLBACK_IMAGE) {
      setImgSrc(FALLBACK_IMAGE);
    } else {
      setImgSrc(null);
    }
  };

  return (
    <div className="relative min-h-64 overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-purple-100 via-slate-100 to-indigo-100 dark:border-white/10 dark:from-purple-900/80 dark:via-neutral-900 dark:to-indigo-950">
      {imgSrc ? (
        <Image
          src={imgSrc}
          alt={section.imageAlt || ""}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 50vw"
          onError={handleError}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-40 w-40 rounded-full border border-purple-400/30 bg-purple-500/10 shadow-[0_0_80px_rgba(147,51,234,0.18)] dark:border-purple-300/30 dark:bg-purple-400/10 dark:shadow-[0_0_100px_rgba(168,85,247,0.25)]" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950/15 to-transparent dark:from-neutral-950/35" />
    </div>
  );
}

function AboutSectionView({
  section,
  index,
}: {
  section: AboutSection;
  index: number;
}) {
  const [heroSrc, setHeroSrc] = useState<string | null>(
    section.image?.trim() || null,
  );

  useEffect(() => {
    setHeroSrc(section.image?.trim() || null);
  }, [section.image]);

  if (section.layout === "hero") {
    return (
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-neutral-900 dark:shadow-none">
        {heroSrc && (
          <Image
            src={heroSrc}
            alt={section.imageAlt || ""}
            fill
            priority
            unoptimized
            sizes="100vw"
            onError={() =>
              setHeroSrc((prev) => (prev !== FALLBACK_IMAGE ? FALLBACK_IMAGE : null))
            }
            className="-z-10 object-cover opacity-20 dark:opacity-35"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/95 to-white/75 dark:from-neutral-950 dark:via-neutral-950/90 dark:to-neutral-950/30" />
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32 lg:px-14">
          {section.eyebrow && (
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-purple-700 dark:text-purple-300">
              {section.eyebrow}
            </p>
          )}
          <h1 className="max-w-3xl text-4xl font-black leading-tight text-slate-900 sm:text-6xl dark:text-white">
            {section.title}
          </h1>
          {section.description && (
            <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-7 text-slate-600 sm:text-lg dark:text-neutral-300">
              {section.description}
            </p>
          )}
          <div className="mt-8">
            <SectionButton section={section} />
          </div>
        </div>
      </section>
    );
  }

  if (section.layout === "cta") {
    return (
      <section className="overflow-hidden rounded-[2rem] border border-purple-200 bg-gradient-to-br from-purple-50 via-white to-indigo-50 px-6 py-14 text-center shadow-xs sm:px-12 sm:py-20 dark:border-purple-300/20 dark:from-purple-950 dark:via-neutral-900 dark:to-indigo-950 dark:shadow-none">
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-700 dark:text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="mx-auto max-w-3xl text-3xl font-black text-slate-900 sm:text-5xl dark:text-white">
          {section.title}
        </h2>
        {section.description && (
          <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line leading-7 text-slate-600 dark:text-neutral-300">
            {section.description}
          </p>
        )}
        <div className="mt-8 flex justify-center">
          <SectionButton section={section} />
        </div>
      </section>
    );
  }

  if (section.layout === "center") {
    return (
      <section className="mx-auto max-w-4xl rounded-[2rem]  bg-white px-6 py-12 text-center sm:px-10 sm:py-16  dark:shadow-none">
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-700 dark:text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {section.title}
        </h2>
        {section.description && (
          <p className="mx-auto mt-5 max-w-3xl whitespace-pre-line leading-7 text-slate-600 dark:text-neutral-300">
            {section.description}
          </p>
        )}
        <div className="mt-7 flex justify-center">
          <SectionButton section={section} />
        </div>
      </section>
    );
  }

  const imageOnLeft = index % 2 === 0;
  return (
    <section className="grid items-center gap-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-12 dark:border-white/10 dark:bg-neutral-900/70 dark:shadow-none">
      <div className={imageOnLeft ? "lg:order-1" : "lg:order-2"}>
        <SectionImage section={section} />
      </div>
      <div className={imageOnLeft ? "lg:order-2" : "lg:order-1"}>
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-700 dark:text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl dark:text-white">
          {section.title}
        </h2>
        {section.description && (
          <p className="mt-5 whitespace-pre-line leading-7 text-slate-600 dark:text-neutral-300">
            {section.description}
          </p>
        )}
        <div className="mt-7">
          <SectionButton section={section} />
        </div>
      </div>
    </section>
  );
}

export default function PublicAboutPage() {
  const [page, setPage] = useState<AboutPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    aboutPageService
      .get()
      .then((result) => {
        if (active) setPage(result);
      })
      .catch((fetchError: unknown) => {
        console.error("About Us page fetch failed:", fetchError);
        if (active)
          setError(
            "About Us content could not be loaded. Please try again later.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!page) return;
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    const previousDescription = description?.content;
    document.title = page.metaTitle || page.title;
    if (description && page.metaDescription)
      description.content = page.metaDescription;
    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) {
        description.content = previousDescription;
      }
    };
  }, [page]);

  if (loading) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-20 text-center text-slate-500 dark:text-neutral-400">
        Loading About Us...
      </main>
    );
  }
  if (error || !page) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-20 text-center text-slate-900 dark:text-white">
        <h1 className="text-3xl font-bold">
          {error || "About Us content is unavailable."}
        </h1>
        <Link
          href="/"
          className="mt-6 inline-block font-semibold text-purple-700 hover:text-purple-600 dark:text-purple-300 dark:hover:text-purple-200"
        >
          Return home
        </Link>
      </main>
    );
  }
  if (page.status !== "published") {
    return (
      <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-20 text-center text-slate-600 dark:text-neutral-300">
        This page has not been published yet.
      </main>
    );
  }

  const sections = [...page.sections]
    .filter((section) => section.enabled)
    .sort((left, right) => left.order - right.order);

  return (
    <main className="mx-auto min-h-[60vh] max-w-[1440px]  px-4 py-8 text-slate-900 transition-colors duration-300 sm:px-8 dark:bg-transparent dark:text-white">
      <div className="space-y-5">
        {sections.map((section, index) => (
          <AboutSectionView key={section.id} section={section} index={index} />
        ))}
      </div>
    </main>
  );
}
