import PromotionsLanding from "@/components/Promotions/PromotionsLanding";

export default async function ZoneOffersPage({
  params,
}: {
  params: Promise<{ zone: string }>;
}) {
  const { zone } = await params;
  const normalized = ["Sports", "Gym", "Kids", "Gaming"].includes(
    decodeURIComponent(zone),
  )
    ? (decodeURIComponent(zone) as "Sports" | "Gym" | "Kids" | "Gaming")
    : "All zones";
  return <PromotionsLanding initialZone={normalized} />;
}
