"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

declare global {
  interface Window {
    google?: {
      translate: {
        TranslateElement: new (
          options: {
            pageLanguage: string;
            includedLanguages?: string;
            autoDisplay?: boolean;
          },
          elementId: string
        ) => void;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "ar", label: "العربية" },
  { code: "hi", label: "हिन्दी" },
  { code: "ja", label: "日本語" },
];

const SOURCE_LANG = "en";

function getCurrentLangFromCookie(): string {
  if (typeof document === "undefined") return SOURCE_LANG;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return SOURCE_LANG;
  const parts = decodeURIComponent(match[1]).split("/");
  return parts[2] || SOURCE_LANG;
}

function setGoogTransCookie(targetLang: string) {
  const value = `/${SOURCE_LANG}/${targetLang}`;
  document.cookie = `googtrans=${value}; path=/; max-age=31536000; SameSite=Lax`;
  if (window.location.hostname && window.location.hostname !== "localhost") {
    document.cookie = `googtrans=${value}; path=/; domain=.${window.location.hostname}; max-age=31536000; SameSite=Lax`;
  }
}

export default function GoogleTranslator() {
  const [selectedLang, setSelectedLang] = useState<string>(SOURCE_LANG);

  useEffect(() => {
    setSelectedLang(getCurrentLangFromCookie());

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      new window.google.translate.TranslateElement(
        {
          pageLanguage: SOURCE_LANG,
          autoDisplay: false,
        },
        "google_translate_element"
      );
    };
  }, []);

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLang = e.target.value;
    setSelectedLang(nextLang);
    setGoogTransCookie(nextLang);

    // Trigger Google's hidden select if mounted, or reload so full DOM translates cleanly
    const googleSelect = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (googleSelect) {
      googleSelect.value = nextLang;
      googleSelect.dispatchEvent(new Event("change"));
    } else {
      window.location.reload();
    }
  };

  return (
    <>
      <Script
        src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
      />

      {/* Hidden target required by Google Translate */}
      <div id="google_translate_element" className="hidden" aria-hidden="true" />

      {/* Keep the switcher itself out of translation */}
      <div className="notranslate inline-flex items-center gap-2" style={{display: "none"}}>
        <label htmlFor="site-language-select" className="sr-only">
          Translate website
        </label>
        <select
          id="site-language-select"
          value={selectedLang}
          onChange={handleLanguageChange}
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 shadow-sm focus:outline-none"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
