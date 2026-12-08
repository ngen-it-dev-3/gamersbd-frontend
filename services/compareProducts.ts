const STORAGE_KEY = "gamersbd_compare_products";
const MAX_COMPARE_ITEMS = 4;

export const getComparedProductIds = (): string[] => {
  if (typeof window === "undefined") return [];
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id): id is string => typeof id === "string"))]
          .slice(0, MAX_COMPARE_ITEMS)
      : [];
  } catch {
    return [];
  }
};

export const setComparedProductIds = (ids: string[]): void => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, MAX_COMPARE_ITEMS)));
};

export const MAX_COMPARE_PRODUCTS = MAX_COMPARE_ITEMS;
