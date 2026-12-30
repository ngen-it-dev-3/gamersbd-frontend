"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { recordTrackingEvent } from "@/services/trackingClient";

export default function TrackingPageView() {
  const pathname = usePathname();
  const lastPath = useRef("");

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    void recordTrackingEvent({
      eventType: "page_view",
      pathname,
      metadata: {
        referrer:
          typeof document === "undefined" ? "" : document.referrer.slice(0, 500),
        title: typeof document === "undefined" ? "" : document.title,
      },
    });
  }, [pathname]);

  return null;
}
