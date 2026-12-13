export interface ProductPriceFields {
  price: number;
  finalPrice?: number | null;
  discountPrice?: number | null;
  discountPercentage?: number | null;
  isOnSale: boolean;
}

export interface ProductPriceDisplay {
  originalPrice: number;
  currentPrice: number;
  discountPercentage: number;
  isDiscounted: boolean;
}

export function getProductPriceDisplay(
  product: ProductPriceFields,
): ProductPriceDisplay {
  const originalPrice = Number(product.price);
  const safeOriginalPrice = Number.isFinite(originalPrice) ? originalPrice : 0;
  const validDiscount = [product.finalPrice, product.discountPrice]
    .map(Number)
    .find(
      (price) =>
        Number.isFinite(price) && price > 0 && price < safeOriginalPrice,
    );
  const isDiscounted = Boolean(product.isOnSale && validDiscount !== undefined);
  const currentPrice = isDiscounted
    ? validDiscount!
    : safeOriginalPrice;
  const reportedDiscount = Number(product.discountPercentage);
  const discountPercentage = isDiscounted
    ? Number.isFinite(reportedDiscount) && reportedDiscount > 0
      ? reportedDiscount
      : Math.round(((safeOriginalPrice - currentPrice) / safeOriginalPrice) * 100)
    : 0;

  return {
    originalPrice: safeOriginalPrice,
    currentPrice,
    discountPercentage,
    isDiscounted,
  };
}
