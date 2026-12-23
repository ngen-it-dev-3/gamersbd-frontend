import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "../services/imageFallback";

test("resolveImageSource handles remote, public, and API-relative image paths", () => {
  assert.equal(
    resolveImageSource("https://cdn.example.com/product.jpg"),
    "https://cdn.example.com/product.jpg",
  );
  assert.equal(resolveImageSource("/images/logo.png"), "/images/logo.png");
  assert.equal(
    resolveImageSource("/uploads/product.jpg"),
    "https://gamersbd-api.onrender.com/uploads/product.jpg",
  );
});

test("resolveImageSource accepts common image object and array shapes", () => {
  assert.equal(
    resolveImageSource([{ secure_url: "https://cdn.example.com/product.jpg" }]),
    "https://cdn.example.com/product.jpg",
  );
});

test("resolveImageSource returns the shared fallback for missing values", () => {
  assert.equal(resolveImageSource(null), NO_IMAGE_FALLBACK);
  assert.equal(resolveImageSource([]), NO_IMAGE_FALLBACK);
});
