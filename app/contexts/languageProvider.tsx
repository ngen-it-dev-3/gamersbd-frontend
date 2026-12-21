"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  LanguageContext,
  getStorefrontLanguageFromGoogleCookie,
  type StorefrontLanguage,
} from "./languageContext";

const translations: Record<StorefrontLanguage, Record<string, string>> = {
  en: {},
  bn: {
    Store: "স্টোর",
    "Track Order": "অর্ডার ট্র্যাক করুন",
    "About GB": "আমাদের সম্পর্কে",
    Contact: "যোগাযোগ",
    "Sign in": "লগ ইন",
    Home: "হোম",
    Shop: "শপ",
    "Choose an option": "একটি অপশন বেছে নিন",
    "In Stock": "স্টকে আছে",
    "Out of Stock": "স্টকে নেই",
    Quantity: "পরিমাণ",
    "Add to Cart": "কার্টে যোগ করুন",
    "Choose options": "অপশন বেছে নিন",
    "Buy Now": "এখনই কিনুন",
    "Add to Wishlist": "ইচ্ছেতালিকায় যোগ করুন",
    Wishlisted: "ইচ্ছেতালিকায় আছে",
    Share: "শেয়ার",
    Delivery: "ডেলিভারি",
    "Fee calculated at checkout": "চেকআউটে ডেলিভারি ফি হিসাব হবে",
    Warranty: "ওয়ারেন্টি",
    "Not specified": "উল্লেখ করা হয়নি",
    Returns: "রিটার্ন",
    "See our return policy": "রিটার্ন নীতিমালা দেখুন",
    "Secure Checkout": "নিরাপদ চেকআউট",
    "Recently Viewed": "সম্প্রতি দেখা",
    "Compare products": "পণ্য তুলনা",
    "Compare up to 4 products side by side.": "সর্বোচ্চ ৪টি পণ্য পাশাপাশি তুলনা করুন।",
    "Continue shopping": "কেনাকাটা চালিয়ে যান",
    "Continue Shopping": "কেনাকাটা চালিয়ে যান",
    "Proceed to Checkout": "চেকআউটে যান",
    Subtotal: "সাবটোটাল",
    "Clear comparison": "তুলনা মুছুন",
    "Your cart is empty": "আপনার কার্ট খালি",
    "Browse Products": "পণ্য দেখুন",
    "Shopping Cart": "শপিং কার্ট",
    "Calculated at checkout": "চেকআউটে হিসাব হবে",
    "Secure checkout": "নিরাপদ চেকআউট",
    description: "বিবরণ",
    specifications: "স্পেসিফিকেশন",
    reviews: "রিভিউ",
    "Add to compare": "তুলনায় যোগ করুন",
    "Remove from compare": "তুলনা থেকে সরান",
    Compare: "তুলনা",
    Product: "পণ্য",
    Price: "দাম",
    Category: "ক্যাটাগরি",
    Brand: "ব্র্যান্ড",
    Platforms: "প্ল্যাটফর্ম",
    Rating: "রেটিং",
    Stock: "স্টক",
    "Loading product comparison...": "পণ্যের তুলনা লোড হচ্ছে...",
    "Add at least 2 products to compare. You can compare up to 4.": "তুলনা করতে কমপক্ষে ২টি পণ্য যোগ করুন। সর্বোচ্চ ৪টি পণ্য তুলনা করা যাবে।",
    "Browse products": "পণ্য দেখুন",
    Checkout: "চেকআউট",
    "Contact & Shipping": "যোগাযোগ ও ডেলিভারি",
    "Email address *": "ইমেইল ঠিকানা *",
    "Full Name *": "পুরো নাম *",
    "Phone Number *": "ফোন নম্বর *",
    "Address Line 1 *": "ঠিকানার লাইন ১ *",
    "Address Line 2 (Optional)": "ঠিকানার লাইন ২ (ঐচ্ছিক)",
    "City *": "শহর *",
    "State/Division *": "বিভাগ *",
    "Postal Code *": "পোস্টাল কোড *",
    "Country *": "দেশ *",
    "Payment Method": "পেমেন্ট পদ্ধতি",
    "Order Summary": "অর্ডারের সারাংশ",
    "Place Order": "অর্ডার করুন",
    "Cash on Delivery": "ক্যাশ অন ডেলিভারি",
    "Pay when you receive the order": "পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন",
    "Pay with bKash mobile banking": "বিকাশে পেমেন্ট করুন",
    "Pay with Nagad mobile banking": "নগদে পেমেন্ট করুন",
    "Pay with Visa/Mastercard": "ভিসা/মাস্টারকার্ডে পেমেন্ট করুন",
    "Already registered? Sign in": "আগে থেকেই অ্যাকাউন্ট আছে? লগ ইন করুন",
    "Apply Coupon": "কুপন প্রয়োগ করুন",
    "Remove coupon": "কুপন সরান",
    "Contact Us": "যোগাযোগ করুন",
    "Contact Information": "যোগাযোগের তথ্য",
    "Special Offers": "বিশেষ অফার",
    "New Products": "নতুন পণ্য",
    Blogs: "ব্লগ",
    "About Us": "আমাদের সম্পর্কে",
    FAQs: "প্রায়শই জিজ্ঞাসিত প্রশ্ন",
    "My Account": "আমার অ্যাকাউন্ট",
    "Login/Register": "লগ ইন/নিবন্ধন",
    "My Orders": "আমার অর্ডার",
    "Order Tracking": "অর্ডার ট্র্যাকিং",
    Services: "সেবাসমূহ",
    Newsletter: "নিউজলেটার",
    "Subscribe to get updates on new games, exclusive offers, and more!": "নতুন গেম, বিশেষ অফার এবং খবর পেতে সাবস্ক্রাইব করুন!",
    "Your email address": "আপনার ইমেইল ঠিকানা",
    "Subscribing...": "সাবস্ক্রাইব হচ্ছে...",
    Subscribed: "সাবস্ক্রাইব হয়েছে",
    Subscribe: "সাবস্ক্রাইব",
    Support: "সাপোর্ট",
    "Shipping Information": "শিপিং তথ্য",
    "Return Policy": "রিটার্ন নীতিমালা",
    "Privacy Policy": "গোপনীয়তা নীতিমালা",
    "Terms of Service": "সেবার শর্তাবলি",
    "Buying Guides": "কেনাকাটার গাইড",
    "Back to Cart": "কার্টে ফিরে যান",
    "Complete your order": "আপনার অর্ডার সম্পন্ন করুন",
    "State *": "বিভাগ *",
    "Billing Information": "বিলিং তথ্য",
    "Same as shipping address": "ডেলিভারির ঠিকানার মতোই",
    "Order Notes (Optional)": "অর্ডার নোট (ঐচ্ছিক)",
    "Coupon code": "কুপন কোড",
    "Coupon discount": "কুপন ছাড়",
    Shipping: "শিপিং",
    Total: "মোট",
    Free: "ফ্রি",
    "Tax (10%)": "কর (১০%)",
    "Processing...": "প্রসেস হচ্ছে...",
    "Only": "শুধু",
    "items available": "টি পণ্য আছে",
    "Max": "সর্বোচ্চ",
    "units available": "টি ইউনিট আছে",
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<StorefrontLanguage>("en");

  useEffect(() => {
    const initialLanguage = getStorefrontLanguageFromGoogleCookie(
      document.cookie,
    );
    setLanguageState(initialLanguage);
    window.localStorage.setItem("gamersbd_language", initialLanguage);
  }, []);

  const setLanguage = useCallback((nextLanguage: StorefrontLanguage) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem("gamersbd_language", nextLanguage);
  }, []);

  const t = useCallback(
    (text: string) => translations[language][text] || text,
    [language],
  );
  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
