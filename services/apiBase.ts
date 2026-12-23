const configuredApiOrigin =
  process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com";

export const API_ORIGIN = configuredApiOrigin.replace(/\/+$/, "");
export const API_ROOT_URL = `${API_ORIGIN}/api`;
