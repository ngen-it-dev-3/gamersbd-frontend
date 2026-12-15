import assert from "node:assert/strict";
import test from "node:test";
import {
  getDefaultLandingSections,
  categoryLandingPages,
} from "../data/category-landings";
import {
  getCategoryLandingTheme,
  getStorefrontTheme,
  storefrontThemes,
} from "../config/storefrontThemes";
import { getCategoryLandingPage } from "../services/categoryLandingService";

test("category defaults contain copy and theme routes, not mock catalog products", () => {
  for (const [variant, landing] of Object.entries(categoryLandingPages)) {
    assert.ok(landing.route, `${variant} needs a storefront route`);
    assert.ok(landing.title.trim(), `${variant} needs fallback title copy`);
    assert.ok(landing.description.trim(), `${variant} needs fallback description`);
    assert.ok(landing.themeColor, `${variant} needs a default theme color`);
    assert.equal("products" in landing, false, `${variant} must not ship mock products`);
    const sections = getDefaultLandingSections(
      variant as keyof typeof categoryLandingPages,
    );
    assert.equal(sections.length, 9, `${variant} should have nine default sections`);
    assert.ok(sections.find((section) => section.id === "guide")?.image);
    assert.ok(sections.find((section) => section.id === "editorial-spotlight")?.image);
  }
});

test("route themes follow the active category and reset outside category routes", () => {
  assert.equal(getStorefrontTheme("/gaming").accent, storefrontThemes["/gaming"].accent);
  assert.equal(
    getStorefrontTheme("/sports/product/ball").accent,
    storefrontThemes["/sports"].accent,
  );
  assert.equal(getStorefrontTheme("/kids-zone").label, "Kids Zone");
  assert.equal(getStorefrontTheme("/fitness").label, "Fitness");
  assert.equal(getStorefrontTheme("/shop").route, "/");
  assert.equal(getCategoryLandingTheme("/gaming", "#123456").accent, "#123456");
  assert.equal(getCategoryLandingTheme("/gaming", "not-a-color").accent, "#b69cff");
});

test("category landing data comes from active category and product API data", async () => {
  const previousFetch = globalThis.fetch;
  let requestedUrl = "";
  const configuredSections = [
    {
      id: "editorial-spotlight",
      type: "editorial" as const,
      enabled: true,
      order: 8,
      eyebrow: "STAFF PICKS",
      title: "Editor’s choice",
      description: "A hand-picked collection.",
      image: "/uploads/editorial.jpg",
      buttonText: "Explore",
      buttonUrl: "/shop",
      productLimit: 4,
    },
  ];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    requestedUrl = String(input);
    return {
      ok: true,
      json: async () => ({
        success: true,
        data: {
          category: {
            _id: "root-1",
            name: "Gaming",
            slug: "gaming",
            description: "Live gaming description",
            landingPage: {
              title: "Admin-managed title",
              highlight: "Your way",
              themeColor: "#123456",
              sectionsConfigured: true,
              sections: configuredSections,
            },
          },
          subcategories: [
            {
              _id: "sub-1",
              name: "Controllers",
              description: "Controller collection",
              image: "/uploads/controllers.jpg",
              productCount: 1,
            },
          ],
          products: [
            {
              _id: "product-from-db",
              name: "Database controller",
              price: 2400,
              compareAtPrice: 2800,
              mainImage: "/uploads/controller.jpg",
              rating: "4.5",
              stock: 7,
              categoryName: "Controllers",
              categoryPath: ["root-1", "sub-1"],
              tags: ["wireless"],
              platform: ["PS5"],
            },
            {
              _id: "product-without-image",
              name: "Database headset",
              price: 1800,
              categoryName: "Controllers",
              categoryPath: ["root-1", "sub-1"],
            },
          ],
          pagination: { page: 1, limit: 24, total: 40, pages: 2 },
        },
      }),
    } as Response;
  }) as typeof fetch;

  try {
    const landing = await getCategoryLandingPage("gaming");
    assert.match(requestedUrl, /\/categories\/landing\/gaming\?page=1&limit=24$/);
    assert.equal(landing.title, "Admin-managed title");
    assert.equal(landing.themeColor, "#123456");
    assert.equal(landing.description, "Live gaming description");
    assert.equal(landing.subcategories[0].id, "sub-1");
    assert.equal(landing.products.length, 2);
    assert.equal(landing.products[0].id, "product-from-db");
    assert.equal(landing.products[0].price, 2400);
    assert.equal(landing.products[0].stock, 7);
    assert.deepEqual(landing.products[0].categoryPath, ["root-1", "sub-1"]);
    assert.equal(landing.products[1].image, "/images/fallback/fallback-product.jpeg");
    assert.equal(landing.sections[0].id, "editorial-spotlight");
    assert.equal(landing.sections[0].title, "Editor’s choice");
    assert.deepEqual(landing.pagination, { page: 1, limit: 24, total: 40, pages: 2 });
    configuredSections.splice(0);
    const emptySections = await getCategoryLandingPage("gaming");
    assert.equal(emptySections.sections.length, 9);
    assert.ok(emptySections.sections.find((section) => section.id === "guide")?.image);
  } finally {
    globalThis.fetch = previousFetch;
  }
});

test("category pages with no saved section configuration use category-specific defaults", async () => {
  const previousFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    return {
      ok: true,
      json: async () => ({
        success: true,
        data: {
          category: { _id: "sports-root", name: "Sports", slug: "sports" },
          subcategories: [],
          products: [],
          productCount: 0,
        },
      }),
    } as Response;
  }) as typeof fetch;

  try {
    const landing = await getCategoryLandingPage("sports");
    assert.equal(landing.sections.length, 9);
    assert.equal(
      landing.sections.find((section) => section.id === "editorial-spotlight")?.image,
      "/images/category-landings/sports.svg",
    );
    assert.deepEqual(landing.products, []);
  } finally {
    globalThis.fetch = previousFetch;
  }
});
