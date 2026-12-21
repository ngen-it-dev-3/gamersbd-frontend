import assert from "node:assert/strict";
import test from "node:test";
import {
  getCategoryLandingTheme,
  getStorefrontModePalette,
} from "../config/storefrontThemes";

function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(first: string, second: string) {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (lighter + 0.05) / (darker + 0.05);
}

test("category header, top bar, and footer palettes stay readable in both modes", () => {
  const categories = [
    ["/gaming", "#e11d48"],
    ["/sports", "#17854f"],
    ["/fitness", "#c1ec55"],
    ["/kids-zone", "#e36b3f"],
  ] as const;

  for (const [route, accent] of categories) {
    const theme = getCategoryLandingTheme(route, accent);
    const light = getStorefrontModePalette(theme, false);
    const dark = getStorefrontModePalette(theme, true);

    for (const palette of [light, dark]) {
      assert.ok(contrastRatio(palette.headerText, palette.headerSurface) >= 4.5);
      assert.ok(contrastRatio(palette.topBarText, palette.topBarSurface) >= 4.5);
      assert.ok(contrastRatio(palette.footerText, palette.footerSurface) >= 4.5);
      assert.ok(contrastRatio(palette.accentText, palette.headerSurface) >= 4.5);
      assert.ok(contrastRatio(palette.accentText, palette.topBarSurface) >= 4.5);
      assert.ok(contrastRatio(palette.accentText, palette.footerSurface) >= 4.5);
    }

    assert.notEqual(light.headerSurface, dark.headerSurface);
    assert.notEqual(light.footerSurface, dark.footerSurface);
  }
});

test("category landing surfaces and text follow the selected color mode", () => {
  const categories = [
    ["/gaming", "#e11d48"],
    ["/sports", "#17854f"],
    ["/fitness", "#c1ec55"],
    ["/kids-zone", "#e36b3f"],
  ] as const;

  for (const [route, accent] of categories) {
    const light = getCategoryLandingTheme(route, accent, false);
    const dark = getCategoryLandingTheme(route, accent, true);

    assert.equal(light.pageText, "#111827");
    assert.equal(light.cardSurface, "#ffffff");
    assert.equal(dark.pageText, "#f9fafb");
    assert.notEqual(light.pageSurface, dark.pageSurface);
    assert.notEqual(light.panelSurface, dark.panelSurface);
    assert.ok(contrastRatio("#ffffff", light.accentStrong) >= 4.5);
  }
});
