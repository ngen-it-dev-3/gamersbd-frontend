import { API_ROOT_URL } from "./apiBase";

const supportedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);
const maximumImageSize = 5 * 1024 * 1024;

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  return (
    sessionStorage.getItem("token") ||
    localStorage.getItem("token") ||
    sessionStorage.getItem("userToken") ||
    localStorage.getItem("userToken")
  );
}

export async function uploadImage(file: File, token?: string): Promise<string> {
  if (!supportedImageTypes.has(file.type)) {
    throw new Error("Only JPEG, PNG, GIF, and WebP images are supported");
  }
  if (file.size > maximumImageSize) {
    throw new Error("Image size must be 5MB or less");
  }

  const authToken = token || getStoredAuthToken();
  if (!authToken) {
    throw new Error("You must be signed in to upload images");
  }

  const body = new FormData();
  body.append("image", file);

  const response = await fetch(`${API_ROOT_URL}/uploads/image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${authToken}` },
    body,
  });
  const responseBody = await response.text();
  let result: {
    success?: boolean;
    message?: string;
    data?: { url?: unknown };
  };
  try {
    result = JSON.parse(responseBody);
  } catch {
    if (
      response.status === 404 ||
      /Cannot POST\s+\/api\/uploads\/image/i.test(responseBody)
    ) {
      throw new Error(
        `The API server does not have the image upload route enabled. Restart or redeploy it with POST ${API_ROOT_URL}/uploads/image.`,
      );
    }
    throw new Error(
      `The image upload API returned an invalid response (HTTP ${response.status})`,
    );
  }

  if (!response.ok || !result.success || typeof result.data?.url !== "string") {
    const message = result.message || `Image upload failed (HTTP ${response.status})`;
    if (/Cannot POST\s+\/api\/uploads\/image/i.test(message)) {
      throw new Error(
        `The API server does not have the image upload route enabled. Restart or redeploy it with POST ${API_ROOT_URL}/uploads/image.`,
      );
    }
    throw new Error(message);
  }

  return result.data.url;
}
