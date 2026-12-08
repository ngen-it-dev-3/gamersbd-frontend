"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { aboutPageService, type AboutPage, type AboutSection } from "@/services/admin/aboutPage.service";

function SectionButton({ section }: { section: AboutSection }) {
  if (!section.buttonText || !section.buttonUrl) return null;
  const className =
    "inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-purple-100";
  return /^https:\/\//i.test(section.buttonUrl) ? (
    <a
      href={section.buttonUrl}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {section.buttonText}
      <ArrowRight size={16} />
    </a>
  ) : (
    <Link href={section.buttonUrl} className={className}>
      {section.buttonText}
      <ArrowRight size={16} />
    </Link>
  );
}

function SectionImage({ section }: { section: AboutSection }) {
  return (
    <div className="relative min-h-64 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-purple-900/80 via-neutral-900 to-indigo-950">
      {section.image ? (
        <Image
          src={section.image}
          alt={section.imageAlt || ""}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-40 w-40 rounded-full border border-purple-300/30 bg-purple-400/10 shadow-[0_0_100px_rgba(168,85,247,0.25)]" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-tr from-neutral-950/30 to-transparent" />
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
  if (section.layout === "hero") {
    return (
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/10 bg-neutral-900">
        {section.image && (
          <Image
            src={section.image}
            alt={section.imageAlt || ""}
            fill
            priority
            unoptimized
            sizes="100vw"
            className="-z-10 object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-neutral-950/30" />
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32 lg:px-14">
          {section.eyebrow && (
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.24em] text-purple-300">
              {section.eyebrow}
            </p>
          )}
          <h1 className="max-w-3xl text-4xl font-black leading-tight text-white sm:text-6xl">
            {section.title}
          </h1>
          {section.description && (
            <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-7 text-neutral-300 sm:text-lg">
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
      <section className="overflow-hidden rounded-[2rem] border border-purple-300/20 bg-gradient-to-br from-purple-950 via-neutral-900 to-indigo-950 px-6 py-14 text-center sm:px-12 sm:py-20">
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="mx-auto max-w-3xl text-3xl font-black text-white sm:text-5xl">
          {section.title}
        </h2>
        {section.description && (
          <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line leading-7 text-neutral-300">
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
      <section className="mx-auto max-w-4xl px-5 py-12 text-center sm:py-20">
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
          {section.title}
        </h2>
        {section.description && (
          <p className="mx-auto mt-5 max-w-3xl whitespace-pre-line leading-7 text-neutral-300">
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
    <section className="grid items-center gap-8 rounded-[2rem] border border-white/10 bg-neutral-900/70 p-5 sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-12">
      <div className={imageOnLeft ? "lg:order-1" : "lg:order-2"}>
        <SectionImage section={section} />
      </div>
      <div className={imageOnLeft ? "lg:order-2" : "lg:order-1"}>
        {section.eyebrow && (
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
            {section.eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
          {section.title}
        </h2>
        {section.description && (
          <p className="mt-5 whitespace-pre-line leading-7 text-neutral-300">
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
        if (active) setError("About Us content could not be loaded. Please try again later.");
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
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = page.metaTitle || page.title;
    if (description && page.metaDescription) description.content = page.metaDescription;
    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) {
        description.content = previousDescription;
      }
    };
  }, [page]);

  if (loading) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-20 text-center text-neutral-400">
        Loading About Us...
      </main>
    );
  }
  if (error || !page) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-20 text-center text-white">
        <h1 className="text-3xl font-bold">{error || "About Us content is unavailable."}</h1>
        <Link href="/" className="mt-6 inline-block text-purple-300 hover:text-purple-200">
          Return home
        </Link>
      </main>
    );
  }
  if (page.status !== "published") {
    return (
      <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-20 text-center text-neutral-300">
        This page has not been published yet.
      </main>
    );
  }

  const sections = [...page.sections]
    .filter((section) => section.enabled)
    .sort((left, right) => left.order - right.order);

  return (
    <main className="mx-auto min-h-[60vh] max-w-[1440px] px-4 py-8 text-white sm:px-8">
      <div className="space-y-5">
        {sections.map((section, index) => (
          <AboutSectionView key={section.id} section={section} index={index} />
        ))}
      </div>
    </main>
  );
}
