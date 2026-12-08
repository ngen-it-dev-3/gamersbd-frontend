"use client";

import { useParams } from "next/navigation";
import PublicContentPage from "../../../../components/shared/PublicContentPage";

export default function InformationPage() {
  const { slug } = useParams<{ slug: string }>();
  return <PublicContentPage slug={slug} />;
}
