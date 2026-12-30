"use client";

import React from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2 } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useCurrency } from "../../contact/CurrencyContext";
import { useLanguage } from "../../contexts/languageContext";

const CartPage = () => {
  const { formatPrice } = useCurrency();
  const { t } = useLanguage();
  const { items, subtotal, updateQuantity, removeFromCart, isLoading } = useCart();
  const hasUnavailableItems = items.some(
    (item) =>
      !item.inStock ||
      (item.availableStock != null && item.quantity > item.availableStock),
  );

  if (isLoading && items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-amber-600" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4">
        <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center">
          <ShoppingBag size={48} className="text-gray-500" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t("Your cart is empty")}</h2>
          <p className="text-slate-500 dark:text-gray-400">Looks like you haven't added anything to your cart yet.</p>
        </div>
        <Link 
          href="/shop" 
          className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-md font-medium transition-all"
        >
          {t("Browse Products")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">{t("Shopping Cart")} ({items.length})</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div 
              key={item._id} 
              className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-white dark:bg-[#1a1a1a] rounded-xl border border-slate-200 dark:border-gray-800 group hover:border-slate-300 dark:hover:border-gray-700 transition-all"
            >
              {/* Product Image */}
              <div className="w-full sm:w-24 h-24 flex-shrink-0 bg-gray-900 rounded-lg overflow-hidden">
                <img
                  src={item.image || "/images/fallback/fallback-product.jpeg"}
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
              </div>
              
              {/* Product Details */}
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{item.name}</h3>
                {item.variantLabel && (
                  <p className="text-sm text-slate-500 dark:text-gray-400">{item.variantLabel}</p>
                )}
                {item.unavailableReason && (
                  <p className="mt-1 text-sm text-red-400">{item.unavailableReason}</p>
                )}
                <p className="text-amber-500 font-bold text-lg">{formatPrice(item.price)}</p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-4 bg-[#2a2a2a] rounded-lg p-1.5 border border-gray-700">
                <button 
                  onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))}
                  disabled={item.quantity <= 1}
                  className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="w-8 text-center font-medium text-slate-900 dark:text-white">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  disabled={item.availableStock != null && item.quantity >= item.availableStock}
                  className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={18} />
                </button>
              </div>

              {/* Remove Button */}
              <button 
                onClick={() => removeFromCart(item._id)}
                className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all"
                title="Remove item"
              >
                <Trash2 size={22} />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-xl border border-slate-200 dark:bg-[#1a1a1a] dark:border-gray-800 sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{t("Order Summary")}</h2>
            
            <div className="space-y-4 mb-8 border-b border-slate-200 dark:border-gray-800 pb-6">
              <div className="flex justify-between text-slate-500 dark:text-gray-400">
                <span>Subtotal</span>
                <span className="text-slate-900 dark:text-white">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-gray-400">
                <span>{t("Delivery")}</span>
                <span className="text-slate-900 dark:text-white">{t("Calculated at checkout")}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-gray-400 text-sm">
                <span>Taxes</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="flex justify-between text-xl font-bold text-slate-900 dark:text-white mb-8">
              <span>Total</span>
              <span className="text-amber-500">{formatPrice(subtotal)}</span>
            </div>

            <Link 
              href={hasUnavailableItems ? "/cart" : "/checkout"}
              aria-disabled={hasUnavailableItems}
              onClick={(event) => {
                if (hasUnavailableItems) event.preventDefault();
              }}
              className={`w-full py-4 rounded-lg font-bold flex items-center justify-center gap-3 shadow-lg transition-all ${
                hasUnavailableItems
                  ? "cursor-not-allowed bg-gray-700 text-gray-400"
                  : "bg-amber-600 text-white shadow-amber-900/20 hover:-translate-y-1 hover:bg-amber-700 active:translate-y-0"
              }`}
            >
              {t("Secure checkout")} <ArrowRight size={20} />
            </Link>
            {hasUnavailableItems && (
              <p className="mt-3 text-center text-sm text-red-400">
                Remove unavailable items or reduce quantities before checkout.
              </p>
            )}
            
            <p className="mt-4 text-center text-xs text-gray-500">
              Final delivery fees and taxes are calculated securely at checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;