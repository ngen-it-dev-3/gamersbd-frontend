const configuredApiOrigin =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const API_ORIGIN = configuredApiOrigin.replace(/\/+$/, "");
export const API_ROOT_URL = `${API_ORIGIN}/api`;
