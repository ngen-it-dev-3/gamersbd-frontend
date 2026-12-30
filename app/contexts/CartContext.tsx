"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { resolveImageSource } from "../../services/imageFallback";
import { recordTrackingEvent } from "@/services/trackingClient";

export interface CartItem {
  _id: string;
  // id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  slug?: string;
  inStock?: boolean;
  platform?: string;
  originalPrice?: number;
  variantId?: string;
  variantLabel?: string;
  availableStock?: number;
  unavailableReason?: string;
}

export interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isLoading: boolean;
  addToCart: (product: any, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  removeFromCart: (itemId: string) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  clearGuestCart: () => void;  // ✅ ADDED
  refreshCart: () => Promise<void>;
  isAddingProduct: (productId: string) => boolean;
  syncGuestCartWithBackend: () => Promise<boolean>;
  getCartTotal: () => number;  // ✅ ADDED
  getCartCount: () => number;  // ✅ ADDED
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

interface CartProviderProps {
  children: React.ReactNode;
  baseUrl?: string;
}

export const CartProvider = ({
  children,
  baseUrl = process.env.NEXT_PUBLIC_API_URL || "https://gamersbd-api.onrender.com"
}: CartProviderProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [addingItems, setAddingItems] = useState<Set<string>>(new Set());

  // Use ref to store fetchCart to avoid dependency issues
  const fetchCartRef = useRef<(() => Promise<void>) | null>(null);

  // Helper to get auth token
  const getAuthToken = useCallback(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('userToken') || localStorage.getItem('userToken');
    }
    return null;
  }, []);

  // Helper to check if user is logged in
  const isLoggedIn = useCallback(() => {
    return !!getAuthToken();
  }, [getAuthToken]);

  // Transform cart items from backend format
  const transformCartItems = useCallback((cartData: any): CartItem[] => {
    if (!cartData || !cartData.items || !Array.isArray(cartData.items)) {
      return [];
    }

    return cartData.items.map((item: any) => {
      const product = item.product || {};
      const variant = item.variant || product.variants?.find(
        (candidate: any) => String(candidate._id) === String(item.variantId),
      );
      const basePrice = variant?.price ?? product.price ?? 0;
      const stockValue = variant?.stock ?? product.stock;
      const parsedStock = Number(stockValue);
      const availableStock =
        stockValue == null || !Number.isFinite(parsedStock)
          ? undefined
          : parsedStock;
      const discountPrice = variant?.discountPrice ?? (
        variant?.price == null ? product.discountPrice : undefined
      );
      const calculatedPrice =
        discountPrice > 0 && discountPrice < basePrice
          ? discountPrice
          : basePrice;
      const finalPrice = Number(product.finalPrice);
      const price = Number.isFinite(finalPrice) ? finalPrice : calculatedPrice;

      return {
        _id: item._id,
        productId: product._id || item.product,
        name: product.name || 'Unknown Product',
        price: price,
        quantity: item.quantity,
        image: resolveImageSource(
          variant?.image || product.images?.[0] || product.mainImage,
        ),
        slug: product.slug,
        inStock: availableStock == null || availableStock > 0,
        platform: item.platform || undefined,
        originalPrice: variant?.price ?? product.price ?? price,
        variantId: item.variantId ? String(item.variantId) : variant?._id,
        variantLabel:
          variant?.label ||
          variant?.attributes?.map((attribute: { name: string; value: string }) =>
            `${attribute.name}: ${attribute.value}`,
          ).join(" / "),
        availableStock,
        unavailableReason: item.unavailableReason,
      };
    });
  }, []);

  // Fetch cart from backend
  const fetchCart = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      const savedCart = localStorage.getItem('guest_cart');
      if (savedCart) {
        try {
          const parsed = JSON.parse(savedCart);
          setItems(
            Array.isArray(parsed)
              ? parsed.map((item) => ({
                  ...item,
                  image: resolveImageSource(item.image),
                }))
              : [],
          );
        } catch (e) {
          setItems([]);
        }
      } else {
        setItems([]);
      }
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${baseUrl}/api/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data?.success && response.data?.cart) {
        const transformed = transformCartItems(response.data.cart);
        setItems(transformed);
      } else {
        setItems([]);
      }
    } catch (error: any) {
      console.error("Failed to fetch cart:", error.message);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [baseUrl, getAuthToken, transformCartItems]);

  // Store fetchCart in ref
  useEffect(() => {
    fetchCartRef.current = fetchCart;
  }, [fetchCart]);

  // ✅ IMPLEMENTED: Clear guest cart
  const clearGuestCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem('guest_cart');
    localStorage.removeItem('cart');
  }, []);

  // Sync guest cart with backend after login
  const syncGuestCartWithBackend = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return false;

    const guestCart = localStorage.getItem('guest_cart');
    if (!guestCart) return false;

    try {
      const guestItems = JSON.parse(guestCart);
      if (guestItems.length === 0) return false;

      setIsLoading(true);

      // Sync each item individually to the backend
      let syncSuccess = true;
      for (const item of guestItems) {
        try {
          const response = await axios.post(
            `${baseUrl}/api/cart/add`,
            { 
              productId: item.productId, 
              quantity: item.quantity,
              platform: item.platform,
              variantId: item.variantId,
            },
            { headers: { 'Authorization': `Bearer ${token}` } }
          );

          if (!response.data?.success) {
            syncSuccess = false;
          }
        } catch (error) {
          console.error("Failed to sync item:", item, error);
          syncSuccess = false;
        }
      }

      // Clear guest cart after sync attempt
      clearGuestCart();

      // Refresh cart from backend
      if (fetchCartRef.current) {
        await fetchCartRef.current();
      }

      if (syncSuccess) {
        toast.success('Cart synced successfully!');
      } else {
        toast.success('Cart synced with some items');
      }
      
      return syncSuccess;
    } catch (error) {
      console.error("Failed to sync cart:", error);
      toast.error('Failed to sync cart');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [baseUrl, getAuthToken, clearGuestCart]);

  // Save guest cart to localStorage
  const saveGuestCart = useCallback((cartItems: CartItem[]) => {
    localStorage.setItem('guest_cart', JSON.stringify(cartItems));
    localStorage.setItem("gamersbd_cart_updated_at", String(Date.now()));
  }, []);

  // Add to cart
  const addToCart = useCallback(async (product: any, quantity: number = 1): Promise<boolean> => {
    const productId = product._id || product.id;
    if (!productId) {
      toast.error("Invalid product");
      return false;
    }

    setAddingItems(prev => new Set(prev).add(productId));

    try {
      const platforms = Array.isArray(product.platform)
        ? product.platform.filter(
            (value: unknown): value is string =>
              typeof value === "string" && value.trim().length > 0,
          )
        : [];
      const platform =
        typeof product.platform === "string"
          ? product.platform
          : platforms.length === 1
            ? platforms[0]
            : undefined;
      if (!isLoggedIn()) {
        const existingItem = items.find(
          (item) =>
            item.productId === productId &&
            item.variantId === product.variantId,
        );
        const availableStock = Number(product.stock);
        if (
          Number.isFinite(availableStock) &&
          availableStock >= 0 &&
          (existingItem?.quantity || 0) + quantity > availableStock
        ) {
          toast.error(`Only ${availableStock} items are available`);
          return false;
        }
        // Guest mode
        const newItem: CartItem = {
          _id: `${productId}_${Date.now()}`,
          productId: productId,
          name: product.name,
          price: product.discountPrice || product.price,
          quantity: quantity,
          image: resolveImageSource(
            product.image || product.images?.[0] || product.mainImage,
          ),
          inStock: true,
          platform,
          variantId: product.variantId,
          variantLabel: product.variantLabel,
          availableStock: product.stock,
        };

        setItems(prevItems => {
          const existingIndex = prevItems.findIndex(
            (item) =>
              item.productId === productId &&
              item.variantId === product.variantId,
          );
          let updatedItems;

          if (existingIndex >= 0) {
            updatedItems = [...prevItems];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + quantity
            };
          } else {
            updatedItems = [...prevItems, newItem];
          }
          void recordTrackingEvent({
            eventType: "cart_add",
            pathname: typeof window === "undefined" ? "/" : window.location.pathname,
            productId: String(product._id || product.id || ""),
            metadata: { quantity, source: "cart" },
          });

          saveGuestCart(updatedItems);
          return updatedItems;
        });

        toast.success(`${product.name} added to cart!`);
        return true;
      }

      // Auth mode
      const token = getAuthToken();
      const response = await axios.post(
        `${baseUrl}/api/cart/add`,
        { productId, quantity, platform, variantId: product.variantId },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data?.success && response.data?.cart) {
        const transformed = transformCartItems(response.data.cart);
        setItems(transformed);
        void recordTrackingEvent({
          eventType: "cart_add",
          pathname: typeof window === "undefined" ? "/" : window.location.pathname,
          productId: String(productId || ""),
          metadata: { quantity, source: "cart" },
        });
        toast.success(`${product.name} added to cart!`);
        return true;
      } else {
        throw new Error(response.data?.message || "Failed to add to cart");
      }
    } catch (error: any) {
      console.error("Add to cart error:", error.message);
      toast.error(error.response?.data?.message || "Failed to add to cart");
      return false;
    } finally {
      setAddingItems(prev => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  }, [isLoggedIn, getAuthToken, baseUrl, transformCartItems, saveGuestCart, items]);

  // Check if a product is currently being added
  const isAddingProduct = useCallback((productId: string) => {
    return addingItems.has(productId);
  }, [addingItems]);

  // Update quantity
  const updateQuantity = useCallback(async (itemId: string, quantity: number): Promise<boolean> => {
    if (quantity < 1) {
      return removeFromCart(itemId);
    }

    try {
      if (!isLoggedIn()) {
        const itemBeingUpdated = items.find((item) => item._id === itemId);
        if (
          itemBeingUpdated?.availableStock != null &&
          quantity > itemBeingUpdated.availableStock
        ) {
          toast.error(`Only ${itemBeingUpdated.availableStock} items are available`);
          return false;
        }
        setItems(prevItems => {
          const updatedItems = prevItems.map(item =>
            item._id === itemId ? { ...item, quantity } : item
          );
          saveGuestCart(updatedItems);
          return updatedItems;
        });
        return true;
      }

      const token = getAuthToken();
      const response = await axios.put(
        `${baseUrl}/api/cart/update/${itemId}`,
        { quantity },
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data?.success && response.data?.cart) {
        const transformed = transformCartItems(response.data.cart);
        setItems(transformed);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error("Update quantity error:", error);
      toast.error("Failed to update quantity");
      return false;
    }
  }, [isLoggedIn, getAuthToken, baseUrl, transformCartItems, saveGuestCart, items]);

  // Remove from cart
  const removeFromCart = useCallback(async (itemId: string): Promise<boolean> => {
    try {
      if (!isLoggedIn()) {
        setItems(prevItems => {
          const updatedItems = prevItems.filter(item => item._id !== itemId);
          saveGuestCart(updatedItems);
          return updatedItems;
        });
        toast.success("Item removed");
        return true;
      }

      const token = getAuthToken();
      const response = await axios.delete(
        `${baseUrl}/api/cart/remove/${itemId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data?.success && response.data?.cart) {
        const transformed = transformCartItems(response.data.cart);
        setItems(transformed);
        toast.success("Item removed");
        return true;
      }
      return false;
    } catch (error: any) {
      console.error("Remove from cart error:", error);
      toast.error("Failed to remove item");
      return false;
    }
  }, [isLoggedIn, getAuthToken, baseUrl, transformCartItems, saveGuestCart]);

  // Clear cart
  const clearCart = useCallback(async (): Promise<boolean> => {
    try {
      if (!isLoggedIn()) {
        setItems([]);
        saveGuestCart([]);
        toast.success("Cart cleared");
        return true;
      }

      const token = getAuthToken();
      await axios.delete(`${baseUrl}/api/cart/clear`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      setItems([]);
      toast.success("Cart cleared");
      return true;
    } catch (error: any) {
      console.error("Clear cart error:", error);
      toast.error("Failed to clear cart");
      return false;
    }
  }, [isLoggedIn, getAuthToken, baseUrl, saveGuestCart]);

  // Refresh cart
  const refreshCart = useCallback(async () => {
    await fetchCart();
  }, [fetchCart]);

  // ✅ ADDED: Get cart total
  const getCartTotal = useCallback(() => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [items]);

  // ✅ ADDED: Get cart count
  const getCartCount = useCallback(() => {
    return items.reduce((count, item) => count + item.quantity, 0);
  }, [items]);

  // Load cart on mount
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Calculate totals
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      items,
      totalItems,
      subtotal,
      isLoading,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      clearGuestCart,  // ✅ EXPORTED
      refreshCart,
      isAddingProduct,
      syncGuestCartWithBackend,
      getCartTotal,    // ✅ EXPORTED
      getCartCount,    // ✅ EXPORTED
    }}>
      {children}
    </CartContext.Provider>
  );
};