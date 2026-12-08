"use client";

import { useParams } from "next/navigation";
import dynamic from "next/dynamic";

const Editor = dynamic(
  () => import("@/components/admin/pages/ContentPages/FixedContentPageEditor"),
  { ssr: false },
);

export default function FixedContentPageRoute() {
  const { slug } = useParams<{ slug: string }>();
  return <Editor slug={slug} />;
}
