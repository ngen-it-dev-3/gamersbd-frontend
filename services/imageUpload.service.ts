import { API_ROOT_URL } from "./apiBase";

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
  const result = await response.json();

  if (!response.ok || !result.success || typeof result.data?.url !== "string") {
    throw new Error(result.message || "Image upload failed");
  }

  return result.data.url;
}
