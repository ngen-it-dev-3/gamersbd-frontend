"use client";

import dynamic from "next/dynamic";

const Page = dynamic(() => import("@/components/admin/pages/Order/AllPendingOrders"), { ssr: false });

export default Page;
