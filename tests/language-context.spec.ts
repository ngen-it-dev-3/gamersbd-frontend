import assert from "node:assert/strict";
import test from "node:test";
import { getStorefrontLanguageFromGoogleCookie } from "../app/contexts/languageContext";

test("the Google Translate cookie determines the React language preference", () => {
  assert.equal(getStorefrontLanguageFromGoogleCookie(""), "en");
  assert.equal(
    getStorefrontLanguageFromGoogleCookie("googtrans=%2Fen%2Fen"),
    "en",
  );
  assert.equal(
    getStorefrontLanguageFromGoogleCookie("other=value; googtrans=%2Fen%2Fbn"),
    "bn",
  );
  assert.equal(
    getStorefrontLanguageFromGoogleCookie("googtrans=%2Fen%2Fes"),
    "en",
  );
  assert.equal(getStorefrontLanguageFromGoogleCookie("googtrans=%"), "en");
});
