import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addRecentlyViewedProduct,
  getRecentlyViewedProductIds,
  getTrackingConsent,
  isKidsTrackingContext,
  recordTrackingEvent,
  saveTrackingConsent,
  TRACKING_CONSENT_VERSION,
} from "../services/trackingClient";

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalFetchDescriptor = Object.getOwnPropertyDescriptor(globalThis, "fetch");

function installTrackingBrowser(values: Map<string, string>) {
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage,
      sessionStorage: { getItem: () => null },
      crypto: { randomUUID: () => "123e4567-e89b-42d3-a456-426614174000" },
    },
  });
}

function restoreTrackingBrowser() {
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
  if (originalFetchDescriptor) {
    Object.defineProperty(globalThis, "fetch", originalFetchDescriptor);
  } else {
    Reflect.deleteProperty(globalThis, "fetch");
  }
}

test("recently viewed stays disabled without consent and in Kids store", () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
  const values = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage },
  });

  try {
    assert.equal(getTrackingConsent(), "unknown");
    addRecentlyViewedProduct("product-1", "/gaming");
    assert.equal(values.has("recently_viewed_products"), false);

    values.set("gamersbd_tracking_consent", "accepted");
    assert.equal(getTrackingConsent(), "unknown");
    assert.equal(values.has("recently_viewed_products"), false);
    values.set(
      "gamersbd_tracking_consent_version",
      String(TRACKING_CONSENT_VERSION),
    );
    assert.equal(getTrackingConsent(), "accepted");
    addRecentlyViewedProduct("kids-product", "/kids-zone");
    assert.equal(values.has("recently_viewed_products"), false);

    addRecentlyViewedProduct("gaming-product", "/gaming");
    assert.deepEqual(getRecentlyViewedProductIds(), ["gaming-product"]);
    assert.equal(isKidsTrackingContext("/category/kids-zone"), true);
  } finally {
    if (originalDescriptor) Object.defineProperty(globalThis, "window", originalDescriptor);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("privacy consent persists only after the API confirms the choice", async () => {
  const values = new Map<string, string>();
  installTrackingBrowser(values);
  const requests: string[] = [];
  const requestBodies: Record<string, unknown>[] = [];
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: async (input: RequestInfo | URL, init?: RequestInit) => {
      requests.push(String(input));
      if (typeof init?.body === "string") {
        requestBodies.push(JSON.parse(init.body) as Record<string, unknown>);
      }
      return {
        ok: true,
        json: async () => ({ success: true, trackingEnabled: true }),
      } as Response;
    },
  });

  try {
    const savedConsent = await saveTrackingConsent(true, {
      pathname: "/gaming",
      categorySlug: "gaming",
    });
    assert.equal(savedConsent, "accepted");
    assert.equal(values.get("gamersbd_tracking_consent"), "accepted");
    assert.equal(
      values.get("gamersbd_tracking_consent_version"),
      String(TRACKING_CONSENT_VERSION),
    );
    assert.equal(
      requests[0],
      "https://gamersbd-api.onrender.com/api/tracking/consent",
    );
    assert.equal(
      values.get("gamersbd_tracking_browser_id"),
      "123e4567-e89b-42d3-a456-426614174000",
    );
    assert.equal(requestBodies[0].consentVersion, TRACKING_CONSENT_VERSION);
  } finally {
    restoreTrackingBrowser();
  }
});

test("tracking sends timezone only after current consent and leaves IP to the server", async () => {
  const values = new Map<string, string>();
  installTrackingBrowser(values);
  const requestBodies: Record<string, unknown>[] = [];
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (typeof init?.body === "string") {
        requestBodies.push(JSON.parse(init.body) as Record<string, unknown>);
      }
      return {
        ok: true,
        json: async () => ({ success: true, trackingEnabled: true }),
      } as Response;
    },
  });

  try {
    await saveTrackingConsent(true, { pathname: "/gaming" });
    await recordTrackingEvent({
      eventType: "ai_chat",
      pathname: "/gaming",
      metadata: {
        prompt: "Show me gaming deals",
        response: "Here are the current deals.",
      },
    });

    assert.equal(typeof requestBodies[1].clientTimeZone, "string");
    assert.equal("ipAddress" in requestBodies[1], false);
    assert.equal("browserName" in requestBodies[1], false);
    assert.deepEqual(requestBodies[1].metadata, {
      prompt: "Show me gaming deals",
      response: "Here are the current deals.",
    });
  } finally {
    restoreTrackingBrowser();
  }
});

test("failed privacy API requests keep the choice fail-closed and retryable", async () => {
  const values = new Map<string, string>([
    ["gamersbd_tracking_browser_id", "123e4567-e89b-42d3-a456-426614174000"],
    ["recently_viewed_products", '["product-1"]'],
  ]);
  installTrackingBrowser(values);
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    value: async () =>
      ({
        ok: false,
        json: async () => ({ success: false, message: "API unavailable" }),
      }) as Response,
  });

  try {
    await assert.rejects(
      saveTrackingConsent(false, { pathname: "/gaming" }),
      /API unavailable/,
    );
    assert.equal(values.get("gamersbd_tracking_consent"), "denied");
    assert.equal(
      values.get("gamersbd_tracking_browser_id"),
      "123e4567-e89b-42d3-a456-426614174000",
    );
    assert.equal(values.has("recently_viewed_products"), false);
  } finally {
    restoreTrackingBrowser();
  }
});
