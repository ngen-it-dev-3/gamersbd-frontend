// app/(main)/offers/zone/[zone]/page.tsx
import { Suspense } from "react";
import { AllOffersContent } from "../../all/page";

export default async function ZoneOffersPage({
  params,
}: {
  params: Promise<{ zone: string }>;
}) {
  const { zone } = await params;
  return (
    <Suspense fallback={null}>
      <AllOffersContent initialZone={zone} />
    </Suspense>
  );
}