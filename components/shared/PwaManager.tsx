"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function PwaManager() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
        console.error("Service worker registration failed:", error);
      });
    }

    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") setInstallPrompt(null);
  };

  return (
    <div className="flex items-center gap-1.5">
      {installPrompt && (
        <button
          type="button"
          onClick={() => void install()}
          className="whitespace-nowrap rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 sm:px-3.5"
        >
          <span className="sm:hidden">Install</span>
          <span className="hidden sm:inline">Install app</span>
        </button>
      )}
      <Link
        href="/install"
        aria-label="Installation help"
        title="Installation help"
        className="whitespace-nowrap rounded-full border border-gray-500/60 px-2.5 py-1.5 text-xs font-medium hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)] sm:px-3"
      >
        Help
      </Link>
    </div>
  );
}
