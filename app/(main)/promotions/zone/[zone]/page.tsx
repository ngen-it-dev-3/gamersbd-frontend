import PromotionsLanding from "@/components/Promotions/PromotionsLanding";

export default async function ZonePromotionsPage({
  params,
}: {
  params: Promise<{ zone: string }>;
}) {
  const { zone } = await params;
  const normalized = decodeURIComponent(zone);
  const validZone =
    normalized === "Sports" ||
    normalized === "Gym" ||
    normalized === "Kids" ||
    normalized === "Gaming"
      ? normalized
      : "All zones";

  return <PromotionsLanding initialZone={validZone} />;
}
