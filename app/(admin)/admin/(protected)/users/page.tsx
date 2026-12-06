"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Users/UserManagement"), { ssr: false });

export default Page;
