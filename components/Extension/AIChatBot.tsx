"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useUserAuth } from "@/app/contexts/UserAuthContext";
import { recordTrackingEvent } from "@/services/trackingClient";
import {
  Bot,
  Check,
  Gift,
  Mic,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useCart } from "@/app/contexts/CartContext";
import { useOrder } from "@/app/contexts/OrderContext";
import { useWishlist } from "@/app/contexts/WishlistContext";
import { useLanguage } from "@/app/contexts/languageContext";
import {
  getAssistantAutocomplete,
  getAssistantResponse,
  isCouponRequest,
  type AssistantPreferredLanguage,
  type AssistantActionLink,
  type AssistantReply,
} from "@/lib/assistantEngine";
import type {
  AssistantCategory,
  AssistantProduct,
} from "@/data/assistantKnowledge";
import { getAssistantCatalog } from "@/services/assistantCatalog";
import {
  formatPromotionDiscount,
  getCouponOfTheDay,
  getStorePromotions,
  type StorePromotion,
} from "@/services/promotionService";
import {
  getRecentlyViewedProductIds,
  getTrackingConsent,
  isKidsTrackingContext,
} from "@/services/trackingClient";


const FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  links?: AssistantActionLink[];
  intent?: AssistantReply["intent"];
  productIds?: string[];
  comparison?: [string, string];
  unmatched?: boolean;
}

interface AIChatBotProps {
  position?: "bottom-right" | "bottom-left" | "fixed";
  welcomeMessage?: string;
  suggestions?: string[];
}

type AssistantTool = "setup" | "returns" | null;

interface AssistantCouponOffer {
  code: string;
  title: string;
  zone: string;
  discountLabel: string;
  href: string;
  firstOrderOnly: boolean;
}

interface SpeechResult {
  0?: { transcript?: string };
  length: number;
}

interface SpeechRecognitionEventLike extends Event {
  results: ArrayLike<SpeechResult>;
}

interface SpeechRecognitionErrorLike extends Event {
  error?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

const MAX_HISTORY_MESSAGES = 100;
const MISS_LOG_KEY = "gamersbd-assistant-unmatched-v1";
const FREE_SHIPPING_THRESHOLD_BDT = 10000;

const CHAT_HISTORY_KEY = "gamersbd-assistant-chat-v1";

const assistantCopy: Record<
  AssistantPreferredLanguage,
  {
    welcome: string;
    subtitle: string;
    clear: string;
    close: string;
    loading: string;
    lookupError: string;
    retry: string;
    placeholder: string;
    voice: string;
    voicePrivacy: string;
    todayDeals: string;
    dailyDealDrop: string;
    setup: string;
    returnHelper: string;
    shortcuts: string;
    filters: string;
    category: string;
    allCategories: string;
    budget: string;
    anyBudget: string;
    showResults: string;
    view: string;
    addToCart: string;
    adding: string;
    inStock: string;
    outOfStock: string;
    saved: string;
    compare: string;
    addBundle: string;
    setupNote: string;
    recent: string;
    cartUpsells: string;
    cartProgress: string;
    freeShipping: string;
    couponMatcher: string;
    findCoupons: string;
    couponNoCart: string;
    couponNoMatch: string;
    couponBest: string;
    returnStepOne: string;
    returnStepTwo: string;
    returnStepThree: string;
    chooseRequest: string;
    returnRequest: string;
    warrantyRequest: string;
    damagedRequest: string;
    otherRequest: string;
    returnGuidance: string;
    warrantyGuidance: string;
    supportAfterMiss: string;
    typing: string;
    micUnsupported: string;
    cartAdded: string;
    partialBundle: string;
    wishlistDeal: string;
    noRecent: string;
  }
> = {
  en: {
    welcome: "Hello! Ask about verified products, deals, orders, or store policies.",
    subtitle: "Local help for products, orders & store policies",
    clear: "Clear conversation",
    close: "Close AI Assistant",
    loading: "Loading current product prices and stock…",
    lookupError: "Live product lookup is unavailable. Local navigation and policy answers still work.",
    retry: "Retry",
    placeholder: "Ask me anything...",
    voice: "Start voice input",
    voicePrivacy: "Voice is handled by your browser's speech recognition; review its privacy settings.",
    todayDeals: "Today's Best Deals",
    dailyDealDrop: "Daily Deal Drop",
    setup: "Setup Builder",
    returnHelper: "Return & Warranty Helper",
    shortcuts: "Quick links",
    filters: "Filter products",
    category: "Category",
    allCategories: "All categories",
    budget: "Budget",
    anyBudget: "Any budget",
    showResults: "Show matches",
    view: "View",
    addToCart: "Add to cart",
    adding: "Adding…",
    inStock: "In stock",
    outOfStock: "Out of stock",
    saved: "saved",
    compare: "Compare",
    addBundle: "Add suggested setup to cart",
    setupNote: "Catalog suggestions are not a compatibility guarantee.",
    recent: "Recently viewed",
    cartUpsells: "You may also like",
    cartProgress: "Cart progress",
    freeShipping: "Checkout currently shows free shipping above BDT 10,000.",
    couponMatcher: "Coupon matcher",
    findCoupons: "Check available store codes",
    couponNoCart: "Add a product to your cart to check coupon eligibility.",
    couponNoMatch: "Neither displayed promo code is valid for this cart right now.",
    couponBest: "Best server-validated code",
    returnStepOne: "Step 1 of 3 · Choose the request",
    returnStepTwo: "Step 2 of 3 · Choose what happened",
    returnStepThree: "Step 3 of 3 · Next steps",
    chooseRequest: "What do you need help with?",
    returnRequest: "Return / refund",
    warrantyRequest: "Warranty",
    damagedRequest: "Damaged or incorrect item",
    otherRequest: "Other return question",
    returnGuidance: "Eligible physical items may be returned within 7 calendar days. Report damage or an incorrect item within 24 hours. The store reviews every request; exclusions and refund timing are listed in the return policy.",
    warrantyGuidance: "Warranty coverage depends on the product. Check its product page and share the item and order details with support.",
    supportAfterMiss: "I couldn't match two of your questions to verified information. Support can help with a specific request.",
    typing: "Assistant is typing",
    micUnsupported: "Speech recognition is not supported by this browser.",
    cartAdded: "added to cart. Continue to checkout to review and place your order.",
    partialBundle: "Some setup items were added, but another item could not be added. Review your cart.",
    wishlistDeal: "A wishlisted product is currently discounted",
    noRecent: "Recently viewed items are shown only when browser tracking consent is enabled.",
  },
  bn: {
    welcome: "হ্যালো! যাচাইকৃত পণ্য, অফার, অর্ডার বা স্টোর নীতি সম্পর্কে জিজ্ঞাসা করুন।",
    subtitle: "পণ্য, অর্ডার ও স্টোর নীতিতে স্থানীয় সহায়তা",
    clear: "কথোপকথন মুছুন",
    close: "AI Assistant বন্ধ করুন",
    loading: "বর্তমান পণ্যের দাম ও স্টক লোড হচ্ছে…",
    lookupError: "লাইভ পণ্য খোঁজা যাচ্ছে না। নেভিগেশন ও নীতিমালার উত্তর কাজ করবে।",
    retry: "আবার চেষ্টা",
    placeholder: "আপনার প্রশ্ন লিখুন...",
    voice: "কণ্ঠে প্রশ্ন বলুন",
    voicePrivacy: "কণ্ঠ শনাক্তকরণ আপনার ব্রাউজার পরিচালনা করে; এর গোপনীয়তা সেটিংস দেখুন।",
    todayDeals: "আজকের সেরা অফার",
    dailyDealDrop: "আজকের ডিল ড্রপ",
    setup: "সেটআপ বিল্ডার",
    returnHelper: "রিটার্ন ও ওয়ারেন্টি সহায়তা",
    shortcuts: "দ্রুত লিংক",
    filters: "পণ্য ফিল্টার",
    category: "ক্যাটাগরি",
    allCategories: "সব ক্যাটাগরি",
    budget: "বাজেট",
    anyBudget: "যেকোনো বাজেট",
    showResults: "মিল দেখুন",
    view: "দেখুন",
    addToCart: "কার্টে যোগ করুন",
    adding: "যোগ হচ্ছে…",
    inStock: "স্টকে আছে",
    outOfStock: "স্টকে নেই",
    saved: "সাশ্রয়",
    compare: "তুলনা",
    addBundle: "প্রস্তাবিত সেটআপ কার্টে যোগ করুন",
    setupNote: "ক্যাটালগের পরামর্শ পণ্যের সামঞ্জস্যের নিশ্চয়তা নয়।",
    recent: "সম্প্রতি দেখা",
    cartUpsells: "আপনার পছন্দ হতে পারে",
    cartProgress: "কার্টের অগ্রগতি",
    freeShipping: "চেকআউটে বর্তমানে ৳১০,০০০-এর বেশি অর্ডারে ফ্রি শিপিং দেখায়।",
    couponMatcher: "কুপন মিলিয়ে দেখুন",
    findCoupons: "স্টোরের কোড যাচাই",
    couponNoCart: "কুপন যোগ্যতা দেখতে কার্টে পণ্য যোগ করুন।",
    couponNoMatch: "এখন এই কার্টে প্রদর্শিত কোনো প্রোমো কোড বৈধ নয়।",
    couponBest: "সার্ভারে যাচাইকৃত সেরা কোড",
    returnStepOne: "ধাপ ১ / ৩ · অনুরোধ বেছে নিন",
    returnStepTwo: "ধাপ ২ / ৩ · কী হয়েছে বেছে নিন",
    returnStepThree: "ধাপ ৩ / ৩ · পরবর্তী পদক্ষেপ",
    chooseRequest: "কী বিষয়ে সহায়তা চান?",
    returnRequest: "রিটার্ন / রিফান্ড",
    warrantyRequest: "ওয়ারেন্টি",
    damagedRequest: "পণ্য ক্ষতিগ্রস্ত বা ভুল",
    otherRequest: "অন্য রিটার্ন প্রশ্ন",
    returnGuidance: "যোগ্য ভৌত পণ্য ৭ ক্যালেন্ডার দিনের মধ্যে ফেরত দেওয়া যায়। ক্ষতিগ্রস্ত বা ভুল পণ্য ২৪ ঘণ্টার মধ্যে জানান। স্টোর প্রতিটি অনুরোধ যাচাই করে; ব্যতিক্রম ও রিফান্ডের সময় রিটার্ন নীতিতে আছে।",
    warrantyGuidance: "ওয়ারেন্টি পণ্যভেদে আলাদা। পণ্যের পেজ দেখুন এবং পণ্য ও অর্ডারের তথ্যসহ সাপোর্টে যোগাযোগ করুন।",
    supportAfterMiss: "আপনার দুটি প্রশ্নের নির্ভরযোগ্য তথ্য খুঁজে পাইনি। নির্দিষ্ট সহায়তার জন্য সাপোর্টে যোগাযোগ করুন।",
    typing: "সহকারী লিখছে",
    micUnsupported: "এই ব্রাউজারে কণ্ঠ শনাক্তকরণ সমর্থিত নয়।",
    cartAdded: "কার্টে যোগ হয়েছে। অর্ডার পর্যালোচনা ও সম্পন্ন করতে চেকআউটে যান।",
    partialBundle: "কিছু পণ্য কার্টে যোগ হয়েছে, তবে একটি পণ্য যোগ করা যায়নি। কার্ট পর্যালোচনা করুন।",
    wishlistDeal: "আপনার ইচ্ছেতালিকার একটি পণ্যে বর্তমানে ছাড় আছে",
    noRecent: "ব্রাউজার ট্র্যাকিং সম্মতি দিলে সম্প্রতি দেখা পণ্য দেখানো হবে।",
  },
};

function isActionLink(value: unknown): value is AssistantActionLink {
  if (typeof value !== "object" || value === null) return false;
  const link = value as Record<string, unknown>;
  return (
    typeof link.label === "string" &&
    typeof link.to === "string" &&
    /^\/(?![\\/])[^\\]*$/.test(link.to) &&
    (link.action === undefined ||
      (typeof link.action === "object" &&
        link.action !== null &&
        ((link.action as Record<string, unknown>).type === "add-to-cart" &&
          typeof (link.action as Record<string, unknown>).productId === "string" ||
          (link.action as Record<string, unknown>).type === "add-bundle" &&
          Array.isArray((link.action as Record<string, unknown>).productIds) &&
          ((link.action as Record<string, unknown>).productIds as unknown[]).every(
            (id) => typeof id === "string",
          )))) &&
    (link.variant === undefined ||
      link.variant === "primary" ||
      link.variant === "secondary")
  );
}

function readStoredMessages(value: string): Message[] | undefined {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) return undefined;

  const messages = parsed.filter((item): item is Message => {
    if (typeof item !== "object" || item === null) return false;
    const message = item as Record<string, unknown>;
    return (
      typeof message.id === "string" &&
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" &&
      typeof message.timestamp === "string" &&
      Number.isFinite(Date.parse(message.timestamp))
    );
  });
  return messages.map((message) => ({
    id: message.id,
    role: message.role,
    content: message.content,
    timestamp: message.timestamp,
    links: Array.isArray(message.links)
      ? message.links.filter(isActionLink)
      : undefined,
    intent:
      message.intent === "product" ||
        message.intent === "offer" ||
        message.intent === "navigation" ||
        message.intent === "faq" ||
        message.intent === "greeting" ||
        message.intent === "fallback"
        ? message.intent
        : undefined,
    productIds: Array.isArray(message.productIds)
      ? [...new Set(message.productIds.filter((id): id is string => typeof id === "string"))]
      : undefined,
    comparison:
      Array.isArray(message.comparison) &&
        message.comparison.length === 2 &&
        message.comparison.every((id) => typeof id === "string")
        ? [message.comparison[0], message.comparison[1]]
        : undefined,
    unmatched: message.unmatched === true,
  }));
}

function logUnmatchedQuery(query: string): void {
  try {
    const current = JSON.parse(localStorage.getItem(MISS_LOG_KEY) || "[]");
    const previous = Array.isArray(current)
      ? current.filter(
        (entry): entry is { query: string; at: string } =>
          Boolean(entry) &&
          typeof entry === "object" &&
          typeof entry.query === "string" &&
          typeof entry.at === "string",
      )
      : [];
    localStorage.setItem(
      MISS_LOG_KEY,
      JSON.stringify([
        ...previous.slice(-49),
        { query: query.slice(0, 500), at: new Date().toISOString() },
      ]),
    );
  } catch (error) {
    console.warn("Could not store unmatched assistant query:", error);
  }
}

function createMessageId(): string {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
}

function formatBdt(price: number): string {
  return `BDT ${price.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function AssistantProductCard({
  product,
  language,
  adding,
  onAdd,
  onNavigate,
}: {
  product: AssistantProduct;
  language: AssistantPreferredLanguage;
  adding: boolean;
  onAdd: (link: AssistantActionLink) => void;
  onNavigate: () => void;
}) {
  const copy = assistantCopy[language];
  const saved =
    product.discountedPrice === undefined
      ? 0
      : Math.max(0, product.price - product.discountedPrice);
  const stockLabel =
    product.stockStatus === "Pre-order"
      ? language === "bn"
        ? "প্রি-অর্ডার"
        : "Pre-order"
      : product.stockStatus === "Coming soon"
        ? language === "bn"
          ? "শীঘ্রই আসছে"
          : "Coming soon"
        : product.inStock
          ? copy.inStock
          : copy.outOfStock;
  const addLink: AssistantActionLink = {
    label: `${copy.addToCart}: ${product.name}`,
    to: product.url,
    variant: "primary",
    action: { type: "add-to-cart", productId: product.id },
  };

  const [imgSrc, setImgSrc] = useState(product.images?.[0] || FALLBACK_IMAGE);

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex gap-2.5">
        <Link
          href={product.url}
          onClick={onNavigate}
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-slate-800"
          aria-label={`${copy.view} ${product.name}`}
        >
          {product.images?.[0] ? (
            <Image
              src={imgSrc}
              alt={product.name || "Product image"}
              width={64}
              height={64}
              unoptimized
              className="h-full w-full object-cover"
              onError={() => {
                if (imgSrc !== FALLBACK_IMAGE) {
                  setImgSrc(FALLBACK_IMAGE);
                }
              }}
            />
          ) : (
            <Package size={22} className="text-slate-500" aria-hidden="true" />
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={product.url}
            onClick={onNavigate}
            className="line-clamp-2 text-xs font-semibold hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:hover:text-orange-300"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-[11px] font-bold text-slate-900 dark:text-slate-100">
            {formatBdt(product.discountedPrice ?? product.price)}
          </p>
          <p
            className={`mt-0.5 text-[10px] ${product.inStock
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-rose-700 dark:text-rose-300"
              }`}
          >
            {stockLabel}
          </p>
          {saved > 0 && (
            <p className="text-[10px] text-orange-700 dark:text-orange-300">
              {formatBdt(saved)} {copy.saved}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex gap-1.5">
        <Link
          href={product.url}
          onClick={onNavigate}
          className="flex-1 rounded-lg border border-slate-300 px-2 py-1 text-center text-[10px] font-semibold hover:border-orange-500 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-slate-600 dark:hover:text-orange-300"
        >
          {copy.view}
        </Link>
        <button
          type="button"
          disabled={!product.inStock || adding}
          onClick={() => onAdd(addLink)}
          className="flex-1 rounded-lg bg-orange-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {adding ? copy.adding : copy.addToCart}
        </button>
      </div>
    </article>
  );
}

function AssistantComparisonTable({
  first,
  second,
  language,
}: {
  first: AssistantProduct;
  second: AssistantProduct;
  language: AssistantPreferredLanguage;
}) {
  const rows = [
    [
      language === "bn" ? "ক্যাটাগরি" : "Category",
      first.category,
      second.category,
    ],
    [
      language === "bn" ? "দাম" : "Price",
      formatBdt(first.discountedPrice ?? first.price),
      formatBdt(second.discountedPrice ?? second.price),
    ],
    [
      language === "bn" ? "সাশ্রয়" : "Savings",
      first.discountedPrice
        ? formatBdt(first.price - first.discountedPrice)
        : "—",
      second.discountedPrice
        ? formatBdt(second.price - second.discountedPrice)
        : "—",
    ],
    [
      language === "bn" ? "স্টক" : "Stock",
      first.inStock ? assistantCopy[language].inStock : assistantCopy[language].outOfStock,
      second.inStock ? assistantCopy[language].inStock : assistantCopy[language].outOfStock,
    ],
    [
      language === "bn" ? "বিবরণ" : "Details",
      first.description || "—",
      second.description || "—",
    ],
  ];

  return (
    <div className="mt-2 overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-600">
      <table className="w-full min-w-[420px] text-left text-[10px]">
        <thead className="bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-white">
          <tr>
            <th scope="col" className="p-2">{assistantCopy[language].compare}</th>
            <th scope="col" className="p-2">{first.name}</th>
            <th scope="col" className="p-2">{second.name}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
          {rows.map(([label, firstValue, secondValue]) => (
            <tr key={label}>
              <th scope="row" className="p-2 font-semibold">{label}</th>
              <td className="p-2">{firstValue}</td>
              <td className="p-2">{secondValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AIChatBot({
  position = "bottom-right",
  welcomeMessage = "Hello! I'm your AI assistant. How can I help you today?",
  suggestions = [
    "What are the best gaming mice?",
    "Show me mechanical keyboards",
    "Any ongoing discounts?",
    "Compare gaming monitors",
    "What's your return policy?",
    "Recommend a budget gaming headset",
  ],
}: AIChatBotProps) {
  const { user } = useUserAuth();
  const { addToCart, items: cartItems, subtotal } = useCart();
  const { validateCoupon } = useOrder();
  const { wishlist } = useWishlist();
  const { language } = useLanguage();
  const pathname = usePathname();
  const copy = assistantCopy[language];
  const [isOpen, setIsOpen] = useState(false);
  const personalizedWelcome =
    language === "bn"
      ? user?.name
        ? `হাই ${user.name}!`
        : "হাই অতিথি!"
      : user?.name
        ? `Hi ${user.name}!`
        : "Hi Guest!";
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: personalizedWelcome,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [historyReady, setHistoryReady] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [catalog, setCatalog] = useState<readonly AssistantProduct[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [addingActionKey, setAddingActionKey] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<AssistantTool>(null);
  const [returnStep, setReturnStep] = useState(1);
  const [returnType, setReturnType] = useState<"return" | "warranty">("return");
  const [returnReason, setReturnReason] = useState<"damaged" | "other">("other");
  const [setupStep, setSetupStep] = useState(1);
  const [setupCategory, setSetupCategory] = useState<AssistantCategory>("gaming");
  const [setupBudget, setSetupBudget] = useState("any");
  const [filterCategory, setFilterCategory] = useState<AssistantCategory | "">("");
  const [filterBudget, setFilterBudget] = useState("any");
  const [couponMatches, setCouponMatches] = useState<
    Array<{ code: string; discount: number; total: number }>
  >([]);
  const [couponMessage, setCouponMessage] = useState("");
  const [isMatchingCoupons, setIsMatchingCoupons] = useState(false);
  const [couponOffers, setCouponOffers] = useState<AssistantCouponOffer[]>([]);
  const [couponOffersVisible, setCouponOffersVisible] = useState(false);
  const [couponOffersLoaded, setCouponOffersLoaded] = useState(false);
  const [couponOffersLoading, setCouponOffersLoading] = useState(false);
  const [couponOffersError, setCouponOffersError] = useState("");
  const [copiedCouponCode, setCopiedCouponCode] = useState("");
  const [recentViewedIds, setRecentViewedIds] = useState<string[]>([]);
  const [trackingConsent, setTrackingConsent] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const catalogRequestStartedRef = useRef(false);
  const mountedRef = useRef(true);
  const typingTimerRef = useRef<number | undefined>(undefined);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const couponRequestRef = useRef<Promise<AssistantCouponOffer[]> | null>(null);

  const setupProducts = useMemo(() => {
    const maxBudget = setupBudget === "any" ? undefined : Number(setupBudget);
    const candidates = catalog
      .filter(
        (product) =>
          product.category === setupCategory &&
          product.inStock &&
          (maxBudget === undefined ||
            (product.discountedPrice ?? product.price) <= maxBudget),
      )
      .sort(
        (first, second) =>
          (first.discountedPrice ?? first.price) -
          (second.discountedPrice ?? second.price) ||
          first.name.localeCompare(second.name),
      )
      .slice(0, 3);
    if (maxBudget === undefined) return candidates;
    const bundle: AssistantProduct[] = [];
    let total = 0;
    for (const product of candidates) {
      const price = product.discountedPrice ?? product.price;
      if (total + price <= maxBudget) {
        bundle.push(product);
        total += price;
      }
    }
    return bundle;
  }, [catalog, setupBudget, setupCategory]);

  const cartProductIds = useMemo(
    () => new Set(cartItems.map((item) => item.productId)),
    [cartItems],
  );
  const upsellProducts = useMemo(() => {
    const cartCategory = catalog.find((product) =>
      cartProductIds.has(product.id),
    )?.category;
    return catalog
      .filter(
        (product) =>
          product.inStock &&
          !cartProductIds.has(product.id) &&
          (!cartCategory ||
            product.category === cartCategory ||
            product.discountPercent > 0),
      )
      .sort(
        (first, second) =>
          second.discountPercent - first.discountPercent ||
          (first.discountedPrice ?? first.price) -
          (second.discountedPrice ?? second.price),
      )
      .slice(0, 3);
  }, [catalog, cartProductIds]);
  const wishlistDealCount = useMemo(() => {
    const wishlistIds = new Set(
      wishlist?.items.map((item) => item.product._id) || [],
    );
    return catalog.filter(
      (product) =>
        wishlistIds.has(product.id) &&
        product.discountPercent > 0 &&
        product.inStock,
    ).length;
  }, [catalog, wishlist]);
  const autocompleteProducts = useMemo(
    () =>
      input.trim().length >= 2
        ? getAssistantAutocomplete(
          input,
          catalog,
          filterCategory || undefined,
        )
        : [],
    [catalog, filterCategory, input],
  );

  const setupBundleLink: AssistantActionLink | undefined =
    setupProducts.length > 0
      ? {
        label: copy.addBundle,
        to: "/cart",
        variant: "primary",
        action: {
          type: "add-bundle",
          productIds: setupProducts.map((product) => product.id),
        },
      }
      : undefined;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (typingTimerRef.current !== undefined) {
        window.clearTimeout(typingTimerRef.current);
      }
      speechRecognitionRef.current?.stop();
    };
  }, []);

  const loadCatalog = useCallback(() => {
    if (catalogRequestStartedRef.current) return;
    catalogRequestStartedRef.current = true;
    setCatalogStatus("loading");

    void getAssistantCatalog()
      .then((products) => {
        if (!mountedRef.current) return;
        setCatalog(products);
        setCatalogStatus("ready");
      })
      .catch((error: unknown) => {
        console.error("Could not load assistant product catalog:", error);
        if (mountedRef.current) setCatalogStatus("error");
      });
  }, []);

  useEffect(() => {
    if (isOpen) loadCatalog();
  }, [isOpen, loadCatalog]);

  useEffect(() => {
    try {
      let savedMessages = localStorage.getItem(CHAT_HISTORY_KEY);
      if (!savedMessages) {
        savedMessages = sessionStorage.getItem(CHAT_HISTORY_KEY);
        if (savedMessages) {
          localStorage.setItem(CHAT_HISTORY_KEY, savedMessages);
        }
      }
      if (savedMessages) {
        const restored = readStoredMessages(savedMessages);
        if (restored && restored.length > 0) setMessages(restored.slice(-MAX_HISTORY_MESSAGES));
      }
    } catch (error) {
      console.warn("Could not restore assistant chat history:", error);
    } finally {
      setHistoryReady(true);
    }
  }, []);

  useEffect(() => {
    if (!historyReady) return;
    try {
      localStorage.setItem(
        CHAT_HISTORY_KEY,
        JSON.stringify(messages.slice(-MAX_HISTORY_MESSAGES)),
      );
    } catch (error) {
      console.warn("Could not save assistant chat history:", error);
    }
  }, [historyReady, messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (
      !historyReady ||
      messages.length !== 1 ||
      messages[0]?.id !== "welcome"
    ) {
      return;
    }
    const content = personalizedWelcome;
    if (messages[0].content === content) return;
    setMessages([
      {
        ...messages[0],
        content,
      },
    ]);
  }, [historyReady, language, messages, personalizedWelcome]);

  useEffect(() => {
    if (!isOpen || isKidsTrackingContext(pathname)) {
      setRecentViewedIds([]);
      setTrackingConsent(false);
      return;
    }
    try {
      const consent = getTrackingConsent() === "accepted";
      setTrackingConsent(consent);
      setRecentViewedIds(consent ? getRecentlyViewedProductIds().slice(0, 4) : []);
    } catch (error) {
      console.warn("Could not read recently viewed products:", error);
      setRecentViewedIds([]);
      setTrackingConsent(false);
    }
  }, [catalogStatus, isOpen, pathname]);

  useEffect(() => {
    const closeAfterNavigation = () => setIsOpen(false);
    window.addEventListener("gamersbd:assistant-navigate", closeAfterNavigation);
    return () =>
      window.removeEventListener(
        "gamersbd:assistant-navigate",
        closeAfterNavigation,
      );
  }, []);

  const handleSend = (submittedText = input) => {
    const query = submittedText.trim();
    if (!query || isTyping) return;

    const userMessage: Message = {
      id: createMessageId(),
      role: "user",
      content: query,
      timestamp: new Date().toISOString(),
    };
    const normalizedQuery = query.toLowerCase();
    if (isCouponRequest(query)) {
      setCouponOffersVisible(true);
      setMessages((current) => [...current, userMessage]);
      setInput("");
      setIsTyping(true);
      void recordTrackingEvent({
        eventType: "ai_chat",
        pathname,
        metadata: { prompt: query, language, intent: "offer", unmatched: false },
      });
      void loadAvailableCoupons()
        .then((offers) => {
          if (!mountedRef.current) return;
          setMessages((current) => [
            ...current,
            {
              id: createMessageId(),
              role: "assistant",
              content:
                offers.length > 0
                  ? language === "bn"
                    ? `${offers.length}টি সক্রিয় কুপন ও ভাউচার পেয়েছি। কোড ও অফার লিংক নিচে দেখুন।`
                    : `I found ${offers.length} active coupons and vouchers. Their codes and offer links are shown below.`
                  : language === "bn"
                    ? "এই মুহূর্তে কোনো সক্রিয় কুপন বা ভাউচার নেই।"
                    : "There are no active coupons or vouchers right now.",
              timestamp: new Date().toISOString(),
              links:
                offers.length > 0
                  ? [
                      {
                        label: language === "bn" ? "সব অফার দেখুন" : "Browse offers",
                        to: "/promotions",
                        variant: "primary",
                      },
                    ]
                  : undefined,
              intent: "offer",
              unmatched: false,
            },
          ]);
        })
        .catch(() => {
          if (!mountedRef.current) return;
          setMessages((current) => [
            ...current,
            {
              id: createMessageId(),
              role: "assistant",
              content:
                language === "bn"
                  ? "কুপন ও ভাউচার এখন লোড করা যায়নি। আবার চেষ্টা করুন।"
                  : "Coupons and vouchers could not be loaded. Please try again.",
              timestamp: new Date().toISOString(),
              intent: "offer",
              unmatched: false,
            },
          ]);
        })
        .finally(() => {
          if (mountedRef.current) setIsTyping(false);
        });
      return;
    }
    const asksForHuman =
      normalizedQuery.includes("human") ||
      normalizedQuery.includes("person") ||
      normalizedQuery.includes("agent") ||
      normalizedQuery.includes("employee") ||
      normalizedQuery.includes("support");
    if (asksForHuman) {
      setMessages((current) => [
        ...current,
        userMessage,
        {
          id: createMessageId(),
          role: "assistant",
          content:
            language === "bn"
              ? "আপনি কি একজন মানুষের সাথে কথা বলতে চান? হ্যাঁ হলে কন্টাক্ট সাপোর্টে যান।"
              : "Would you like to talk to a human? If yes, continue to contact support.",
          links: [
            {
              label: language === "bn" ? "হ্যাঁ" : "Yes",
              to: "/contact",
              variant: "primary",
            },
            {
              label: language === "bn" ? "না" : "No",
              to: "/",
              variant: "secondary",
            },
          ],
          timestamp: new Date().toISOString(),
        },
      ]);
      setInput("");
      return;
    }
    const previousAssistantMessage = [...messages]
      .reverse()
      .find((message) => message.role === "assistant");
    const reply = getAssistantResponse(
      query,
      catalog,
      previousAssistantMessage?.links,
      language,
    );
    const missesBefore = messages.filter(
      (message) => message.role === "assistant" && message.unmatched,
    ).length;
    const links =
      reply.unmatched && missesBefore >= 1
        ? [
          ...(reply.links || []),
          {
            label: language === "bn" ? "সাপোর্টে যোগাযোগ" : "Contact support",
            to: "/contact",
            variant: "primary" as const,
          },
        ]
        : reply.links;
    const assistantMessage: Message = {
      id: createMessageId(),
      role: "assistant",
      content: reply.text,
      links,
      intent: reply.intent,
      productIds: reply.products?.map((product) => product.id),
      comparison: reply.comparison,
      unmatched: reply.unmatched,
      timestamp: new Date().toISOString(),
    };
    void recordTrackingEvent({
      eventType: "ai_chat",
      pathname,
      metadata: {
        prompt: query,
        language,
        intent: reply.intent,
        unmatched: Boolean(reply.unmatched),
      },
    });

    if (reply.unmatched) logUnmatchedQuery(query);
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setMessages((current) => [...current, assistantMessage]);
      setIsTyping(false);
      typingTimerRef.current = undefined;
    }, 180);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSend();
  };

  const handleAction = async (link: AssistantActionLink) => {
    const action = link.action;
    if (!action || addingActionKey) return;
    const productIds =
      action.type === "add-to-cart"
        ? [action.productId]
        : action.productIds;
    const products = productIds.map((id) =>
      catalog.find((product) => product.id === id),
    );
    if (products.some((product) => !product || !product.inStock)) {
      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "assistant",
          content:
            language === "bn"
              ? "এই পণ্যটি এখন যোগ করা যাচ্ছে না। বর্তমান স্টক দেখুন।"
              : "A selected product is no longer available to add. Please check current stock.",
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    const validProducts = products.filter(
      (product): product is AssistantProduct => product !== undefined,
    );
    const actionKey = action.type === "add-to-cart"
      ? action.productId
      : action.productIds.join(",");
    setAddingActionKey(actionKey);
    try {
      let addedCount = 0;
      for (const product of validProducts) {
        const added = await addToCart(
          {
            _id: product.id,
            id: product.id,
            name: product.name,
            price: product.price,
            discountPrice: product.discountedPrice,
            inStock: product.inStock,
            stock: product.stock,
            images: product.images,
            platform: product.platform,
            slug: product.slug,
          },
          1,
        );
        if (!added) break;
        addedCount += 1;
      }

      if (addedCount === 0) {
        setMessages((current) => [
          ...current,
          {
            id: createMessageId(),
            role: "assistant",
            content:
              language === "bn"
                ? "পণ্য কার্টে যোগ করা যায়নি। আবার চেষ্টা করুন বা কার্ট পর্যালোচনা করুন।"
                : "The selected product could not be added. Please try again or review your cart.",
            timestamp: new Date().toISOString(),
            links: [{ label: "Review cart", to: "/cart" }],
          },
        ]);
        return;
      }

      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "assistant",
          content:
            addedCount < validProducts.length
              ? copy.partialBundle
              : `${validProducts.length === 1 ? validProducts[0].name : `${validProducts.length} products`} ${copy.cartAdded}`,
          timestamp: new Date().toISOString(),
          links: [
            { label: language === "bn" ? "কার্ট দেখুন" : "Review cart", to: "/cart", variant: "secondary" },
            { label: language === "bn" ? "চেকআউটে যান" : "Continue to checkout", to: "/checkout", variant: "primary" },
          ],
        },
      ]);
    } finally {
      setAddingActionKey(null);
    }
  };

  const clearConversation = () => {
    const message: Message = {
      id: "welcome",
      role: "assistant",
      content: language === "bn" ? copy.welcome : welcomeMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages([message]);
    setInput("");
    setIsTyping(false);
    try {
      localStorage.removeItem(CHAT_HISTORY_KEY);
    } catch (error) {
      console.warn("Could not clear assistant chat history:", error);
    }
  };

  const startVoiceInput = () => {
    if (isListening) {
      speechRecognitionRef.current?.stop();
      return;
    }
    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechError(copy.micUnsupported);
      return;
    }
    setSpeechError("");
    const recognition = new Recognition();
    recognition.lang = language === "bn" ? "bn-BD" : "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) setInput(transcript);
    };
    recognition.onerror = (event) => {
      setSpeechError(
        event.error
          ? `${language === "bn" ? "কণ্ঠ শনাক্তকরণ ব্যর্থ:" : "Speech input failed:"} ${event.error}`
          : copy.micUnsupported,
      );
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    speechRecognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error("Could not start browser speech recognition:", error);
      setSpeechError(copy.micUnsupported);
    }
  };

  const loadAvailableCoupons = async (): Promise<AssistantCouponOffer[]> => {
    if (couponOffersLoaded) return couponOffers;
    if (couponRequestRef.current) return couponRequestRef.current;

    setCouponOffersLoading(true);
    setCouponOffersError("");
    const request = (async () => {
      const promotionsRequest = getStorePromotions();
      const dailyCoupon = await getCouponOfTheDay().catch((error: unknown) => {
        console.warn("Could not load coupon of the day in assistant:", error);
        return null;
      });
      const dailyCouponOffer =
        dailyCoupon?.isActive && dailyCoupon.code.trim()
          ? {
              code: dailyCoupon.code.trim(),
              title: dailyCoupon.title || "Coupon of the day",
              zone: dailyCoupon.audienceZone || dailyCoupon.zone,
              discountLabel:
                dailyCoupon.type === "percentage"
                  ? `${dailyCoupon.value}% OFF`
                  : `৳${dailyCoupon.value} OFF`,
              href: "/shop?offers=1",
              firstOrderOnly: Boolean(dailyCoupon.firstOrderOnly),
            } satisfies AssistantCouponOffer
          : null;
      if (dailyCouponOffer) setCouponOffers([dailyCouponOffer]);

      const promotions = await promotionsRequest;
      const offers: AssistantCouponOffer[] = promotions
        .filter(
          (promotion): promotion is StorePromotion & { couponCode: string } =>
            promotion.isActive && Boolean(promotion.couponCode?.trim()),
        )
        .map((promotion) => ({
          code: promotion.couponCode.trim(),
          title: promotion.title,
          zone: promotion.zone,
          discountLabel: formatPromotionDiscount(promotion),
          href: `/promotions/${encodeURIComponent(promotion.slug)}`,
          firstOrderOnly: false,
        }));

      if (dailyCouponOffer) {
        const matchingPromotion = promotions.find(
          (promotion) =>
            promotion.couponCode?.toLowerCase() === dailyCouponOffer.code.toLowerCase(),
        );
        const couponOffer: AssistantCouponOffer = {
          ...dailyCouponOffer,
          href: matchingPromotion
            ? `/promotions/${encodeURIComponent(matchingPromotion.slug)}`
            : dailyCouponOffer.href,
        };
        offers.unshift(couponOffer);
      }

      const uniqueOffers: AssistantCouponOffer[] = [];
      const seenCodes = new Set<string>();
      for (const offer of offers) {
        const normalizedCode = offer.code.toUpperCase();
        if (seenCodes.has(normalizedCode)) continue;
        seenCodes.add(normalizedCode);
        uniqueOffers.push(offer);
      }
      setCouponOffers(uniqueOffers);
      setCouponOffersLoaded(true);
      return uniqueOffers;
    })();
    couponRequestRef.current = request;
    try {
      return await request;
    } catch (error) {
      console.error("Could not load assistant coupons:", error);
      const message =
        language === "bn"
          ? "কুপন ও ভাউচার এখন লোড করা যায়নি। আবার চেষ্টা করুন।"
          : "Coupons and vouchers could not be loaded. Please try again.";
      setCouponOffersError(message);
      throw error;
    } finally {
      couponRequestRef.current = null;
      setCouponOffersLoading(false);
    }
  };

  const handleCouponMatch = async () => {
    if (cartItems.length === 0) {
      setCouponMessage(copy.couponNoCart);
      return;
    }
    setIsMatchingCoupons(true);
    setCouponMessage("");
    setCouponMatches([]);
    try {
      const orderItems = cartItems.map((item) => ({
        product: item.productId,
        quantity: item.quantity,
      }));
      const quotes: Array<{ code: string; discount: number; total: number }> = [];
      const candidates = await loadAvailableCoupons();
      for (const { code } of candidates) {
        const quote = await validateCoupon(code, orderItems);
        if (quote) {
          quotes.push({
            code: quote.code,
            discount: quote.discount,
            total: quote.total,
          });
        }
      }
      quotes.sort((first, second) => second.discount - first.discount || first.total - second.total);
      setCouponMatches(quotes);
      if (quotes.length === 0) setCouponMessage(copy.couponNoMatch);
    } catch (error) {
      console.error("Could not check assistant coupon candidates:", error);
      setCouponMessage(
        language === "bn"
          ? "এখন কুপন যাচাই করা যায়নি। চেকআউটে আবার চেষ্টা করুন।"
          : "Coupon validation is unavailable. Please try again at checkout.",
      );
    } finally {
      setIsMatchingCoupons(false);
    }
  };

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCouponCode(code);
      window.setTimeout(() => setCopiedCouponCode(""), 1800);
    } catch (error) {
      console.error("Could not copy coupon code:", error);
      setCouponOffersError(
        language === "bn"
          ? "কুপন কোড কপি করা যায়নি। কোডটি নিজে কপি করুন।"
          : "Could not copy the code. Please copy it manually.",
      );
    }
  };

  const showFilterResults = () => {
    const query = filterBudget === "any"
      ? filterCategory
        ? `${filterCategory} products`
        : "browse products"
      : `${filterCategory ? `${filterCategory} ` : ""}products under BDT ${filterBudget}`;
    handleSend(query);
  };

  const openSetupWizard = () => {
    setActiveTool("setup");
    setSetupStep(1);
  };

  const openReturnHelper = () => {
    setActiveTool("returns");
    setReturnStep(1);
  };

  const currentCategory = pathname.match(/^\/(gaming|sports|fitness|kids-zone)(?:\/|$)/)?.[1];
  const recentProducts = recentViewedIds
    .map((id) => catalog.find((product) => product.id === id))
    .filter((product): product is AssistantProduct => Boolean(product));

  const getPositionClasses = () => {
    switch (position) {
      case "bottom-left":
        return "bottom-4 left-4";
      case "fixed":
        return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
      default:
        return "bottom-4 right-4";
    }
  };

  const routeShortcuts = [
    { label: language === "bn" ? "অফার" : "Offers", href: "/shop?offers=1" },
    { label: language === "bn" ? "কার্ট" : "Cart", href: "/cart" },
    { label: language === "bn" ? "অর্ডার ট্র্যাক" : "Track order", href: "/track-order" },
    { label: language === "bn" ? "আমার অর্ডার" : "My orders", href: "/dashboard/orders" },
    ...(currentCategory
      ? [{
        label: language === "bn" ? "বর্তমান স্টোর" : "Current store",
        href: `/${currentCategory}/shop`,
      }]
      : []),
  ];

  const cartProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_THRESHOLD_BDT) * 100,
  );

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          aria-label={language === "bn" ? "AI Assistant খুলুন" : "Open AI Assistant"}
          onClick={() => setIsOpen(true)}
          className="group fixed bottom-6 right-6 z-[10000] rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
        >
          <span className="absolute inset-0 rounded-full bg-orange-500 opacity-70 blur-lg transition-opacity group-hover:opacity-100" />
          <span className="relative flex rounded-full bg-orange-600 p-4 text-white shadow-lg transition-transform group-hover:scale-105">
            <Bot size={24} aria-hidden="true" />
          </span>
          {wishlistDealCount > 0 && (
            <span
              title={copy.wishlistDeal}
              className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900"
            />
          )}
        </button>
      )}

      {isOpen && (
        <div className={`fixed z-[10001] ${getPositionClasses()}`}>
          <div className="flex h-[min(700px,calc(100dvh-2rem))] w-[430px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <div className="relative border-b border-slate-200 bg-orange-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative shrink-0">
                    <div className="absolute inset-0 rounded-full bg-orange-500 opacity-40 blur-md" />
                    <Bot size={20} className="relative text-orange-600 dark:text-orange-400" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      AI Assistant
                    </h3>
                    <p className="truncate text-[10px] text-slate-600 dark:text-slate-300">
                      {copy.subtitle}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={copy.clear}
                    title={copy.clear}
                    onClick={clearConversation}
                    className="rounded-md p-1.5 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={copy.close}
                    onClick={() => setIsOpen(false)}
                    className="rounded-md p-1.5 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <div
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto p-3"
            >
              {catalogStatus === "loading" && (
                <p className="text-center text-xs text-slate-600 dark:text-slate-300">
                  {copy.loading}
                </p>
              )}
              {catalogStatus === "error" && (
                <p
                  role="status"
                  className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
                >
                  <span>{copy.lookupError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      catalogRequestStartedRef.current = false;
                      loadCatalog();
                    }}
                    className="shrink-0 font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                  >
                    {copy.retry}
                  </button>
                </p>
              )}

              {cartItems.length > 0 && (
                <section
                  aria-label={copy.cartProgress}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="mb-1 flex items-center justify-between text-[10px]">
                    <span className="font-semibold">{copy.cartProgress}</span>
                    <span>{formatBdt(subtotal)}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={copy.cartProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(cartProgress)}
                    className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
                  >
                    <div
                      className="h-full rounded-full bg-orange-500 transition-all"
                      style={{ width: `${cartProgress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[9px] text-slate-600 dark:text-slate-300">
                    {copy.freeShipping}
                  </p>
                </section>
              )}

              {messages.map((message) => {
                const products = (message.productIds || [])
                  .map((id) => catalog.find((product) => product.id === id))
                  .filter((product): product is AssistantProduct => Boolean(product));
                const productUrls = new Set(products.map((product) => product.url));
                const secondaryLinks = (message.links || []).filter(
                  (link) => !productUrls.has(link.to) && !link.action,
                );
                const comparison =
                  message.comparison && products.length >= 2
                    ? products.filter((product) =>
                      message.comparison?.includes(product.id),
                    )
                    : [];
                return (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-950">
                        <Bot size={14} className="text-orange-700 dark:text-orange-300" />
                      </div>
                    )}
                    <div
                      className={`min-w-0 rounded-2xl border px-3 py-2 ${message.role === "user"
                          ? "max-w-[82%] border-orange-600 bg-orange-600 text-white"
                          : "max-w-[94%] border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        }`}
                    >
                      <p className="whitespace-pre-wrap text-xs">{message.content}</p>
                      {comparison.length === 2 && (
                        <AssistantComparisonTable
                          first={comparison[0]}
                          second={comparison[1]}
                          language={language}
                        />
                      )}
                      {products.length > 0 && (
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {products.map((product) => (
                            <AssistantProductCard
                              key={`${message.id}-${product.id}`}
                              product={product}
                              language={language}
                              adding={addingActionKey === product.id}
                              onAdd={handleAction}
                              onNavigate={() => setIsOpen(false)}
                            />
                          ))}
                        </div>
                      )}
                      {secondaryLinks.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {secondaryLinks.map((link) => (
                            <Link
                              key={`${link.to}-${link.label}`}
                              href={link.to}
                              onClick={() => setIsOpen(false)}
                              className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${link.variant === "primary"
                                  ? "border-orange-600 bg-orange-600 text-white hover:bg-orange-700 dark:border-orange-500 dark:bg-orange-600 dark:hover:bg-orange-500"
                                  : "border-slate-300 bg-white text-slate-800 hover:border-orange-500 hover:text-orange-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-orange-400 dark:hover:text-orange-300"
                                }`}
                            >
                              {link.label} →
                            </Link>
                          ))}
                        </div>
                      )}
                      <span className="mt-1 block text-[9px] opacity-65">
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {message.role === "user" && (
                      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700">
                        <User size={14} className="text-slate-700 dark:text-slate-200" />
                      </div>
                    )}
                  </div>
                );
              })}

              {isTyping && (
                <div
                  role="status"
                  aria-label={copy.typing}
                  className="flex items-center gap-2 pl-9"
                >
                  <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500 [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-orange-500" />
                </div>
              )}

              {activeTool === "setup" && (
                <section className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-slate-900 dark:border-orange-900 dark:bg-slate-800 dark:text-slate-100">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold">
                    <Sparkles size={15} className="text-orange-600 dark:text-orange-300" />
                    {copy.setup}
                  </div>
                  {setupStep === 1 && (
                    <>
                      <p className="mb-2 text-[11px]">{language === "bn" ? "ধাপ ১ / ৩ · ক্যাটাগরি বেছে নিন" : "Step 1 of 3 · Choose a category"}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(["gaming", "sports", "fitness", "kids-zone"] as const).map((category) => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => {
                              setSetupCategory(category);
                              setSetupStep(2);
                            }}
                            className="rounded-full border border-orange-400 bg-white px-2.5 py-1 text-[10px] font-semibold capitalize hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-slate-900 dark:hover:bg-slate-700"
                          >
                            {category.replace("-", " ")}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {setupStep === 2 && (
                    <>
                      <p className="mb-2 text-[11px]">{language === "bn" ? "ধাপ ২ / ৩ · বাজেট বেছে নিন" : "Step 2 of 3 · Choose a budget"}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {["any", "5000", "10000", "20000"].map((budget) => (
                          <button
                            key={budget}
                            type="button"
                            onClick={() => {
                              setSetupBudget(budget);
                              setSetupStep(3);
                            }}
                            className="rounded-full border border-orange-400 bg-white px-2.5 py-1 text-[10px] font-semibold hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:bg-slate-900 dark:hover:bg-slate-700"
                          >
                            {budget === "any" ? copy.anyBudget : `BDT ${Number(budget).toLocaleString("en-BD")}`}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {setupStep === 3 && (
                    <>
                      <p className="mb-2 text-[11px]">
                        {language === "bn" ? "ধাপ ৩ / ৩ · ক্যাটালগের সাজেশন" : "Step 3 of 3 · Catalog suggestions"}
                      </p>
                      <p className="mb-2 text-[10px] text-slate-600 dark:text-slate-300">{copy.setupNote}</p>
                      {setupProducts.length > 0 ? (
                        <div className="grid gap-2 sm:grid-cols-2">
                          {setupProducts.map((product) => (
                            <AssistantProductCard
                              key={`setup-${product.id}`}
                              product={product}
                              language={language}
                              adding={addingActionKey === product.id}
                              onAdd={handleAction}
                              onNavigate={() => setIsOpen(false)}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px]">{language === "bn" ? "এই পছন্দে মিলে এমন স্টকে থাকা পণ্য নেই।" : "No in-stock catalog items match those choices."}</p>
                      )}
                      {setupBundleLink && (
                        <button
                          type="button"
                          onClick={() => void handleAction(setupBundleLink)}
                          disabled={addingActionKey !== null}
                          className="mt-2 rounded-lg bg-orange-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:opacity-50"
                        >
                          {copy.addBundle}
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTool(null)}
                    className="mt-2 block text-[10px] font-semibold text-orange-800 underline dark:text-orange-300"
                  >
                    {language === "bn" ? "বন্ধ করুন" : "Close builder"}
                  </button>
                </section>
              )}

              {activeTool === "returns" && (
                <section className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold">
                    <ShieldCheck size={15} className="text-orange-600 dark:text-orange-300" />
                    {copy.returnHelper}
                  </div>
                  <p className="mb-2 text-[10px] font-semibold text-orange-800 dark:text-orange-300">
                    {returnStep === 1
                      ? copy.returnStepOne
                      : returnStep === 2
                        ? copy.returnStepTwo
                        : copy.returnStepThree}
                  </p>
                  {returnStep === 1 && (
                    <>
                      <p className="mb-2 text-[11px]">{copy.chooseRequest}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setReturnType("return");
                            setReturnStep(2);
                          }}
                          className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] hover:border-orange-500 dark:border-slate-600 dark:bg-slate-900"
                        >
                          {copy.returnRequest}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReturnType("warranty");
                            setReturnStep(2);
                          }}
                          className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] hover:border-orange-500 dark:border-slate-600 dark:bg-slate-900"
                        >
                          {copy.warrantyRequest}
                        </button>
                      </div>
                    </>
                  )}
                  {returnStep === 2 && (
                    <div className="flex flex-wrap gap-1.5">
                      {(returnType === "return"
                        ? (["damaged", "other"] as const)
                        : (["other"] as const)
                      ).map((reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => {
                            setReturnReason(reason);
                            setReturnStep(3);
                          }}
                          className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] hover:border-orange-500 dark:border-slate-600 dark:bg-slate-900"
                        >
                          {reason === "damaged" ? copy.damagedRequest : copy.otherRequest}
                        </button>
                      ))}
                    </div>
                  )}
                  {returnStep === 3 && (
                    <>
                      <p className="text-[11px] leading-relaxed">
                        {returnType === "warranty"
                          ? copy.warrantyGuidance
                          : returnReason === "damaged"
                            ? (language === "bn"
                              ? "ক্ষতিগ্রস্ত বা ভুল পণ্য ২৪ ঘণ্টার মধ্যে জানান। সহায়তার জন্য অর্ডার নম্বর ও ছবি/আনবক্সিং ভিডিও প্রস্তুত রাখুন।"
                              : "Report a damaged or incorrect item within 24 hours. Keep your order number and photos or an unboxing video ready for support.")
                            : copy.returnGuidance}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {returnType === "return" && (
                          <Link
                            href="/info/returns"
                            onClick={() => setIsOpen(false)}
                            className="rounded-full bg-orange-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-orange-700"
                          >
                            {language === "bn" ? "রিটার্ন নীতি" : "Return policy"}
                          </Link>
                        )}
                        <Link
                          href="/contact"
                          onClick={() => setIsOpen(false)}
                          className="rounded-full border border-slate-400 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500"
                        >
                          {language === "bn" ? "সাপোর্ট" : "Contact support"}
                        </Link>
                      </div>
                    </>
                  )}
                  {returnStep > 1 && (
                    <button
                      type="button"
                      onClick={() => setReturnStep((step) => step - 1)}
                      className="mt-2 text-[10px] font-semibold text-orange-800 underline dark:text-orange-300"
                    >
                      {language === "bn" ? "পেছনে" : "Back"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTool(null)}
                    className="ml-3 mt-2 text-[10px] font-semibold text-slate-600 underline dark:text-slate-300"
                  >
                    {language === "bn" ? "বন্ধ করুন" : "Close helper"}
                  </button>
                </section>
              )}

              {cartItems.length > 0 && upsellProducts.length > 0 && (
                <section className="space-y-2">
                  <h4 className="text-[11px] font-bold">{copy.cartUpsells}</h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {upsellProducts.map((product) => (
                      <AssistantProductCard
                        key={`upsell-${product.id}`}
                        product={product}
                        language={language}
                        adding={addingActionKey === product.id}
                        onAdd={handleAction}
                        onNavigate={() => setIsOpen(false)}
                      />
                    ))}
                  </div>
                </section>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto border-t border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSend(language === "bn" ? "আজকের সেরা অফার" : "Today's Best Deals")}
                  disabled={isTyping}
                  className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  <Gift size={12} aria-hidden="true" />
                  {copy.todayDeals}
                </button>
                <button
                  type="button"
                  onClick={() => handleSend("Daily Deal Drop")}
                  disabled={isTyping}
                  className="inline-flex items-center gap-1 rounded-full border border-orange-500 px-2.5 py-1 text-[10px] font-semibold text-orange-800 hover:bg-orange-50 dark:text-orange-300 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  <Sparkles size={12} aria-hidden="true" />
                  {copy.dailyDealDrop}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const shouldShow = !couponOffersVisible;
                    setCouponOffersVisible(shouldShow);
                    if (shouldShow) void loadAvailableCoupons().catch(() => undefined);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-500 px-2.5 py-1 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-slate-800"
                >
                  <Gift size={12} aria-hidden="true" />
                  {language === "bn" ? "কুপন ও ভাউচার" : "Coupons & vouchers"}
                </button>
                <button
                  type="button"
                  onClick={openSetupWizard}
                  className="rounded-full border border-slate-300 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 dark:border-slate-600"
                >
                  {copy.setup}
                </button>
                <button
                  type="button"
                  onClick={openReturnHelper}
                  className="rounded-full border border-slate-300 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 dark:border-slate-600"
                >
                  {copy.returnHelper}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCouponMatch()}
                  disabled={isMatchingCoupons}
                  title={cartItems.length === 0 ? copy.couponNoCart : undefined}
                  className="rounded-full border border-slate-300 px-2.5 py-1 text-[10px] font-semibold hover:border-orange-500 disabled:opacity-50 dark:border-slate-600"
                >
                  {isMatchingCoupons ? copy.loading : copy.couponMatcher}
                </button>
              </div>

              {messages.length === 1 && (language === "bn"
                ? ["গেমিং under BDT 5000", "আজকের সেরা অফার", "রিটার্ন নীতি"]
                : suggestions.slice(0, 3)
              ).map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  disabled={isTyping}
                  className="mr-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[10px] text-slate-700 hover:border-orange-500 hover:text-orange-700 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                >
                  {suggestion}
                </button>
              ))}

              <nav aria-label={copy.shortcuts} className="flex flex-wrap gap-1.5">
                {routeShortcuts.map((shortcut) => (
                  <Link
                    key={`${shortcut.href}-${shortcut.label}`}
                    href={shortcut.href}
                    onClick={() => setIsOpen(false)}
                    className="rounded-full border border-slate-300 px-2 py-1 text-[9px] font-medium text-slate-700 hover:border-orange-500 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:border-slate-600 dark:text-slate-200 dark:hover:text-orange-300"
                  >
                    {shortcut.label}
                  </Link>
                ))}
              </nav>

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="text-[9px] font-semibold" htmlFor="assistant-category-filter">
                  {copy.category}
                </label>
                <select
                  id="assistant-category-filter"
                  value={filterCategory}
                  onChange={(event) => setFilterCategory(event.target.value as AssistantCategory | "")}
                  className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[10px] text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">{copy.allCategories}</option>
                  <option value="gaming">Gaming</option>
                  <option value="sports">Sports</option>
                  <option value="fitness">Fitness</option>
                  <option value="kids-zone">Kids-Zone</option>
                </select>
                <label className="text-[9px] font-semibold" htmlFor="assistant-budget-filter">
                  {copy.budget}
                </label>
                <select
                  id="assistant-budget-filter"
                  value={filterBudget}
                  onChange={(event) => setFilterBudget(event.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[10px] text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                >
                  <option value="any">{copy.anyBudget}</option>
                  <option value="5000">BDT 5,000</option>
                  <option value="10000">BDT 10,000</option>
                  <option value="20000">BDT 20,000</option>
                </select>
                <button
                  type="button"
                  onClick={showFilterResults}
                  disabled={isTyping || catalogStatus === "loading"}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-[9px] font-semibold text-white hover:bg-slate-700 disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600"
                >
                  <Check size={11} aria-hidden="true" />
                  {copy.showResults}
                </button>
              </div>

              {couponMatches.length > 0 && (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-[10px] text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">
                  <p className="font-bold">{copy.couponBest}</p>
                  <p>
                    {couponMatches[0].code} · {formatBdt(couponMatches[0].discount)} off
                  </p>
                  <p>{language === "bn" ? "চেকআউটে এই কোডটি লিখুন।" : "Enter this code at checkout to apply the validated quote."}</p>
                  <Link
                    href="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="mt-1 inline-block font-semibold underline"
                  >
                    {language === "bn" ? "চেকআউটে যান" : "Continue to checkout"}
                  </Link>
                </div>
              )}
              {couponMessage && (
                <p role="status" className="text-[10px] text-slate-700 dark:text-slate-200">
                  {couponMessage}
                </p>
              )}
              {couponOffersVisible && (
                <section
                  aria-label={language === "bn" ? "সক্রিয় কুপন ও ভাউচার" : "Active coupons and vouchers"}
                  className="space-y-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2 dark:border-emerald-900 dark:bg-emerald-950/40"
                >
                  <h3 className="text-[10px] font-bold text-emerald-950 dark:text-emerald-100">
                    {language === "bn" ? "সক্রিয় কুপন ও ভাউচার" : "Active coupons & vouchers"}
                  </h3>
                  {couponOffersLoading && (
                    <p role="status" className="text-[10px] text-slate-700 dark:text-slate-200">
                      {copy.loading}
                    </p>
                  )}
                  {couponOffersError && (
                    <p role="alert" className="text-[10px] text-red-700 dark:text-red-300">
                      {couponOffersError}
                    </p>
                  )}
                  {!couponOffersLoading && !couponOffersError && couponOffers.length === 0 && (
                    <p className="text-[10px] text-slate-700 dark:text-slate-200">
                      {language === "bn" ? "এই মুহূর্তে কোনো সক্রিয় কুপন নেই।" : "There are no active coupons right now."}
                    </p>
                  )}
                  {couponOffers.map((offer) => (
                    <article
                      key={offer.code}
                      className="flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-white px-2 py-1.5 dark:border-emerald-900 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-slate-900 dark:text-white">
                          {offer.title} · {offer.discountLabel}
                        </p>
                        <p className="text-[9px] text-slate-600 dark:text-slate-300">
                          {offer.zone}
                          {offer.firstOrderOnly
                            ? language === "bn"
                              ? " · প্রথম অর্ডারের জন্য"
                              : " · first order only"
                            : ""}
                        </p>
                        <p className="font-mono text-[10px] font-bold tracking-wide text-emerald-800 dark:text-emerald-300">
                          {offer.code}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <button
                          type="button"
                          onClick={() => void handleCopyCoupon(offer.code)}
                          className="rounded border border-emerald-300 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-900"
                        >
                          {copiedCouponCode === offer.code
                            ? language === "bn"
                              ? "কপি হয়েছে"
                              : "Copied"
                            : language === "bn"
                              ? "কপি"
                              : "Copy"}
                        </button>
                        <Link
                          href={offer.href}
                          onClick={() => setIsOpen(false)}
                          className="text-[9px] font-semibold text-emerald-800 underline dark:text-emerald-300"
                        >
                          {language === "bn" ? "দেখুন" : "View"}
                        </Link>
                      </div>
                    </article>
                  ))}
                </section>
              )}
              {wishlistDealCount > 0 && (
                <p className="flex items-center gap-1 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                  <Gift size={12} aria-hidden="true" />
                  {copy.wishlistDeal}: {wishlistDealCount}
                </p>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative border-t border-slate-200 p-2.5 dark:border-slate-700"
            >
              {autocompleteProducts.length > 0 && (
                <div className="absolute bottom-full left-2 right-2 z-10 mb-1 max-h-32 overflow-y-auto rounded-xl border border-slate-300 bg-white p-1 shadow-xl dark:border-slate-600 dark:bg-slate-800">
                  {autocompleteProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleSend(product.name)}
                      disabled={isTyping}
                      className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-[11px] hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:hover:bg-slate-700"
                    >
                      {product.name} · {formatBdt(product.discountedPrice ?? product.price)}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={copy.placeholder}
                  aria-label="Ask AI Assistant"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={startVoiceInput}
                  aria-label={isListening ? (language === "bn" ? "কণ্ঠ ইনপুট বন্ধ করুন" : "Stop voice input") : copy.voice}
                  title={copy.voicePrivacy}
                  className={`rounded-xl border p-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${isListening
                      ? "border-orange-500 bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200"
                      : "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                >
                  <Mic size={18} aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label={language === "bn" ? "বার্তা পাঠান" : "Send message"}
                  className="rounded-xl bg-orange-600 p-2.5 text-white transition-colors hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900"
                >
                  <Send size={18} aria-hidden="true" />
                </button>
              </div>
              {speechError && (
                <p role="status" className="mt-1 text-[9px] text-rose-700 dark:text-rose-300">
                  {speechError}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
