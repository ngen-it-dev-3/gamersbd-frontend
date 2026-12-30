"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  () =>
    import("@/components/admin/pages/Marketing/MarketingAutomation"),
  { ssr: false },
);

export default Page;
