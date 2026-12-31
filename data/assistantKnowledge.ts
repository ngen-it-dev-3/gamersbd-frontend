export type AssistantCategory =
  | "gaming"
  | "sports"
  | "fitness"
  | "kids-zone";

export interface AssistantActionLink {
  label: string;
  to: string;
  variant?: "primary" | "secondary";
  action?:
    | {
        type: "add-to-cart";
        productId: string;
      }
    | {
        type: "add-bundle";
        productIds: string[];
      };
}

export interface AssistantProduct {
  id: string;
  name: string;
  slug?: string;
  sku?: string;
  category: AssistantCategory;
  subCategory?: string;
  price: number;
  discountedPrice?: number;
  discountPercent: number;
  inStock: boolean;
  stock?: number;
  stockStatus: string;
  description: string;
  keywords: string[];
  url: string;
  images?: string[];
  platform?: string[];
}

export interface AssistantRoute {
  id: string;
  title: string;
  to: string;
  keywords: string[];
}

export interface AssistantFaq {
  id: string;
  title: string;
  answer: string;
  keywords: string[];
  actionLink?: AssistantActionLink;
}

export interface AssistantProductSource {
  _id: string;
  name: string;
  slug?: string;
  sku?: string;
  price: number;
  discountPrice?: number;
  finalPrice?: number;
  discountPercentage?: number;
  stock?: number;
  availability?: string;
  description?: string;
  shortDescription?: string;
  mainImage?: string;
  images?: string[];
  features?: string[];
  tags?: string[];
  platform?: string[];
  genre?: string[];
  metaKeywords?: string[];
  category?:
    | string
    | {
        _id?: string;
        name?: string;
        slug?: string;
        parent?: string | { name?: string; slug?: string };
      }
    | null;
  categoryName?: string;
  categorySlug?: string;
  subCategory?: string;
  subCategorySlug?: string;
}

const categorySlugs: AssistantCategory[] = [
  "gaming",
  "sports",
  "fitness",
  "kids-zone",
];

function normalizeCategory(value: string): AssistantCategory | undefined {
  const normalized = value.toLowerCase().trim().replace(/\s+/g, "-");
  if (normalized === "kids" || normalized === "kid-zone") return "kids-zone";
  return categorySlugs.find((category) => category === normalized);
}

export function mapAssistantProduct(
  product: AssistantProductSource,
): AssistantProduct | undefined {
  const categoryObject =
    typeof product.category === "object" && product.category !== null
      ? product.category
      : undefined;
  const parentCategory =
    typeof categoryObject?.parent === "object"
      ? categoryObject.parent
      : undefined;
  const categoryName =
    product.categoryName ||
    categoryObject?.name ||
    (typeof product.category === "string" ? product.category : "");
  const category =
    normalizeCategory(product.categorySlug || parentCategory?.slug || "") ||
    normalizeCategory(parentCategory?.name || "") ||
    normalizeCategory(categoryObject?.slug || "") ||
    normalizeCategory(categoryName);

  if (!category) return undefined;

  const price = Number(product.price);
  if (!Number.isFinite(price) || price < 0) return undefined;

  const possibleDiscount = Number(product.discountPrice ?? product.finalPrice);
  const discountedPrice =
    Number.isFinite(possibleDiscount) &&
    possibleDiscount > 0 &&
    possibleDiscount < price
      ? possibleDiscount
      : undefined;
  const discountPercent = discountedPrice
    ? Math.round(((price - discountedPrice) / price) * 100)
    : 0;
  const stock = Number(product.stock);
  const inStock =
    product.availability === "out-of-stock"
      ? false
      : Number.isFinite(stock)
        ? stock > 0
        : product.availability === "in-stock";
  const stockStatus =
    product.availability === "pre-order"
      ? "Pre-order"
      : product.availability === "coming-soon"
        ? "Coming soon"
      : inStock
        ? "In stock"
        : "Out of stock";
  const subCategory =
    product.subCategory ||
    (parentCategory ? categoryObject?.name : undefined);
  const description =
    product.shortDescription ||
    product.description ||
    [...(product.features || []), ...(product.platform || []), ...(product.genre || [])].join(
      " ",
    );
  const keywords = [
    product.name,
    product.slug,
    product.sku,
    category,
    categoryName,
    subCategory,
    description,
    ...(product.tags || []),
    ...(product.platform || []),
    ...(product.genre || []),
    ...(product.metaKeywords || []),
  ].filter((keyword): keyword is string => Boolean(keyword?.trim()));
  const images = [product.mainImage, ...(product.images || [])].filter(
    (image): image is string => Boolean(image?.trim()),
  );

  return {
    id: product._id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    category,
    subCategory,
    price,
    discountedPrice,
    discountPercent,
    inStock,
    stock: Number.isFinite(stock) ? stock : undefined,
    stockStatus,
    description,
    keywords,
    url: `/product/${encodeURIComponent(product._id)}`,
    images,
    platform: product.platform || [],
  };
}

export const assistantProducts: readonly AssistantProduct[] = Object.freeze([]);

export const assistantRoutes: AssistantRoute[] = [
  { id: "home", title: "Home", to: "/", keywords: ["home", "homepage", "main"] },
  { id: "shop", title: "All products", to: "/shop", keywords: ["shop", "products", "catalog", "browse"] },
  { id: "offers", title: "All offers", to: "/shop?offers=1", keywords: ["offers", "deals", "discount", "sale"] },
  { id: "gaming-offers", title: "Gaming offers", to: "/shop?offers=1&category=gaming", keywords: ["gaming", "game", "games"] },
  { id: "sports-offers", title: "Sports offers", to: "/shop?offers=1&category=sports", keywords: ["sports", "sport"] },
  { id: "fitness-offers", title: "Fitness offers", to: "/shop?offers=1&category=fitness", keywords: ["fitness", "workout", "exercise"] },
  { id: "kids-offers", title: "Kids Zone offers", to: "/shop?offers=1&category=kids-zone", keywords: ["kids", "kid", "children", "kids-zone"] },
  { id: "gaming-store", title: "Gaming store", to: "/gaming/shop", keywords: ["gaming", "game", "games"] },
  { id: "sports-store", title: "Sports store", to: "/sports/shop", keywords: ["sports", "sport"] },
  { id: "fitness-store", title: "Fitness store", to: "/fitness/shop", keywords: ["fitness", "workout", "exercise"] },
  { id: "kids-store", title: "Kids Zone store", to: "/kids-zone/shop", keywords: ["kids", "kid", "children", "kids-zone"] },
  { id: "cart", title: "Cart", to: "/cart", keywords: ["cart", "basket", "bag"] },
  { id: "checkout", title: "Checkout", to: "/checkout", keywords: ["checkout", "pay", "payment"] },
  { id: "track-order", title: "Track order", to: "/track-order", keywords: ["track", "tracking", "order", "status"] },
  { id: "dashboard", title: "Customer dashboard", to: "/dashboard", keywords: ["account", "dashboard", "profile"] },
  { id: "orders", title: "Your orders", to: "/dashboard/orders", keywords: ["orders", "history"] },
  { id: "returns", title: "Return policy", to: "/info/returns", keywords: ["return", "returns", "refund", "exchange"] },
  { id: "contact", title: "Contact support", to: "/contact", keywords: ["support", "contact", "help"] },
];

export const assistantFaqs: AssistantFaq[] = [
  {
    id: "returns",
    title: "Return & refund policy",
    answer:
      "Eligible physical items may be returned within 7 calendar days; report damage or wrong items within 24 hours. Revealed digital codes, unsealed software, opened hygiene seals, and marked final-sale items are generally non-returnable. Refunds take 3–7 business days after approval; delivery fees are usually non-refundable unless the store made an error or the item was defective, and applicable shipping charges may be deducted.",
    keywords: ["return", "returns", "refund", "exchange", "damage", "broken", "non-returnable", "partial"],
    actionLink: { label: "Read the return policy", to: "/info/returns", variant: "primary" },
  },
  {
    id: "warranty",
    title: "Warranty",
    answer:
      "Warranty coverage is product-specific. Check the product details or contact support with the product and order information.",
    keywords: ["warranty", "guarantee", "ওয়ারেন্টি"],
    actionLink: { label: "Contact support", to: "/contact", variant: "secondary" },
  },
  {
    id: "shipping",
    title: "Shipping & delivery",
    answer:
      "Delivery estimates can vary due to courier and regional conditions. Delivery fees are calculated at checkout.",
    keywords: ["shipping", "delivery", "ship", "courier", "ডেলিভারি"],
    actionLink: { label: "Go to checkout", to: "/checkout", variant: "secondary" },
  },
  {
    id: "payment",
    title: "Payment methods",
    answer:
      "Available payment options are shown during checkout. Review the current options before placing your order.",
    keywords: ["payment", "payments", "pay", "billing", "পেমেন্ট"],
    actionLink: { label: "Go to checkout", to: "/checkout", variant: "primary" },
  },
  {
    id: "support",
    title: "Contact support",
    answer:
      "Contact the support team through the Contact page. Include your order number and item details; for damage or a wrong item, report it within 24 hours and include clear photos or an unboxing video.",
    keywords: ["support", "contact", "help", "customer service"],
    actionLink: { label: "Contact support", to: "/contact", variant: "primary" },
  },
  {
    id: "cancellation",
    title: "Cancel an order",
    answer:
      "I can't confirm whether an order can still be cancelled because eligibility depends on its status. Contact support as soon as possible with your order number; they can check the latest options.",
    keywords: ["cancel", "cancellation", "cancel order", "stop order", "বাতিল", "অর্ডার বন্ধ"],
    actionLink: { label: "Contact support", to: "/contact", variant: "primary" },
  },
  {
    id: "digital-content",
    title: "Digital products and activation",
    answer:
      "Delivery and activation steps depend on the specific digital product. Check its product page and order details for instructions. If a code or download is missing or not working, contact support with your order number.",
    keywords: ["digital", "download", "activation", "activate", "redeem", "code", "key", "license", "ডিজিটাল", "কোড", "অ্যাক্টিভেশন"],
    actionLink: { label: "Contact support", to: "/contact", variant: "secondary" },
  },
];
