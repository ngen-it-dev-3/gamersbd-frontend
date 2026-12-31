"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/app/contexts/languageContext";
import {
  getTrackingConsent,
  getTrackingCategoryContext,
  isKidsTrackingContext,
  saveTrackingConsent,
  trackingContextEventName,
} from "@/services/trackingClient";

export default function TrackingConsentManager() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const [categorySlug, setCategorySlug] = useState<string | undefined>();
  const isKidsStore = isKidsTrackingContext(pathname, categorySlug);
  const [consent, setConsent] = useState<"accepted" | "denied" | "unknown">(
    "unknown",
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const trackingDisclosure =
    language === "bn"
      ? "সম্মতি দিলে browsing activity-এর সঙ্গে browser name, IP address, IP থেকে আনুমানিক দেশ, device time zone এবং AI চ্যাটে আপনার প্রশ্ন ও সহকারীর উত্তর সংরক্ষণ করা হবে। সুনির্দিষ্ট GPS location নেওয়া হবে না।"
      : "If you allow tracking, we store browsing activity, browser name, IP address, approximate country from the IP, device time zone, and your AI chat prompts and assistant replies. We do not collect precise GPS location.";
  const privacyDetails =
    language === "bn"
      ? "আপনার সম্মতিতে browsing activity একটি random browser ID-এর সঙ্গে এবং sign in থাকলে account-এর সঙ্গে যুক্ত হয়। Browser name, IP address, IP থেকে আনুমানিক দেশ, device time zone এবং AI চ্যাটে আপনার প্রশ্ন ও সহকারীর উত্তরও সংরক্ষিত হয়। IP-এর location ভুল বা আনুমানিক হতে পারে; GPS নেওয়া হয় না। সর্বশেষ activity-এর পর সর্বোচ্চ ৯০ দিন data থাকে। যেকোনো সময় tracking বন্ধ করে সংরক্ষিত data মুছে দিতে পারেন।"
      : "With your permission, browsing activity is linked to a random browser ID and, when signed in, your account. We also store your browser name, IP address, approximate country derived from the IP, device time zone, and your AI chat prompts and assistant replies. IP-based location may be inaccurate; we do not collect GPS. Data expires within 90 days after the latest activity. You can turn tracking off and delete saved data at any time.";

  useEffect(() => {
    setConsent(getTrackingConsent());
    const updateCategoryContext = () =>
      setCategorySlug(getTrackingCategoryContext());
    updateCategoryContext();
    window.addEventListener(trackingContextEventName, updateCategoryContext);
    return () =>
      window.removeEventListener(trackingContextEventName, updateCategoryContext);
  }, []);

  const setChoice = async (enabled: boolean) => {
    setIsSaving(true);
    setError("");
    if (!enabled) setConsent("denied");
    try {
      const savedConsent = await saveTrackingConsent(enabled, {
        pathname,
        categorySlug,
      });
      setConsent(savedConsent);
      setIsOpen(false);
    } catch (choiceError) {
      setError(
        choiceError instanceof Error
          ? choiceError.message
          : "Could not save your privacy choice",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setIsOpen(true);
        }}
        className="fixed bottom-4 left-4 z-[70] rounded-full border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-800 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        aria-haspopup="dialog"
      >
        Privacy settings
      </button>
      {(consent === "unknown" || isKidsStore) && !isOpen && (
        <div
          role="region"
          aria-label="Privacy notice"
          className="fixed bottom-16 left-4 z-[69] max-w-sm rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-800 shadow-xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          {isKidsStore
            ? "Browsing activity tracking is always disabled in the Kids store."
            : `${language === "bn" ? "ঐচ্ছিক tracking বন্ধ আছে। " : "Optional tracking is off. "}${trackingDisclosure}`}
          {!isKidsStore && (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(true)}
                className="rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white disabled:opacity-60"
              >
                Allow
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(false)}
                className="rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      )}
      {isOpen && (
        <section
          role="dialog"
          aria-labelledby="privacy-settings-title"
          className="fixed bottom-16 left-4 z-[71] w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-gray-200 bg-white p-5 text-gray-800 shadow-2xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          <div className="flex items-start justify-between gap-4">
            <h2 id="privacy-settings-title" className="font-semibold">
              Privacy & browsing activity
            </h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close privacy settings"
              className="rounded px-2 py-1 text-lg leading-none hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {privacyDetails}
          </p>
          {isKidsStore && (
            <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-900 dark:bg-blue-950 dark:text-blue-100">
              Tracking is unavailable in the Kids store.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {!isKidsStore && consent !== "accepted" && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(true)}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                Allow tracking
              </button>
            )}
            {consent === "accepted" && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(false)}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                Turn off & delete my data
              </button>
            )}
            {consent === "unknown" && !isKidsStore && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(false)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              >
                Reject
              </button>
            )}
            {consent === "denied" && (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void setChoice(false)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600"
              >
                Delete saved data
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
