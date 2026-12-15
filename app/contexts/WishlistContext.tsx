"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useUserAuth } from "./UserAuthContext";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "@/services/imageFallback";

const GUEST_WISHLIST_KEY = "gamersbd-guest-wishlist";
const LEGACY_SAVED_PICKS_KEY = "gamersbd-category-landing-saved";

export interface WishlistProductInput {
  _id?: string;
  id?: string;
  name?: string;
  price?: number;
  discountPrice?: number;
  finalPrice?: number;
  images?: unknown[];
  image?: unknown;
  mainImage?: unknown;
  stock?: number;
  slug?: string;
  rating?: number;
  brand?: string;
  platform?: string[];
}

export interface WishlistItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    price: number;
    discountPrice?: number;
    finalPrice: number;
    images: string[];
    stock: number;
    slug: string;
    rating?: number;
    brand?: string;
    platform?: string[];
  };
  addedAt: string;
  note?: string;
}

export interface Wishlist {
  _id: string;
  name: string;
  isPublic: boolean;
  shareId?: string;
  totalItems: number;
  items: WishlistItem[];
  createdAt: string;
  updatedAt: string;
}

interface WishlistContextType {
  wishlist: Wishlist | null;
  isLoading: boolean;
  addToWishlist: (
    productOrId: string | WishlistProductInput,
    note?: string,
  ) => Promise<boolean>;
  removeFromWishlist: (itemIdOrProductId: string) => Promise<boolean>;
  clearWishlist: () => Promise<boolean>;
  updateSettings: (name?: string, isPublic?: boolean) => Promise<boolean>;
  checkInWishlist: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
  getShareableLink: () => string;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

function buildGuestWishlist(items: WishlistItem[]): Wishlist {
  const now = new Date().toISOString();
  return {
    _id: "guest-wishlist",
    name: "My Wishlist",
    isPublic: false,
    totalItems: items.length,
    items,
    createdAt: now,
    updatedAt: now,
  };
}

function syncLegacySavedIds(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const ids = items.map((item) => item.product._id);
    window.localStorage.setItem(LEGACY_SAVED_PICKS_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

function readGuestItemsFromStorage(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_WISHLIST_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is WishlistItem =>
            Boolean(item) &&
            typeof item === "object" &&
            Boolean((item as WishlistItem).product?._id),
        );
      }
    }

    // Migrate any legacy IDs saved before guest wishlist was unified
    const legacyRaw = window.localStorage.getItem(LEGACY_SAVED_PICKS_KEY);
    if (legacyRaw) {
      const legacyParsed: unknown = JSON.parse(legacyRaw);
      if (Array.isArray(legacyParsed)) {
        const migrated: WishlistItem[] = legacyParsed
          .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
          .map((id) => ({
            _id: `guest-${id}`,
            product: {
              _id: id,
              name: `Saved Item #${id.slice(-6)}`,
              price: 0,
              finalPrice: 0,
              images: [NO_IMAGE_FALLBACK],
              stock: 10,
              slug: id,
            },
            addedAt: new Date().toISOString(),
          }));
        if (migrated.length > 0) {
          writeGuestItemsToStorage(migrated);
        }
        return migrated;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return [];
}

function writeGuestItemsToStorage(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(items));
    syncLegacySavedIds(items);
  } catch {
    // ignore storage quota errors
  }
}

function extractProductId(productOrId: string | WishlistProductInput): string {
  if (typeof productOrId === "string") return productOrId.trim();
  return String(productOrId?._id || productOrId?.id || "").trim();
}

function buildGuestItemFromInput(
  productOrId: string | WishlistProductInput,
  note?: string,
): WishlistItem {
  const productId = extractProductId(productOrId);
  const input: WishlistProductInput =
    typeof productOrId === "string" ? { _id: productId } : productOrId;

  const rawPrice = Number(input.price ?? input.finalPrice ?? 0);
  const rawFinal = Number(
    input.finalPrice ?? input.discountPrice ?? input.price ?? 0,
  );
  const rawDiscount =
    input.discountPrice !== undefined && input.discountPrice !== null
      ? Number(input.discountPrice)
      : rawFinal < rawPrice
        ? rawFinal
        : undefined;

  const resolvedImg = resolveImageSource(
    input.images?.[0] || input.image || input.mainImage,
  );

  return {
    _id: `guest-${productId}`,
    product: {
      _id: productId,
      name: input.name?.trim() || "Wishlist Product",
      price: rawPrice > 0 ? rawPrice : rawFinal,
      discountPrice: rawDiscount,
      finalPrice: rawFinal > 0 ? rawFinal : rawPrice,
      images: [resolvedImg || NO_IMAGE_FALLBACK],
      stock: typeof input.stock === "number" ? input.stock : 10,
      slug: input.slug?.trim() || productId,
      rating: typeof input.rating === "number" ? input.rating : undefined,
      brand: input.brand,
      platform: Array.isArray(input.platform) ? input.platform : undefined,
    },
    addedAt: new Date().toISOString(),
    note,
  };
}

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, token } = useUserAuth();

  const dispatchWishlistEvent = useCallback(
    (detail: Record<string, unknown>) => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("wishlist-updated", { detail }));
      }
    },
    [],
  );

  const loadGuestWishlist = useCallback(() => {
    const items = readGuestItemsFromStorage();
    setWishlist(buildGuestWishlist(items));
    setIsLoading(false);
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!token || !user) {
      loadGuestWishlist();
      return;
    }

    try {
      // Sync any guest items saved before login into the user's account
      const guestItems = readGuestItemsFromStorage();
      if (guestItems.length > 0) {
        await Promise.allSettled(
          guestItems.map((item) =>
            axios.post(
              `${API_ROOT_URL}/wishlist/add`,
              { productId: item.product._id, note: item.note },
              { headers: { Authorization: `Bearer ${token}` } },
            ),
          ),
        );
        writeGuestItemsToStorage([]);
      }

      const response = await axios.get(`${API_ROOT_URL}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setWishlist(response.data.wishlist);
      } else {
        setWishlist(null);
      }
    } catch (error: any) {
      console.error("Failed to fetch wishlist:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      setWishlist(null);
    } finally {
      setIsLoading(false);
    }
  }, [token, user, loadGuestWishlist]);

  useEffect(() => {
    void refreshWishlist();
  }, [refreshWishlist]);

  // Keep guest wishlist synced across browser tabs
  useEffect(() => {
    if (token && user) return;
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === GUEST_WISHLIST_KEY ||
        event.key === LEGACY_SAVED_PICKS_KEY
      ) {
        loadGuestWishlist();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [token, user, loadGuestWishlist]);

  const addToWishlist = async (
    productOrId: string | WishlistProductInput,
    note?: string,
  ): Promise<boolean> => {
    const productId = extractProductId(productOrId);
    if (!productId) return false;

    // Guest mode: save locally without requiring login
    if (!token || !user) {
      const currentItems = readGuestItemsFromStorage();
      const exists = currentItems.some(
        (item) => item.product._id === productId,
      );

      if (exists) {
        toast.success("Already in your wishlist");
        return true;
      }

      const newItem = buildGuestItemFromInput(productOrId, note);
      const nextItems = [newItem, ...currentItems];
      writeGuestItemsToStorage(nextItems);
      setWishlist(buildGuestWishlist(nextItems));
      dispatchWishlistEvent({ action: "add", productId });
      return true;
    }

    // Authenticated mode
    try {
      const response = await axios.post(
        `${API_ROOT_URL}/wishlist/add`,
        { productId, note },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Added to wishlist");
        dispatchWishlistEvent({ action: "add", productId });
        return true;
      }
      return false;
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Failed to add to wishlist";
      toast.error(message);
      return false;
    }
  };

  const removeFromWishlist = async (
    itemIdOrProductId: string,
  ): Promise<boolean> => {
    if (!itemIdOrProductId) return false;

    // Guest mode
    if (!token || !user) {
      const currentItems = readGuestItemsFromStorage();
      const nextItems = currentItems.filter(
        (item) =>
          item._id !== itemIdOrProductId &&
          item.product._id !== itemIdOrProductId &&
          `guest-${item.product._id}` !== itemIdOrProductId,
      );
      writeGuestItemsToStorage(nextItems);
      setWishlist(buildGuestWishlist(nextItems));
      dispatchWishlistEvent({ action: "remove", itemId: itemIdOrProductId });
      return true;
    }

    // Authenticated mode
    try {
      const response = await axios.delete(
        `${API_ROOT_URL}/wishlist/remove/${itemIdOrProductId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Removed from wishlist");
        dispatchWishlistEvent({ action: "remove", itemId: itemIdOrProductId });
        return true;
      }
      return false;
    } catch {
      toast.error("Failed to remove from wishlist");
      return false;
    }
  };

  const clearWishlist = async (): Promise<boolean> => {
    // Guest mode
    if (!token || !user) {
      writeGuestItemsToStorage([]);
      setWishlist(buildGuestWishlist([]));
      toast.success("Wishlist cleared");
      dispatchWishlistEvent({ action: "clear" });
      return true;
    }

    // Authenticated mode
    try {
      const response = await axios.delete(`${API_ROOT_URL}/wishlist/clear`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Wishlist cleared");
        dispatchWishlistEvent({ action: "clear" });
        return true;
      }
      return false;
    } catch {
      toast.error("Failed to clear wishlist");
      return false;
    }
  };

  const updateSettings = async (
    name?: string,
    isPublic?: boolean,
  ): Promise<boolean> => {
    if (!token || !user) {
      if (wishlist) {
        setWishlist({
          ...wishlist,
          name: name ?? wishlist.name,
          isPublic: isPublic ?? wishlist.isPublic,
        });
      }
      return true;
    }

    try {
      const response = await axios.put(
        `${API_ROOT_URL}/wishlist/settings`,
        { name, isPublic },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        if (wishlist) {
          setWishlist({
            ...wishlist,
            name: response.data.wishlist.name,
            isPublic: response.data.wishlist.isPublic,
            shareId: response.data.wishlist.shareId,
          });
        }
        toast.success("Settings updated");
        return true;
      }
      return false;
    } catch {
      toast.error("Failed to update settings");
      return false;
    }
  };

  const checkInWishlist = useCallback(
    (productId: string): boolean => {
      if (!wishlist?.items) return false;
      return wishlist.items.some((item) => item.product._id === productId);
    },
    [wishlist],
  );

  const getShareableLink = (): string => {
    if (!wishlist?.shareId || typeof window === "undefined") return "";
    return `${window.location.origin}/wishlist/shared/${wishlist.shareId}`;
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isLoading,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        updateSettings,
        checkInWishlist,
        refreshWishlist,
        getShareableLink,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};