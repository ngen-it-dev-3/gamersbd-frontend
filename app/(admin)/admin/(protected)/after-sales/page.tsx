"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  () => import("@/components/admin/pages/Order/AfterSalesRequests"),
  { ssr: false },
);

export default Page;
