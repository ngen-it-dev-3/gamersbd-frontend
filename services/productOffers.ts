export function hasActivePriceDiscount(
  price: unknown,
  discountPrice: unknown,
): boolean {
  const originalPrice = Number(price);
  const salePrice = Number(discountPrice);

  return (
    Number.isFinite(originalPrice) &&
    originalPrice > 0 &&
    Number.isFinite(salePrice) &&
    salePrice > 0 &&
    salePrice < originalPrice
  );
}
