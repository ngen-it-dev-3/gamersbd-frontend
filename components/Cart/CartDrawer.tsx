// components/cart/CartDrawer.tsx
"use client";

import React, { Fragment, useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useTheme } from "next-themes";
import { useCart } from "../../app/contexts/CartContext";
import Link from "next/link";
import { useCurrency } from "../../app/contact/CurrencyContext";
import { useLanguage } from "../../app/contexts/languageContext";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "@/services/imageFallback";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

function useResolvedDarkMode(): boolean {
  const { resolvedTheme, theme } = useTheme();
  const [domDark, setDomDark] = useState(false);

  useEffect(() => {
    const readDomTheme = () => {
      if (typeof document === "undefined") return false;
      const root = document.documentElement;
      return (
        root.getAttribute("data-theme") === "dark" ||
        root.classList.contains("dark")
      );
    };

    setDomDark(readDomTheme());

    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setDomDark(readDomTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme, theme]);

  return (
    resolvedTheme === "dark" ||
    theme === "dark" ||
    (resolvedTheme !== "light" && domDark)
  );
}

const CartItemThumbnail = ({
  src,
  alt,
  isDark,
}: {
  src: unknown;
  alt: string;
  isDark: boolean;
}) => {
  const fallbackSrc = NO_IMAGE_FALLBACK || "/images/fallback/fallback-product.jpeg";
  const initialSrc = resolveImageSource(src) || fallbackSrc;
  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setImgSrc(initialSrc);
    setFailed(false);
  }, [initialSrc]);

  const handleError = () => {
    if (imgSrc !== fallbackSrc && !failed) {
      setImgSrc(fallbackSrc);
    } else {
      setFailed(true);
    }
  };

  return (
    <div
      style={{
        backgroundColor: isDark ? "#252730" : "#f1f5f9",
        borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
      }}
      className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border"
    >
      {!failed ? (
        <img
          src={imgSrc}
          alt={alt}
          onError={handleError}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ShoppingBag className="h-8 w-8 text-slate-400 dark:text-gray-600" />
        </div>
      )}
    </div>
  );
};

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const isDark = useResolvedDarkMode();
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    isLoading,
  } = useCart();

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      await removeFromCart(itemId);
    } else {
      await updateQuantity(itemId, newQuantity);
    }
  };

  const panelStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#181a20" : "#ffffff",
    color: isDark ? "#f8fafc" : "#0f172a",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
  };

  const footerStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#181a20" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
  };

  const qtyBoxStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#252730" : "#f8fafc",
    borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)",
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[90]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-300"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/70 backdrop-blur-[1px] transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300 sm:duration-500"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-300 sm:duration-500"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div
                    style={panelStyle}
                    className="flex h-full flex-col overflow-y-auto border-l shadow-2xl transition-colors duration-300"
                  >
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title
                          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                          className="text-lg font-semibold"
                        >
                          {t("Shopping Cart")} ({totalItems})
                        </Dialog.Title>
                        <button
                          type="button"
                          onClick={onClose}
                          aria-label="Close cart"
                          className="relative -m-2 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-8">
                        {items.length === 0 ? (
                          <div className="py-12 text-center">
                            <ShoppingBag className="mx-auto h-12 w-12 text-slate-400 dark:text-gray-600" />
                            <h3
                              style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}
                              className="mt-3 text-sm font-medium"
                            >
                              {t("Your cart is empty")}
                            </h3>
                            <p
                              style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                              className="mt-1 text-sm"
                            >
                              {t("Start adding some items to your cart!")}
                            </p>
                            <button
                              type="button"
                              onClick={onClose}
                              className="mt-5 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-amber-600 to-amber-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:from-amber-700 hover:to-amber-800"
                            >
                              {t("Continue Shopping")}
                            </button>
                          </div>
                        ) : (
                          <div className="flow-root">
                            <ul className="-my-6 divide-y divide-slate-200 dark:divide-gray-800">
                              {items.map((item) => (
                                <li key={item._id} className="flex py-6">
                                  <CartItemThumbnail
                                    src={item.image}
                                    alt={item.name}
                                    isDark={isDark}
                                  />

                                  <div className="ml-4 flex min-w-0 flex-1 flex-col">
                                    <div>
                                      <div className="flex justify-between gap-2 text-base font-medium">
                                        <h3
                                          style={{
                                            color: isDark ? "#ffffff" : "#0f172a",
                                          }}
                                          className="truncate pr-2"
                                        >
                                          {item.name}
                                        </h3>
                                        {/* <p
                                          style={{
                                            color: isDark ? "#ffffff" : "#0f172a",
                                          }}
                                          className="ml-2 shrink-0 font-semibold"
                                        >
                                          {formatPrice(item.price)}
                                        </p> */}
                                      </div>
                                      <p
                                        style={{
                                          color: isDark ? "#94a3b8" : "#64748b",
                                        }}
                                        className="mt-1 text-sm"
                                      >
                                        {formatPrice(item.price)} {t("each")}
                                      </p>
                                      {item.variantLabel && (
                                        <p
                                          style={{
                                            color: isDark ? "#94a3b8" : "#64748b",
                                          }}
                                          className="mt-1 text-xs"
                                        >
                                          {item.variantLabel}
                                        </p>
                                      )}
                                    </div>

                                    <div className="mt-3 flex flex-1 items-end justify-between text-sm">
                                      <div
                                        style={qtyBoxStyle}
                                        className="flex items-center gap-1 rounded-md border"
                                      >
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleUpdateQuantity(
                                              item._id,
                                              item.quantity - 1,
                                            )
                                          }
                                          aria-label={`Decrease quantity of ${item.name}`}
                                          className="rounded-l-md p-1.5 text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-40 dark:text-gray-200 dark:hover:bg-white/10"
                                          disabled={isLoading}
                                        >
                                          <Minus className="h-3 w-3" />
                                        </button>
                                        <span
                                          style={{
                                            color: isDark ? "#ffffff" : "#0f172a",
                                          }}
                                          className="w-8 text-center font-medium"
                                        >
                                          {item.quantity}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            void handleUpdateQuantity(
                                              item._id,
                                              item.quantity + 1,
                                            )
                                          }
                                          aria-label={`Increase quantity of ${item.name}`}
                                          className="rounded-r-md p-1.5 text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-40 dark:text-gray-200 dark:hover:bg-white/10"
                                          disabled={
                                            isLoading ||
                                            (item.availableStock != null &&
                                              item.quantity >=
                                                item.availableStock)
                                          }
                                        >
                                          <Plus className="h-3 w-3" />
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          void removeFromCart(item._id)
                                        }
                                        aria-label={`Remove ${item.name}`}
                                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:text-gray-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                                        disabled={isLoading}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                    {items.length > 0 && (
                      <div
                        style={footerStyle}
                        className="border-t px-4 py-6 transition-colors duration-300 sm:px-6"
                      >
                        <div className="mb-2 flex justify-between text-base font-medium">
                          <p style={{ color: isDark ? "#ffffff" : "#0f172a" }}>
                            {t("Subtotal")}
                          </p>
                          <p
                            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                            className="font-semibold"
                          >
                            {formatPrice(subtotal)}
                          </p>
                        </div>
                        <p
                          style={{ color: isDark ? "#94a3b8" : "#64748b" }}
                          className="mb-6 text-sm"
                        >
                          {t("Shipping and taxes calculated at checkout.")}
                        </p>
                        <div className="space-y-3">
                          <Link
                            href="/checkout"
                            onClick={onClose}
                            className="flex w-full items-center justify-center rounded-md bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-3 text-base font-medium text-white shadow-sm transition-all duration-300 hover:from-amber-700 hover:to-amber-800"
                          >
                            {t("Proceed to Checkout")}
                          </Link>
                          <button
                            type="button"
                            className="w-full text-center text-sm text-slate-500 transition-colors hover:text-amber-600 dark:text-gray-400 dark:hover:text-amber-500"
                            onClick={onClose}
                          >
                            {t("Continue Shopping")}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};