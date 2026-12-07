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

interface WishlistItem {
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

interface Wishlist {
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
  addToWishlist: (productId: string, note?: string) => Promise<boolean>;
  removeFromWishlist: (itemId: string) => Promise<boolean>;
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

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, token } = useUserAuth();

  const refreshWishlist = useCallback(async () => {
    if (!token || !user) {
      setWishlist(null);
      setIsLoading(false);
      return;
    }

    try {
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
  }, [token, user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  // FIXED: Changed endpoint from /add/${productId} to /add with body
  const addToWishlist = async (
    productId: string,
    note?: string,
  ): Promise<boolean> => {
    if (!token) {
      toast.error("Please login to add to wishlist");
      return false;
    }

    try {
      const response = await axios.post(
        `${API_ROOT_URL}/wishlist/add`,
        { productId, note },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Added to wishlist");

        // Dispatch custom event for real-time updates
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("wishlist-updated", {
              detail: { action: "add", productId },
            }),
          );
        }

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

  const removeFromWishlist = async (itemId: string): Promise<boolean> => {
    if (!token) return false;

    try {
      const response = await axios.delete(
        `${API_ROOT_URL}/wishlist/remove/${itemId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Removed from wishlist");

        // Dispatch custom event
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("wishlist-updated", {
              detail: { action: "remove", itemId },
            }),
          );
        }

        return true;
      }
      return false;
    } catch (error) {
      toast.error("Failed to remove from wishlist");
      return false;
    }
  };

  const clearWishlist = async (): Promise<boolean> => {
    if (!token) return false;

    try {
      const response = await axios.delete(`${API_ROOT_URL}/wishlist/clear`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        await refreshWishlist();
        toast.success("Wishlist cleared");

        // Dispatch custom event
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("wishlist-updated", {
              detail: { action: "clear" },
            }),
          );
        }

        return true;
      }
      return false;
    } catch (error) {
      toast.error("Failed to clear wishlist");
      return false;
    }
  };

  const updateSettings = async (
    name?: string,
    isPublic?: boolean,
  ): Promise<boolean> => {
    if (!token) return false;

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
    } catch (error) {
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
    if (!wishlist?.shareId) return "";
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
