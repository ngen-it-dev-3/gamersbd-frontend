import assert from "node:assert/strict";
import test from "node:test";
import { getAssistantCatalog } from "../services/assistantCatalog";

test("loads products and category hierarchy from the storefront API, then caches them in memory", async () => {
  const originalFetch = globalThis.fetch;
  const requests: string[] = [];
  const catalogResponse = {
    success: true,
    data: [
      {
        _id: "product-123",
        name: "Gaming mouse",
        sku: "GM-123",
        price: 1200,
        discountPrice: 900,
        stock: 3,
        availability: "in-stock",
        shortDescription: "Wireless optical mouse",
        category: {
          _id: "gaming-accessories",
          name: "Accessories",
          slug: "accessories",
        },
      },
    ],
  };
  const categoriesResponse = {
    success: true,
    data: [
      {
        _id: "gaming",
        name: "Gaming",
        slug: "gaming",
        subcategories: [
          {
            _id: "gaming-accessories",
            name: "Accessories",
            slug: "accessories",
            subcategories: [],
          },
        ],
      },
      { _id: "sports", name: "Sports", slug: "sports", subcategories: [] },
      { _id: "fitness", name: "Fitness", slug: "fitness", subcategories: [] },
      {
        _id: "kids",
        name: "Kids Zone",
        slug: "kids-zone",
        subcategories: [],
      },
    ],
  };

  globalThis.fetch = async (input) => {
    const url = String(input);
    requests.push(url);
    const payload = url.endsWith("/products")
      ? catalogResponse
      : categoriesResponse;
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    const products = await getAssistantCatalog(true);
    const cachedProducts = await getAssistantCatalog();

    assert.deepEqual(requests.map((url) => new URL(url).pathname.split("/").pop()).sort(), [
      "products",
      "tree",
    ]);
    assert.equal(products.length, 1);
    assert.equal(products[0]?.category, "gaming");
    assert.equal(products[0]?.subCategory, "Accessories");
    assert.equal(products[0]?.discountedPrice, 900);
    assert.equal(products[0]?.discountPercent, 25);
    assert.equal(products[0]?.stockStatus, "In stock");
    assert.equal(products[0]?.url, "/product/product-123");
    assert.equal(cachedProducts, products);
    assert.equal(requests.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
