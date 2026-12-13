import assert from "node:assert/strict";
import { test } from "node:test";
import { getProductPriceDisplay } from "../services/admin/productPricing";

test("uses a valid discount price when the API returns a zero final price", () => {
  assert.deepEqual(
    getProductPriceDisplay({
      price: 1000,
      finalPrice: 0,
      discountPrice: 750,
      discountPercentage: 0,
      isOnSale: true,
    }),
    {
      originalPrice: 1000,
      currentPrice: 750,
      discountPercentage: 25,
      isDiscounted: true,
    },
  );
});

test("does not display invalid or inactive discounts", () => {
  assert.deepEqual(
    getProductPriceDisplay({
      price: 1000,
      finalPrice: 0,
      discountPrice: 1200,
      discountPercentage: 20,
      isOnSale: true,
    }),
    {
      originalPrice: 1000,
      currentPrice: 1000,
      discountPercentage: 0,
      isDiscounted: false,
    },
  );
});
