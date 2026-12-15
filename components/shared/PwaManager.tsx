"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";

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
          className="whitespace-nowrap flex  px-2.5 py-1.5 text-xs font-medium hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)] sm:px-3"
        >
          App <Download className="w-4 h-4 ms-2" />
        </button>
      )}
      {/* <Link
        href="/install"
        aria-label="Installation help"
        title="Installation help"
        className="whitespace-nowrap flex  px-2.5 py-1.5 text-xs font-medium hover:border-[var(--storefront-accent)] hover:text-[var(--storefront-accent)] sm:px-3"
      >
        App <Download className="w-4 h-4 ms-2" />
      </Link> */}
    </div>
  );
}
