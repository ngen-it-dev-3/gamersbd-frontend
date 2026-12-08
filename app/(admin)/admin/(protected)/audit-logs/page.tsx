"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/AuditLogs/AuditLogs"), {
  ssr: false,
});

export default Page;
