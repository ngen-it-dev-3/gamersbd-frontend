import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contentPageService,
  fixedContentPages,
} from "../services/admin/contentPage.service";

test("fixed customer pages call their independent public API paths", async () => {
  const originalFetch = globalThis.fetch;
  const requestedUrls: string[] = [];
  globalThis.fetch = async (input) => {
    requestedUrls.push(String(input));
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          title: "Test page",
          slug: "test",
          content: "<p>Test</p>",
          status: "published",
          metaTitle: "",
          metaDescription: "",
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };

  try {
    for (const page of fixedContentPages) {
      await contentPageService.getPublished(page.slug);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }

  for (const page of fixedContentPages) {
    assert.ok(
      requestedUrls.some((url) => url.endsWith(`/content-pages/${page.apiKey}`)),
      `No request used the dedicated API for ${page.title}`,
    );
  }
});
