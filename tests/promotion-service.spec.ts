import assert from "node:assert/strict";
import test from "node:test";
import { getStorePromotions } from "../services/promotionService";

test("shares in-flight promotion requests and reuses the successful response", async () => {
  const originalFetch = globalThis.fetch;
  let requestCount = 0;
  const promotion = {
    _id: "promotion-1",
    title: "Gaming weekend",
    slug: "gaming-weekend",
    summary: "Current gaming deals",
    description: "",
    bannerImage: "",
    zone: "Gaming",
    offerType: "Promo",
    discountType: "percentage",
    discountValue: 20,
    bigBadge: "20%",
    products: [],
    isActive: true,
  };

  globalThis.fetch = async () => {
    requestCount += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return new Response(
      JSON.stringify({ success: true, promotions: [promotion] }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  };

  try {
    const [firstRequest, secondRequest] = await Promise.all([
      getStorePromotions(),
      getStorePromotions(),
    ]);
    const cachedRequest = await getStorePromotions();

    assert.equal(requestCount, 1);
    assert.equal(firstRequest, secondRequest);
    assert.equal(secondRequest, cachedRequest);
    assert.equal(cachedRequest[0]?.slug, "gaming-weekend");
  } finally {
    globalThis.fetch = originalFetch;
  }
});
