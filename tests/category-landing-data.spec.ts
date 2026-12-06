import assert from "node:assert/strict";
import test from "node:test";
import {
  categoryLandingPages,
} from "../data/category-landings";
import {
  getStorefrontTheme,
  storefrontThemes,
} from "../config/storefrontThemes";

test("each category landing has a complete, internally linked static catalog", () => {
  for (const [variant, landing] of Object.entries(categoryLandingPages)) {
    const productIds = new Set(landing.products.map((product) => product.id));
    const subcategoryIds = new Set(
      landing.subcategories.map((subcategory) => subcategory.id),
    );

    assert.ok(landing.products.length >= 8, `${variant} needs a full catalog`);
    assert.equal(productIds.size, landing.products.length, `${variant} IDs must be unique`);
    assert.ok(landing.subcategories.length >= 4, `${variant} needs subcategories`);
    assert.ok(
      landing.heroProductIds.every((id) => productIds.has(id)),
      `${variant} hero products must exist`,
    );
    assert.ok(
      landing.trendingProductIds.every((id) => productIds.has(id)),
      `${variant} trending products must exist`,
    );
    assert.ok(
      landing.topPickProductIds.every((id) => productIds.has(id)),
      `${variant} top picks must exist`,
    );
    assert.ok(
      landing.collections.every((collection) =>
        subcategoryIds.has(collection.subcategoryId),
      ),
      `${variant} collections must link to real subcategories`,
    );

    for (const product of landing.products) {
      assert.ok(product.name.trim(), `${product.id} needs a name`);
      assert.ok(product.price > 0, `${product.id} needs a valid price`);
      assert.ok(product.rating > 0 && product.rating <= 5, `${product.id} needs a valid rating`);
      assert.ok(product.ratingCount > 0, `${product.id} needs a rating count`);
      assert.ok(
        /^https:\/\/images\.unsplash\.com\/photo-/.test(product.image),
        `${product.id} needs a usable photo URL`,
      );
      assert.ok(
        subcategoryIds.has(product.subcategoryId),
        `${product.id} must belong to a real subcategory`,
      );
      if (product.compareAtPrice) {
        assert.ok(
          product.compareAtPrice > product.price,
          `${product.id} discount price must be lower than its list price`,
        );
      }
    }
  }
});

test("kids catalog supports every age bracket with overlapping age ranges", () => {
  const kids = categoryLandingPages.kids;
  const ageGroups = [
    { min: 2, max: 4 },
    { min: 5, max: 7 },
    { min: 8, max: 10 },
    { min: 11, max: 99 },
  ];

  for (const group of ageGroups) {
    assert.ok(
      kids.products.some(
        ({ ageRange }) =>
          ageRange && ageRange.min <= group.max && ageRange.max >= group.min,
      ),
      `No kids' picks overlap ages ${group.min}–${group.max}`,
    );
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
});
