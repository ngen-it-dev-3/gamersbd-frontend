import assert from "node:assert/strict";
import { test } from "node:test";
import { categoryService } from "../services/categoryService";

test("does not persist oversized category trees in localStorage", async () => {
  const originalFetch = globalThis.fetch;
  const originalStorageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  const storedValues = new Map<string, string>();

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => storedValues.get(key) ?? null,
      setItem: (key: string, value: string) => storedValues.set(key, value),
      removeItem: (key: string) => storedValues.delete(key),
    },
  });
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        data: [
          {
            _id: "category-1",
            name: "Games",
            description: "x".repeat(500_001),
            image: null,
            parent: null,
            level: 0,
            subcategories: [],
          },
        ],
      }),
      { headers: { "Content-Type": "application/json" } },
    );

  try {
    const categories = await categoryService.getCategoryTree();

    assert.equal(categories.length, 1);
    assert.equal(storedValues.size, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalStorageDescriptor) {
      Object.defineProperty(
        globalThis,
        "localStorage",
        originalStorageDescriptor,
      );
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  }
});

test("reclaims the other category cache and retries after a storage quota error", async () => {
  const originalFetch = globalThis.fetch;
  const originalStorageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "localStorage",
  );
  const storedValues = new Map<string, string>([
    ["gamersbd_categories", "stale-flat-cache"],
    ["gamersbd_categories_timestamp", "1"],
  ]);
  let rejectFirstTreeWrite = true;

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => storedValues.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (key === "gamersbd_categories_tree" && rejectFirstTreeWrite) {
          rejectFirstTreeWrite = false;
          throw new DOMException("Storage quota exceeded", "QuotaExceededError");
        }
        storedValues.set(key, value);
      },
      removeItem: (key: string) => storedValues.delete(key),
    },
  });
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        data: [
          {
            _id: "category-1",
            name: "Games",
            description: "",
            image: null,
            parent: null,
            level: 0,
            subcategories: [],
          },
        ],
      }),
      { headers: { "Content-Type": "application/json" } },
    );

  try {
    await categoryService.getCategoryTree();

    assert.ok(storedValues.has("gamersbd_categories_tree"));
    assert.ok(storedValues.has("gamersbd_categories_timestamp"));
    assert.equal(storedValues.has("gamersbd_categories"), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalStorageDescriptor) {
      Object.defineProperty(
        globalThis,
        "localStorage",
        originalStorageDescriptor,
      );
    } else {
      Reflect.deleteProperty(globalThis, "localStorage");
    }
  }
});
