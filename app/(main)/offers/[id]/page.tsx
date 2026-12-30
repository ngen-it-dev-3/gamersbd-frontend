import { redirect } from "next/navigation";

export default async function OfferDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/promotions/${encodeURIComponent(id)}?from=offers`);
}
