"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  () => import("@/components/admin/pages/Roles/RoleManagement"),
  { ssr: false },
);

export default Page;
