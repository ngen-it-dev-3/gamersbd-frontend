import assert from "node:assert/strict";
import test from "node:test";
import { hasActivePriceDiscount } from "../services/productOffers";

test("a lower positive sale price qualifies as an offer", () => {
  assert.equal(hasActivePriceDiscount(1000, 750), true);
});

test("missing, non-positive, or non-discounted prices are not offers", () => {
  assert.equal(hasActivePriceDiscount(1000, 1000), false);
  assert.equal(hasActivePriceDiscount(1000, 1200), false);
  assert.equal(hasActivePriceDiscount(1000, 0), false);
  assert.equal(hasActivePriceDiscount(undefined, 500), false);
});
