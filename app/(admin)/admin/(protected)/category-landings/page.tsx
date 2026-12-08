"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  () => import("@/components/admin/pages/LandingPages/CategoryLandingManager"),
  { ssr: false },
);

export default Page;
