import assert from "node:assert/strict";
import { test } from "node:test";
import { uploadImage } from "../services/imageUpload.service";

test("uploadImage rejects unsupported image formats before sending", async () => {
  const file = new File([], "image.svg", { type: "image/svg+xml" });

  await assert.rejects(
    uploadImage(file, "test-token"),
    /Only JPEG, PNG, GIF, and WebP images are supported/,
  );
});

test("uploadImage rejects files larger than the server limit", async () => {
  const file = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "image.jpg", {
    type: "image/jpeg",
  });

  await assert.rejects(uploadImage(file, "test-token"), /5MB or less/);
});

test("uploadImage explains when the server upload route is missing", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response("Cannot POST /api/uploads/image", {
      status: 404,
      headers: { "Content-Type": "text/html" },
    });

  try {
    const file = new File(["image"], "image.jpg", { type: "image/jpeg" });
    await assert.rejects(
      uploadImage(file, "test-token"),
      /API server does not have the image upload route enabled/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
