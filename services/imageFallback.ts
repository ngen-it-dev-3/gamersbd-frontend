import { API_ORIGIN } from "./apiBase";

export const NO_IMAGE_FALLBACK = "/images/fallback/fallback-product.jpeg";

const isImageUrl = (value: string): boolean =>
  value.startsWith("data:image/") ||
  value.startsWith("http://") ||
  value.startsWith("https://");

export function resolveImageSource(source: unknown): string {
  if (Array.isArray(source)) {
    for (const candidate of source) {
      const resolved = resolveImageSource(candidate);
      if (resolved !== NO_IMAGE_FALLBACK) return resolved;
    }
    return NO_IMAGE_FALLBACK;
  }

  if (source && typeof source === "object") {
    const image = source as Record<string, unknown>;
    for (const key of ["url", "secure_url", "src", "path", "dataUrl", "image", "base64"]) {
      if (image[key]) return resolveImageSource(image[key]);
    }
    return NO_IMAGE_FALLBACK;
  }

  if (typeof source !== "string") return NO_IMAGE_FALLBACK;
  const value = source.trim();
  if (!value) return NO_IMAGE_FALLBACK;
  if (isImageUrl(value)) return value;

  const compactBase64 = value.replace(/\s+/g, "");
  if (
    compactBase64.length >= 64 &&
    /^[A-Za-z0-9+/=]+$/.test(compactBase64)
  ) {
    const mime = compactBase64.startsWith("/9j/")
      ? "image/jpeg"
      : compactBase64.startsWith("iVBORw0KGgo")
        ? "image/png"
        : compactBase64.startsWith("UklGR")
          ? "image/webp"
          : "image/png";
    return `data:${mime};base64,${compactBase64}`;
  }

  if (/^\/(?:images\/|placeholder)/.test(value)) return value;
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
}
