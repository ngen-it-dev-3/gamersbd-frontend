"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  () => import("@/components/admin/pages/ContentPages/ContentPages"),
  { ssr: false },
);

export default Page;
