import PromotionDetails from "@/components/Promotions/PromotionDetails";

export default async function PromotionDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <PromotionDetails />;
}
