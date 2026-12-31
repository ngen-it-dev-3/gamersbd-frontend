import assert from "node:assert/strict";
import test from "node:test";
import {
  getAssistantAutocomplete,
  getAssistantPromptSuggestions,
  getAssistantResponse,
  isCouponMatchRequest,
  isCouponRequest,
  mapAssistantProduct,
} from "../lib/assistantEngine";
import type { AssistantProduct } from "../data/assistantKnowledge";

test("returns a helpful greeting and handles blank input", () => {
  assert.equal(getAssistantResponse("   ").intent, "fallback");
  assert.equal(getAssistantResponse("assalamualaikum").intent, "greeting");
});

test("recognizes coupon requests without sending them through catalog fallback", () => {
  assert.equal(isCouponRequest("show me some coupons"), true);
  assert.equal(isCouponRequest("কুপন দেখাও"), true);
  assert.equal(isCouponRequest("find a gaming controller"), false);
});

test("shows contextual prompt suggestions only while the visitor is typing", () => {
  assert.deepEqual(getAssistantPromptSuggestions("x", "en"), []);
  assert.deepEqual(getAssistantPromptSuggestions("coupon", "en"), [
    "Show active coupons",
    "Check coupons for my cart",
  ]);
  assert.ok(getAssistantPromptSuggestions("অর্ডার", "bn").length > 0);
  assert.equal(isCouponMatchRequest("check coupons for my cart"), true);
  assert.equal(isCouponMatchRequest("show active coupons"), false);
});

test("answers casual conversation and order cancellation with a human tone", () => {
  assert.match(getAssistantResponse("thanks").text, /welcome/i);
  assert.match(getAssistantResponse("কী করতে পারেন").text, /পণ্য/);

  const cancellationReply = getAssistantResponse("cancel my order");
  assert.equal(cancellationReply.intent, "faq");
  assert.equal(cancellationReply.links?.[0]?.to, "/contact");
  assert.match(cancellationReply.text, /can't confirm/i);
});

test("local policy and navigation answers use verified routes and terms", () => {
  const returnReply = getAssistantResponse("return policy");
  assert.equal(returnReply.intent, "faq");
  assert.match(returnReply.text, /7 calendar days/);
  assert.match(returnReply.text, /24 hours/);
  assert.equal(returnReply.links?.[0]?.to, "/info/returns");

  const trackingReply = getAssistantResponse("track my order");
  assert.equal(trackingReply.intent, "navigation");
  assert.equal(trackingReply.links?.[0]?.to, "/track-order");
  assert.equal(trackingReply.links?.[0]?.label, "Track order");
  assert.equal(trackingReply.links?.[1]?.to, "/dashboard/orders");

  const orderHistoryReply = getAssistantResponse("my order history");
  assert.deepEqual(
    orderHistoryReply.links?.map((link) => link.to),
    ["/dashboard/orders"],
  );

  const dashboardReply = getAssistantResponse("customer dashboard");
  assert.equal(dashboardReply.links?.[0]?.to, "/dashboard");
});

test("Bangla and Banglish queries resolve to grounded policy and offer links", () => {
  assert.equal(getAssistantResponse("ফেরত").intent, "faq");
  assert.equal(getAssistantResponse("কম দাম gaming").links?.[0]?.to, "/shop?offers=1&category=gaming");
  assert.equal(getAssistantResponse("কত").intent, "product");
});

test("offer queries and unknown searches do not invent catalog data", () => {
  const offerReply = getAssistantResponse("gaming discount");
  assert.equal(offerReply.intent, "offer");
  assert.equal(offerReply.links?.[0]?.to, "/shop?offers=1&category=gaming");

  const fallback = getAssistantResponse("qzxv plmokn");
  assert.equal(fallback.intent, "fallback");
  assert.ok(fallback.links?.some((link) => link.to === "/shop"));
  assert.ok(fallback.links?.some((link) => link.to === "/shop?offers=1"));
});

test("generic availability questions show in-stock items or a friendly store link", () => {
  const products: AssistantProduct[] = [
    {
      id: "in-stock",
      name: "Available Gaming Mouse",
      category: "gaming",
      price: 1200,
      discountPercent: 0,
      inStock: true,
      stockStatus: "In stock",
      description: "Gaming mouse",
      keywords: ["mouse", "gaming"],
      url: "/product/in-stock",
    },
    {
      id: "out-of-stock",
      name: "Unavailable Gaming Keyboard",
      category: "gaming",
      price: 2000,
      discountPercent: 0,
      inStock: false,
      stockStatus: "Out of stock",
      description: "Gaming keyboard",
      keywords: ["keyboard", "gaming"],
      url: "/product/out-of-stock",
    },
  ];

  const availableReply = getAssistantResponse("which product available", products);
  assert.equal(availableReply.intent, "product");
  assert.match(availableReply.text, /currently marked in stock/i);
  assert.match(availableReply.text, /Available Gaming Mouse/);
  assert.doesNotMatch(availableReply.text, /Unavailable Gaming Keyboard/);
  assert.ok(availableReply.links?.some((link) => link.to === "/shop"));

  const emptyReply = getAssistantResponse("which product available", []);
  assert.match(emptyReply.text, /latest availability/i);
  assert.ok(emptyReply.links?.some((link) => link.to === "/shop"));
});

test("maps a catalog record without changing its product route or inventing prices", () => {
  const product = mapAssistantProduct({
    _id: "product-123",
    name: "Gaming mouse",
    category: { name: "Gaming", slug: "gaming" },
    price: 1200,
    discountPrice: 900,
    stock: 0,
    description: "Wireless gaming mouse",
    sku: "GM-123",
  });

  assert.ok(product);
  assert.equal(product.url, "/product/product-123");
  assert.equal(product.discountedPrice, 900);
  assert.equal(product.discountPercent, 25);
  assert.equal(product.inStock, false);
  assert.equal(product.stockStatus, "Out of stock");
  assert.equal(
    mapAssistantProduct({
      _id: "unknown-category",
      name: "No mapped category",
      price: 100,
    }),
    undefined,
  );
});

test("matches exact products and suggests in-stock alternatives from the same category", () => {
  const products: AssistantProduct[] = [
    {
      id: "mouse-out",
      name: "Arc Gaming Mouse",
      sku: "ARC-1",
      category: "gaming",
      price: 1200,
      discountedPrice: 900,
      discountPercent: 25,
      inStock: false,
      stockStatus: "Out of stock",
      description: "Wireless gaming mouse",
      keywords: ["wireless", "gaming", "mouse"],
      url: "/product/mouse-out",
    },
    {
      id: "mouse-in",
      name: "Nova Gaming Mouse",
      category: "gaming",
      price: 1500,
      discountPercent: 0,
      inStock: true,
      stockStatus: "In stock",
      description: "Wired gaming mouse",
      keywords: ["wired", "gaming", "mouse"],
      url: "/product/mouse-in",
    },
  ];

  const exactMatch = getAssistantResponse("ARC-1", products);
  assert.equal(exactMatch.intent, "product");
  assert.match(exactMatch.text, /BDT 900\.00/);
  assert.match(exactMatch.text, /Out of stock/);
  assert.match(exactMatch.text, /Nova Gaming Mouse/);
  assert.ok(exactMatch.links?.some((link) => link.to === "/product/mouse-out"));
  assert.ok(exactMatch.links?.some((link) => link.to === "/product/mouse-in"));
  assert.ok(
    exactMatch.links?.some(
      (link) => link.action?.type === "add-to-cart" && link.action.productId === "mouse-in",
    ),
  );

  const firstProduct = getAssistantResponse("first one", products, [
    { label: "View Arc", to: "/product/mouse-out" },
    { label: "View Nova", to: "/product/mouse-in" },
  ]);
  assert.match(firstProduct.text, /^Arc Gaming Mouse:/);
  assert.ok(
    firstProduct.links?.some(
      (link) => link.action?.type === "add-to-cart" && link.action.productId === "mouse-out",
    ) === false,
  );

  const secondProduct = getAssistantResponse("second one", products, [
    { label: "View Arc", to: "/product/mouse-out" },
    { label: "View Nova", to: "/product/mouse-in" },
  ]);
  assert.match(secondProduct.text, /^Nova Gaming Mouse:/);
  assert.equal(
    getAssistantResponse("প্রথমটা", products, [
      { label: "View Arc", to: "/product/mouse-out" },
      { label: "View Nova", to: "/product/mouse-in" },
    ]).intent,
    "product",
  );
});

test("searches product specs and sorts current offers by cheapest discounted price", () => {
  const products: AssistantProduct[] = [
    {
      id: "headset",
      name: "Nova Headset",
      category: "gaming",
      price: 1800,
      discountedPrice: 1200,
      discountPercent: 33,
      inStock: true,
      stockStatus: "In stock",
      description: "Wireless surround audio headset",
      keywords: ["wireless", "audio", "surround"],
      url: "/product/headset",
    },
    {
      id: "headphones",
      name: "Arc Headphones",
      category: "gaming",
      price: 1000,
      discountedPrice: 800,
      discountPercent: 20,
      inStock: true,
      stockStatus: "In stock",
      description: "Wireless audio headphones",
      keywords: ["wireless", "audio"],
      url: "/product/headphones",
    },
  ];

  const productSearch = getAssistantResponse("wireless surround audio", products);
  assert.equal(productSearch.intent, "product");
  assert.ok(productSearch.links?.some((link) => link.to === "/product/headset"));

  const cheapestOffer = getAssistantResponse("cheapest gaming deal", products);
  assert.equal(cheapestOffer.intent, "offer");
  assert.match(cheapestOffer.text, /Arc Headphones: BDT 800\.00/);
});

test("supports grounded budget filters, product cards, comparisons, and command links", () => {
  const products: AssistantProduct[] = [
    {
      id: "mouse-a",
      name: "Arc Gaming Mouse",
      category: "gaming",
      price: 1800,
      discountedPrice: 1400,
      discountPercent: 22,
      inStock: true,
      stockStatus: "In stock",
      description: "Wireless gaming mouse",
      keywords: ["wireless", "gaming", "mouse"],
      url: "/product/mouse-a",
      images: ["/images/mouse-a.jpg"],
    },
    {
      id: "mouse-b",
      name: "Nova Gaming Mouse",
      category: "gaming",
      price: 1200,
      discountPercent: 0,
      inStock: true,
      stockStatus: "In stock",
      description: "Wired gaming mouse",
      keywords: ["wired", "gaming", "mouse"],
      url: "/product/mouse-b",
    },
    {
      id: "ball",
      name: "Sports Ball",
      category: "sports",
      price: 900,
      discountPercent: 0,
      inStock: true,
      stockStatus: "In stock",
      description: "Training ball",
      keywords: ["sports", "training"],
      url: "/product/ball",
    },
  ];

  const filtered = getAssistantResponse("gaming mouse under BDT 1.5k", products);
  assert.deepEqual(filtered.products?.map((product) => product.id), ["mouse-a", "mouse-b"]);
  assert.ok(filtered.links?.some((link) => link.action?.type === "add-to-cart"));

  const comparison = getAssistantResponse(
    "compare Arc Gaming Mouse and Nova Gaming Mouse",
    products,
  );
  assert.deepEqual(comparison.comparison, ["mouse-a", "mouse-b"]);
  assert.deepEqual(comparison.products?.map((product) => product.id), ["mouse-a", "mouse-b"]);

  assert.equal(getAssistantResponse("/deals", products).intent, "offer");
  const vip = getAssistantResponse("/vip", products);
  assert.match(vip.text, /doesn't list a verified VIP/);
  assert.deepEqual(vip.links?.map((link) => link.to), ["/dashboard", "/contact"]);
  assert.deepEqual(
    getAssistantAutocomplete("arc gaming", products).map((product) => product.id),
    ["mouse-a"],
  );
  assert.match(getAssistantResponse("show all gaming products", products, [], "bn").text, /স্টকে|BDT/);
});

test("understands noisy Banglish product questions and localizes no-match answers", () => {
  const watchDogs: AssistantProduct = {
    id: "watch-dogs",
    name: "Watch Dogs Legion",
    category: "gaming",
    price: 2200,
    discountPercent: 0,
    inStock: true,
    stockStatus: "In stock",
    description: "Open world action game",
    keywords: ["watch", "dogs", "legion", "game"],
    url: "/product/watch-dogs",
  };

  const found = getAssistantResponse(
    "watch dogs name ki kono product ace",
    [watchDogs],
  );
  assert.equal(found.intent, "product");
  assert.match(found.text, /^Watch Dogs Legion:/);
  assert.match(found.text, /stock-e ache/);

  const missing = getAssistantResponse("watch dogs name ki kono product ace", []);
  assert.equal(missing.intent, "product");
  assert.match(missing.text, /Sorry, current catalog-e “watch dogs”/);
  assert.equal(missing.links?.[0]?.to, "/gaming/shop");

  const banglaMissing = getAssistantResponse("watch dogs নামে কোনো product আছে?", []);
  assert.match(banglaMissing.text, /ক্যাটালগে/);
  assert.equal(banglaMissing.links?.[0]?.label, "পণ্য দেখুন");

  const hindi = getAssistantResponse("क्या कोई उत्पाद Watch Dogs है?", []);
  assert.match(hindi.text, /मौजूदा कैटलॉग/);
});
