import {
  assistantFaqs,
  assistantProducts,
  assistantRoutes,
  type AssistantActionLink,
  type AssistantCategory,
  type AssistantFaq,
  type AssistantProduct,
  type AssistantRoute,
} from "@/data/assistantKnowledge";

export type { AssistantActionLink } from "@/data/assistantKnowledge";
export { mapAssistantProduct } from "@/data/assistantKnowledge";

export interface AssistantReply {
  text: string;
  links?: AssistantActionLink[];
  products?: AssistantProduct[];
  comparison?: [string, string];
  unmatched?: boolean;
  intent: "product" | "offer" | "navigation" | "faq" | "greeting" | "fallback";
}

export type AssistantPreferredLanguage = "en" | "bn";

const categoryAliases: Record<AssistantCategory, string[]> = {
  gaming: ["gaming", "game", "গেমিং", "juego", "खेल", "لعبة", "游戏"],
  sports: ["sports", "sport", "স্পোর্টস", "deportes", "खेलकूद", "رياضة", "运动"],
  fitness: ["fitness", "ফিটনেস", "ejercicio", "व्यायाम", "لياقة", "健身"],
  "kids-zone": ["kids", "kid", "kids-zone", "বাচ্চাদের", "niños", "niñas", "बच्चे", "أطفال", "儿童"],
};

const synonymGroups = [
  ["price", "dam", "koto", "দাম", "কত", "precio", "prix", "preis", "fiyat", "कीमत", "दाम", "قیمت", "سعر", "价格", "値段"],
  ["offer", "offers", "promotion", "promotions", "promo", "promos", "discount", "sale", "deal", "deals", "off", "ছাড়", "অফার", "প্রমোশন", "প্রমো", "oferta", "descuento", "rabais", "خصم", "折扣"],
  ["cheap", "cheapest", "budget", "lowest", "kom", "kom dam", "কম", "কম দাম", "barato", "barata", "más barato", "أرخص", "便宜"],
  ["return", "returns", "refund", "ferot", "ফেরত", "রিফান্ড", "devolución", "reembolso", "retour", "रिटर्न", "वापसी", "استرداد", "退货"],
  ["delivery", "shipping", "ship", "ডেলিভারি", "envío", "entrega", "livraison", "परिवहन", "توصيل", "配送"],
  ["track", "tracking", "order", "status", "ট্র্যাক", "অর্ডার", "rastrear", "pedido", "suivi", "commande", "ट्रैक", "ऑर्डर", "تتبع", "订单"],
  ["warranty", "guarantee", "ওয়ারেন্টি", "garantía", "garantie", "वारंटी", "ضمان", "保修"],
  ["payment", "pay", "billing", "pago", "paiement", "pagamento", "भुगतान", "الدفع", "支付", "付款"],
];

const greetingTokens = new Set([
  "hi",
  "hello",
  "hey",
  "salam",
  "assalamualaikum",
  "আসসালামু",
  "সালাম",
  "hola",
  "bonjour",
  "नमस्ते",
  "مرحبا",
  "السلام",
  "عليكم",
  "你好",
  "привет",
  "olá",
  "assalamu",
  "alaikum",
]);

const stopWords = new Set([
  "a",
  "an",
  "the",
  "for",
  "of",
  "is",
  "are",
  "do",
  "you",
  "me",
  "my",
  "i",
  "want",
  "need",
  "show",
  "find",
  "please",
  "what",
  "which",
  "some",
  "name",
  "names",
  "compare",
  "comparing",
  "best",
  "ki",
  "kono",
  "কি",
  "কোন",
  "আছে",
  "ache",
  "ase",
  "ace",
  "asey",
  "naki",
  "pabo",
  "paben",
  "any",
  "there",
  "have",
  "named",
  "acha",
  "achhe",
  "hai",
  "hain",
  "kya",
  "koi",
  "tiene",
  "hay",
  "algún",
  "alguna",
  "un",
  "una",
  "el",
  "la",
  "de",
  "por",
  "favor",
  "avez",
  "vous",
  "des",
  "du",
  "une",
  "le",
  "les",
  "est",
  "ce",
  "que",
  "產品",
  "产品",
  "有",
  "吗",
  "有没有",
  "あります",
  "は",
  "ありますか",
  "есть",
  "ли",
  "товар",
  "товары",
  "क्या",
  "कोई",
  "है",
  "कृपया",
  "هل",
  "يوجد",
  "هذا",
  "من",
  "ال",
  "¿hay",
  "je",
  "cherche",
  "tem",
  "um",
  "uma",
  "best",
  "recommend",
  "recommendation",
  "product",
  "products",
]);

const productInquiryMarkers = [
  "product",
  "item",
  "items",
  "game",
  "games",
  "kono",
  "ache",
  "ase",
  "ace",
  "pabo",
  "paben",
  "ki",
  "available",
  "do you have",
  "is there",
  "any",
  "কোনো",
  "আছে",
  "পণ্য",
  "প্রোডাক্ট",
  "खेल",
  "उत्पाद",
  "منتج",
  "游戏",
  "产品",
];

type ReplyLanguage =
  | "en"
  | "bn"
  | "bn-latn"
  | "hi"
  | "ar"
  | "zh"
  | "es"
  | "fr"
  | "pt"
  | "ru";

function normalize(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u200c\u200d]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCouponRequest(input: string): boolean {
  const normalized = normalize(input);
  return (
    /\b(?:coupons?|vouchers?|promo codes?|discount codes?)\b/u.test(normalized) ||
    /কুপন|ভাউচার/u.test(input)
  );
}

export function isCouponMatchRequest(input: string): boolean {
  const normalized = normalize(input);
  return (
    /\b(?:match(?:er)?|check|apply|best|valid|eligible|use).{0,35}\b(?:coupons?|vouchers?|promo codes?)\b/u.test(
      normalized,
    ) ||
    /\b(?:coupons?|vouchers?|promo codes?).{0,35}\b(?:match(?:er)?|check|apply|best|valid|eligible|cart)\b/u.test(
      normalized,
    ) ||
    /কুপন.{0,30}(?:মিল|যাচাই|প্রয়োগ|কার্টে)|(?:মিল|যাচাই|প্রয়োগ).{0,30}কুপন/u.test(
      input,
    )
  );
}

function tokenize(input: string): string[] {
  return normalize(input)
    .split(" ")
    .filter((token) => token.length > 0 && !stopWords.has(token));
}

function hasAny(tokens: readonly string[], values: readonly string[]): boolean {
  return values.some((value) => {
    const normalized = normalize(value);
    return normalized.includes(" ")
      ? normalize(tokens.join(" ")).includes(normalized)
      : tokens.includes(normalized);
  });
}

function hasSynonymGroup(tokens: readonly string[], groupIndex: number): boolean {
  return hasAny(tokens, synonymGroups[groupIndex]);
}

function addCanonicalSynonyms(tokens: readonly string[]): string[] {
  const expanded = new Set(tokens);
  synonymGroups.forEach((group, index) => {
    if (hasSynonymGroup(tokens, index)) expanded.add(group[0]);
  });
  return [...expanded];
}

function getCategory(input: string): AssistantCategory | undefined {
  for (const [category, aliases] of Object.entries(categoryAliases) as [
    AssistantCategory,
    string[],
  ][]) {
    if (aliases.some((alias) => normalize(input).includes(normalize(alias)))) {
      return category;
    }
  }
  return undefined;
}

function getBudgetLimit(input: string): number | undefined {
  const normalized = input
    .toLowerCase()
    .replace(/[৳$]/gu, " ")
    .replace(/,/gu, "")
    .replace(/\s+/gu, " ")
    .trim();
  const prefixed = normalized.match(
    /\b(?:under|below|less than|up to|max(?:imum)?|within|budget(?: of)?|kom|niche)\s*(?:bdt|taka|tk)?\s*(\d[\d,]*(?:\.\d+)?k?)\b/u,
  );
  const suffixed = normalized.match(
    /(\d[\d,]*(?:\.\d+)?)\s*(?:taka|tk|bdt|er kom|er niche|এর কম|এর নিচে)(?=\s|$)/u,
  );
  const value = prefixed?.[1] || suffixed?.[1];
  if (!value) return undefined;
  const numericValue = value.replace(/,/g, "");
  const parsed = numericValue.toLowerCase().endsWith("k")
    ? Number(numericValue.slice(0, -1)) * 1000
    : Number(numericValue);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function formatPrice(price: number): string {
  return `BDT ${price.toFixed(2)}`;
}

function detectReplyLanguage(input: string): ReplyLanguage {
  if (/[\u0980-\u09ff]/u.test(input)) return "bn";
  if (/[\u0900-\u097f]/u.test(input)) return "hi";
  if (/[\u0600-\u06ff]/u.test(input)) return "ar";
  if (/[\u4e00-\u9fff]/u.test(input)) return "zh";
  if (/[\u0400-\u04ff]/u.test(input)) return "ru";
  const words = new Set(normalize(input).split(" "));
  if (
    ["ki", "kono", "ache", "ase", "ace", "pabo", "paben"].some((word) =>
      words.has(word),
    )
  ) {
    return "bn-latn";
  }
  if (["hola", "precio", "producto", "tiene", "hay", "quiero", "pedido", "oferta", "devolución", "devolucion", "garantía", "garantia", "envío", "envio"].some((word) => words.has(word))) {
    return "es";
  }
  if (["bonjour", "prix", "produit", "avez", "cherche", "commande", "offre", "retour", "livraison", "garantie"].some((word) => words.has(word))) {
    return "fr";
  }
  if (["olá", "preço", "produto", "tem", "procuro", "oferta", "devolução", "devolucao", "entrega", "garantia"].some((word) => words.has(word))) {
    return "pt";
  }
  return "en";
}

function productStockLabel(product: AssistantProduct, language: ReplyLanguage): string {
  if (product.stockStatus === "Pre-order") {
    return language === "bn"
      ? "প্রি-অর্ডার"
      : language === "bn-latn"
        ? "Pre-order"
        : language === "hi"
          ? "प्री-ऑर्डर"
          : language === "ar"
            ? "طلب مسبق"
            : language === "zh"
              ? "预购"
              : language === "es"
                ? "pedido anticipado"
                : language === "fr"
                  ? "précommande"
                  : language === "pt"
                    ? "pré-venda"
                    : language === "ru"
                      ? "предзаказ"
                      : "Pre-order";
  }
  if (product.stockStatus === "Coming soon") {
    return language === "bn"
      ? "শীঘ্রই আসছে"
      : language === "bn-latn"
        ? "Shighroi ashche"
        : language === "hi"
          ? "जल्द आ रहा है"
          : language === "ar"
            ? "قريبًا"
            : language === "zh"
              ? "即将推出"
              : language === "es"
                ? "próximamente"
                : language === "fr"
                  ? "bientôt disponible"
                  : language === "pt"
                    ? "em breve"
                    : language === "ru"
                      ? "скоро в продаже"
                      : "Coming soon";
  }
  const stockLabels: Record<ReplyLanguage, [string, string]> = {
    en: ["In stock", "Out of stock"],
    bn: ["স্টকে আছে", "স্টকে নেই"],
    "bn-latn": ["stock-e ache", "stock-e nei"],
    hi: ["स्टॉक में उपलब्ध", "स्टॉक में नहीं"],
    ar: ["متوفر", "غير متوفر"],
    zh: ["有货", "缺货"],
    es: ["disponible", "agotado"],
    fr: ["en stock", "indisponible"],
    pt: ["disponível", "indisponível"],
    ru: ["в наличии", "нет в наличии"],
  };
  return stockLabels[language][product.inStock ? 0 : 1];
}

function formatProductLine(
  product: AssistantProduct,
  language: ReplyLanguage,
): string {
  const price = formatPrice(product.discountedPrice ?? product.price);
  const discount =
    product.discountPercent <= 0
      ? ""
      : language === "bn"
        ? ` (${product.discountPercent}% ছাড়)`
        : language === "hi"
          ? ` (${product.discountPercent}% छूट)`
          : language === "ar"
            ? ` (خصم ${product.discountPercent}٪)`
            : language === "zh"
              ? `（优惠 ${product.discountPercent}%）`
              : language === "es"
                ? ` (${product.discountPercent}% de descuento)`
                : language === "fr"
                  ? ` (${product.discountPercent}% de réduction)`
                  : language === "pt"
                    ? ` (${product.discountPercent}% de desconto)`
                    : language === "ru"
                      ? ` (скидка ${product.discountPercent}%)`
                      : ` (${product.discountPercent}% off)`;
  return `${product.name}: ${price}${discount} — ${productStockLabel(
    product,
    language,
  )}.`;
}

function localizeProductNotFound(input: string, searchTerms: string): string {
  const language = detectReplyLanguage(input);
  if (language === "bn") {
    return `দুঃখিত, বর্তমান ক্যাটালগে “${searchTerms}” খুঁজে পেলাম না। চাইলে স্টোরে সব পণ্য দেখতে পারেন, অথবা অন্য নাম/ক্যাটাগরি বলুন—আমি আবার খুঁজে দেখব।`;
  }
  if (language === "bn-latn") {
    return `Sorry, current catalog-e “${searchTerms}” khuje paini. Store-e shob product dekhte paren, ba onno name/category bolun—ami abar khuje dekhbo.`;
  }
  if (language === "hi") {
    return `मौजूदा कैटलॉग में “${searchTerms}” नाम का उत्पाद नहीं मिला। कोई दूसरा नाम आज़माएँ या गेमिंग स्टोर देखें।`;
  }
  if (language === "ar") {
    return `لم أجد منتجًا باسم "${searchTerms}" في الكتالوج الحالي. جرّب اسمًا آخر أو تصفح متجر الألعاب.`;
  }
  if (language === "zh") {
    return `当前商品目录中没有找到“${searchTerms}”。请尝试其他名称，或浏览游戏商店。`;
  }
  if (language === "es") {
    return `No encontré “${searchTerms}” en el catálogo actual. Prueba otro nombre o visita la tienda de videojuegos.`;
  }
  if (language === "fr") {
    return `Je n’ai pas trouvé « ${searchTerms} » dans le catalogue actuel. Essayez un autre nom ou parcourez la boutique.`;
  }
  if (language === "pt") {
    return `Não encontrei “${searchTerms}” no catálogo atual. Tente outro nome ou visite a loja de jogos.`;
  }
  if (language === "ru") {
    return `В текущем каталоге не найден товар «${searchTerms}». Попробуйте другое название или откройте магазин игр.`;
  }
  return `Sorry, I couldn't find “${searchTerms}” in our current catalog. You can browse the store for all available products, or tell me another name or category and I'll look again.`;
}

function localizedMessage(
  language: ReplyLanguage,
  key: string,
  category?: string,
): string {
  const text: Record<ReplyLanguage, Record<string, string>> = {
    en: {
      empty: "What are you looking for? Ask about products, offers, orders, or store policies.",
      greeting: "Hi! I can help you find products, offers, order pages, or store policies.",
      thanks: "You're welcome! Is there anything else I can help you find?",
      goodbye: "Thanks for stopping by. If you need anything later, just ask.",
      howAreYou: "I'm doing well, thanks for asking! What can I help you with?",
      capabilities: "I can help with products, prices, deals, comparisons, setup ideas, orders, delivery, returns, warranties, and payments. What would you like to do?",
      fallback: "I may have misunderstood. Tell me a little more and I’ll do my best. I can help with products, offers, comparisons, setup ideas, orders, delivery, returns, warranties, or payments. For anything account-specific, contact support and include your order number.",
      price: "Tell me the product name and I can check its price. Current prices are shown in the shop.",
      track: "Track an order from the order-tracking page. You can also review your order history.",
      cart: "Your cart is here.",
      checkout: "Continue to checkout here.",
      orders: "View your account order history here.",
      dashboard: "Open your customer dashboard here.",
      vip: "The store doesn't list a verified VIP program or benefits. Check your account or contact support for current information.",
      store: `Browse the ${category || "store"} store.`,
      all: "Browse all products in the shop.",
      home: "Go to the home page.",
      catalogUnavailable: "Product lookup is unavailable right now. Please try again shortly.",
      availableProducts: "Sure! Here are a few products currently marked in stock:",
      noAvailableProducts: "I couldn't find any in-stock products to show right now. Browse the store for the latest availability, or tell me a category or product name and I'll check.",
    },
    bn: {
      empty: "আপনি কী খুঁজছেন? পণ্য, অফার, অর্ডার বা নীতিমালা সম্পর্কে জিজ্ঞাসা করুন।",
      greeting: "হ্যালো! পণ্য, অফার, অর্ডার বা নীতিমালা খুঁজে দিতে পারি।",
      thanks: "স্বাগতম! আর কোনো কিছু খুঁজে দিতে পারি?",
      goodbye: "কথা বলে ভালো লাগল। পরে কিছু লাগলে আবার জিজ্ঞাসা করবেন।",
      howAreYou: "ভালো আছি, জিজ্ঞাসা করার জন্য ধন্যবাদ! কীভাবে সাহায্য করতে পারি?",
      capabilities: "পণ্য, দাম, অফার, তুলনা, সেটআপ, অর্ডার, ডেলিভারি, রিটার্ন, ওয়ারেন্টি ও পেমেন্ট নিয়ে সাহায্য করতে পারি। কী জানতে চান?",
      fallback: "হয়তো আপনার কথাটা ঠিক বুঝতে পারিনি। আরেকটু বিস্তারিত বললে সাহায্য করার চেষ্টা করব। পণ্য, অফার, তুলনা, সেটআপ, অর্ডার, ডেলিভারি, রিটার্ন, ওয়ারেন্টি বা পেমেন্ট নিয়ে জিজ্ঞাসা করতে পারেন। অর্ডার-নির্দিষ্ট সহায়তার জন্য অর্ডার নম্বরসহ সাপোর্টে যোগাযোগ করুন।",
      price: "পণ্যের নাম বলুন, আমি দাম যাচাই করব। বর্তমান দাম শপে দেখুন।",
      track: "অর্ডার ট্র্যাকিং পেজে অর্ডারের অবস্থা দেখুন। অর্ডার হিস্ট্রিও দেখতে পারেন।",
      cart: "আপনার কার্ট এখানে।",
      checkout: "চেকআউট করতে এখানে যান।",
      orders: "আপনার অর্ডার হিস্ট্রি এখানে দেখুন।",
      dashboard: "আপনার কাস্টমার ড্যাশবোর্ড এখানে খুলুন।",
      vip: "স্টোরে যাচাই করা কোনো VIP প্রোগ্রাম বা সুবিধার তথ্য নেই। বর্তমান তথ্যের জন্য আপনার অ্যাকাউন্ট দেখুন বা সাপোর্টে যোগাযোগ করুন।",
      store: `${category || "স্টোর"} পণ্য দেখতে এখানে যান।`,
      all: "সব পণ্য দেখতে শপে যান।",
      home: "হোম পেজে যান।",
      catalogUnavailable: "এই মুহূর্তে পণ্য খোঁজা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
      availableProducts: "অবশ্যই! বর্তমানে স্টকে থাকা কয়েকটি পণ্য দেখুন:",
      noAvailableProducts: "এই মুহূর্তে স্টকে থাকা পণ্য দেখাতে পারছি না। সর্বশেষ পণ্য ও স্টকের তথ্য স্টোরে দেখুন, অথবা কোনো ক্যাটাগরি বা পণ্যের নাম বলুন—আমি খুঁজে দেখব।",
    },
    "bn-latn": {
      empty: "Ki khujchen? Product, offer, order ba policy niye jiggesh korun.",
      greeting: "Hello! Product, offer, order ba policy khujte help korte pari.",
      thanks: "Welcome! Ar kichu khujte help korte pari?",
      goodbye: "Kotha bole bhalo laglo. Pore kichu lagle abar jiggesh korben.",
      howAreYou: "Bhalo achi, jiggesh korar jonno dhonnobad! Ki niye help korte pari?",
      capabilities: "Product, price, offer, comparison, setup, order, delivery, return, warranty ba payment niye help korte pari. Ki jante chan?",
      fallback: "Hoyto apnar kothata thik bujhte parini. Arektu details bolle help korar chesta korbo. Product, offer, comparison, setup, order, delivery, return, warranty ba payment niye jiggesh korte paren.",
      price: "Product-er naam bolun, ami price check korbo. Current price shop-e dekhun.",
      track: "Order tracking page-e order-er status dekhun. Order history-o dekhte paren.",
      cart: "Apnar cart ekhane.",
      checkout: "Checkout korte ekhane jan.",
      orders: "Apnar order history ekhane dekhun.",
      dashboard: "Customer dashboard ekhane khulun.",
      store: `${category || "Store"} browse korte ekhane jan.`,
      all: "Shob product dekhte shop-e jan.",
      home: "Home page-e jan.",
      catalogUnavailable: "Ekhon product lookup kora jacche na. Kichukhon por abar try korun.",
      availableProducts: "Obosshoi! Ekhon stock-e ache emon kichu product dekhun:",
      noAvailableProducts: "Ekhon stock-e ache emon product dekhate parchi na. Latest product o stock-er jonno store dekhun, ba kono category/product-er naam bolun—ami khuje dekhbo.",
    },
    hi: {
      empty: "आप क्या ढूँढ रहे हैं? उत्पाद, ऑफ़र, ऑर्डर या नीतियों के बारे में पूछें।",
      greeting: "नमस्ते! मैं उत्पाद, ऑफ़र, ऑर्डर और नीतियाँ ढूँढने में मदद कर सकता हूँ।",
      fallback: "कैटलॉग में आपके प्रश्न का विश्वसनीय मिलान नहीं मिला। उत्पाद का नाम लिखें या दुकान और ऑफ़र देखें।",
      price: "उत्पाद का नाम बताएँ, मैं उसकी कीमत जाँचूँगा। मौजूदा कीमत दुकान पर देखें।",
      track: "ऑर्डर ट्रैकिंग पेज पर स्थिति देखें। आप ऑर्डर इतिहास भी देख सकते हैं।",
      cart: "आपकी कार्ट यहाँ है।",
      checkout: "चेकआउट के लिए यहाँ जाएँ।",
      orders: "अपना ऑर्डर इतिहास यहाँ देखें।",
      dashboard: "अपना ग्राहक डैशबोर्ड यहाँ खोलें।",
      store: `${category || "स्टोर"} यहाँ देखें।`,
      all: "सभी उत्पाद दुकान में देखें।",
      home: "होम पेज पर जाएँ।",
      catalogUnavailable: "अभी उत्पाद नहीं खोजे जा सकते। कृपया थोड़ी देर बाद फिर प्रयास करें।",
    },
    ar: {
      empty: "ما الذي تبحث عنه؟ اسأل عن المنتجات أو العروض أو الطلبات أو السياسات.",
      greeting: "مرحبًا! يمكنني مساعدتك في العثور على المنتجات والعروض والطلبات والسياسات.",
      fallback: "لم أجد تطابقًا موثوقًا في الكتالوج. اكتب اسم المنتج أو تصفح المتجر والعروض.",
      price: "اكتب اسم المنتج للتحقق من سعره. الأسعار الحالية متاحة في المتجر.",
      track: "تتبع طلبك من صفحة التتبع، ويمكنك أيضًا مراجعة سجل الطلبات.",
      cart: "سلة التسوق هنا.",
      checkout: "انتقل إلى إتمام الشراء هنا.",
      orders: "راجع سجل طلباتك هنا.",
      dashboard: "افتح لوحة حسابك هنا.",
      store: `تصفح متجر ${category || "المنتجات"} هنا.`,
      all: "تصفح جميع المنتجات في المتجر.",
      home: "انتقل إلى الصفحة الرئيسية.",
      catalogUnavailable: "البحث عن المنتجات غير متاح الآن. حاول مرة أخرى لاحقًا.",
    },
    zh: {
      empty: "您想找什么？可以询问商品、优惠、订单或商店政策。",
      greeting: "你好！我可以帮你查找商品、优惠、订单页面和商店政策。",
      fallback: "目录中没有找到可靠匹配。请提供商品名称，或浏览商店和优惠。",
      price: "请提供商品名称，我可以查询价格。当前价格请查看商店。",
      track: "请在订单跟踪页面查看订单状态，也可以查看订单历史。",
      cart: "购物车在这里。",
      checkout: "点击这里继续结账。",
      orders: "在这里查看订单历史。",
      dashboard: "在这里打开客户中心。",
      store: `在这里浏览${category || "商品"}商店。`,
      all: "在商店浏览所有商品。",
      home: "前往主页。",
      catalogUnavailable: "目前无法查询商品，请稍后重试。",
    },
    es: {
      empty: "¿Qué buscas? Pregunta por productos, ofertas, pedidos o políticas.",
      greeting: "¡Hola! Puedo ayudarte con productos, ofertas, pedidos y políticas.",
      fallback: "No encontré una coincidencia verificada. Escribe el nombre de un producto o visita la tienda y las ofertas.",
      price: "Dime el nombre del producto y comprobaré el precio. Consulta los precios actuales en la tienda.",
      track: "Consulta el estado en la página de seguimiento o revisa tu historial de pedidos.",
      cart: "Tu carrito está aquí.",
      checkout: "Continúa al pago aquí.",
      orders: "Consulta aquí el historial de pedidos.",
      dashboard: "Abre aquí tu cuenta de cliente.",
      store: `Visita aquí la tienda de ${category || "productos"}.`,
      all: "Explora todos los productos en la tienda.",
      home: "Ve a la página de inicio.",
      catalogUnavailable: "La búsqueda de productos no está disponible ahora. Inténtalo de nuevo más tarde.",
    },
    fr: {
      empty: "Que recherchez-vous ? Demandez des produits, offres, commandes ou politiques.",
      greeting: "Bonjour ! Je peux vous aider à trouver des produits, offres, commandes et politiques.",
      fallback: "Aucune correspondance vérifiée. Saisissez un produit ou consultez la boutique et les offres.",
      price: "Indiquez le nom du produit pour vérifier son prix. Consultez les prix actuels dans la boutique.",
      track: "Suivez votre commande sur la page de suivi ou consultez votre historique.",
      cart: "Votre panier est ici.",
      checkout: "Continuez vers le paiement ici.",
      orders: "Consultez l’historique de vos commandes ici.",
      dashboard: "Ouvrez votre espace client ici.",
      store: `Parcourez la boutique ${category || "produits"} ici.`,
      all: "Parcourez tous les produits de la boutique.",
      home: "Accédez à la page d’accueil.",
      catalogUnavailable: "La recherche de produits est indisponible. Réessayez plus tard.",
    },
    pt: {
      empty: "O que você procura? Pergunte sobre produtos, ofertas, pedidos ou políticas.",
      greeting: "Olá! Posso ajudar com produtos, ofertas, pedidos e políticas.",
      fallback: "Não encontrei uma correspondência verificada. Digite o nome do produto ou veja a loja e as ofertas.",
      price: "Informe o nome do produto para eu verificar o preço. Veja os preços atuais na loja.",
      track: "Acompanhe o pedido na página de rastreamento ou consulte seu histórico.",
      cart: "Seu carrinho está aqui.",
      checkout: "Continue para o checkout aqui.",
      orders: "Veja seu histórico de pedidos aqui.",
      dashboard: "Abra sua área de cliente aqui.",
      store: `Acesse a loja ${category || "de produtos"} aqui.`,
      all: "Veja todos os produtos na loja.",
      home: "Acesse a página inicial.",
      catalogUnavailable: "A busca de produtos está indisponível. Tente novamente mais tarde.",
    },
    ru: {
      empty: "Что вы ищете? Спросите о товарах, акциях, заказах или правилах магазина.",
      greeting: "Здравствуйте! Помогу найти товары, акции, заказы и правила магазина.",
      fallback: "Надёжное совпадение в каталоге не найдено. Укажите товар или откройте магазин и акции.",
      price: "Укажите название товара, чтобы проверить цену. Актуальные цены смотрите в магазине.",
      track: "Отслеживайте заказ на странице отслеживания или посмотрите историю заказов.",
      cart: "Ваша корзина здесь.",
      checkout: "Перейдите к оформлению заказа.",
      orders: "История ваших заказов здесь.",
      dashboard: "Откройте личный кабинет.",
      store: `Откройте магазин ${category || "товаров"}.`,
      all: "Посмотрите все товары в магазине.",
      home: "Перейдите на главную страницу.",
      catalogUnavailable: "Поиск товаров сейчас недоступен. Попробуйте позже.",
    },
  };
  return text[language][key] || text.en[key] || text.en.fallback;
}

function compareNames(first: string, second: string): number {
  return first < second ? -1 : first > second ? 1 : 0;
}

function uniqueLinks(links: readonly AssistantActionLink[]): AssistantActionLink[] {
  const seen = new Set<string>();
  return links.filter((link) => {
    const key = link.action?.type === "add-to-cart"
      ? `${link.action.type}:${link.action.productId}`
      : link.action?.type === "add-bundle"
        ? `${link.action.type}:${link.action.productIds.join(",")}`
        : link.to;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function productMatches(
  input: string,
  tokens: readonly string[],
  products: readonly AssistantProduct[],
): Array<{ product: AssistantProduct; score: number }> {
  const normalizedInput = normalize(input);
  return products
    .map((product) => {
      const exactFields = [product.name, product.slug, product.sku].filter(
        (value): value is string => Boolean(value),
      );
      const exact = exactFields.some(
        (value) => normalize(value) === normalizedInput,
      );
      const nameTokens = tokenize(product.name);
      const categoryTokens = tokenize(`${product.category} ${product.subCategory || ""}`);
      const detailTokens = tokenize(`${product.description} ${product.keywords.join(" ")}`);
      const nameScore = tokens.filter((token) => nameTokens.includes(token)).length * 3;
      const categoryScore = tokens.filter((token) => categoryTokens.includes(token)).length * 0.75;
      const detailScore = tokens.filter((token) => detailTokens.includes(token)).length;
      const substringScore = normalizedInput && normalize(product.name).includes(normalizedInput) ? 3 : 0;
      return {
        product,
        score: exact ? 100 : nameScore + categoryScore + detailScore + substringScore,
      };
    })
    .filter(({ score }) => score >= 2)
    .sort((first, second) => {
      const scoreDifference = second.score - first.score;
      if (scoreDifference !== 0) return scoreDifference;
      return compareNames(first.product.name, second.product.name);
    })
    .slice(0, 3);
}

function getBudgetProducts(
  input: string,
  tokens: readonly string[],
  catalog: readonly AssistantProduct[],
): AssistantProduct[] {
  const category = getCategory(input);
  const budget = getBudgetLimit(input);
  const filtered = catalog.filter(
    (product) =>
      (!category || product.category === category) &&
      (budget === undefined ||
        (product.discountedPrice ?? product.price) <= budget),
  );
  const categoryWords = new Set(
    category ? categoryAliases[category].flatMap((alias) => tokenize(alias)) : [],
  );
  const modifiers = new Set([
    "under", "below", "less", "than", "up", "to", "max", "maximum",
    "within", "budget", "cheap", "cheapest", "lowest", "kom", "dam",
    "price", "taka", "tk", "bdt", "er", "niche",
    "কম", "দাম",
  ]);
  const searchTokens = tokens.filter(
    (token) =>
      !categoryWords.has(token) &&
      !modifiers.has(token) &&
      !/^\d+(?:\.\d+)?k?$/u.test(token),
  );

  if (searchTokens.length > 0) {
    return productMatches(input, searchTokens, filtered).map(({ product }) => product);
  }

  return filtered
    .sort((first, second) => {
      const availability = Number(second.inStock) - Number(first.inStock);
      if (availability !== 0) return availability;
      const priceDifference =
        (first.discountedPrice ?? first.price) -
        (second.discountedPrice ?? second.price);
      return priceDifference || compareNames(first.name, second.name);
    })
    .slice(0, 3);
}

function getProductReply(
  products: readonly AssistantProduct[],
  catalog: readonly AssistantProduct[],
  language: ReplyLanguage,
): AssistantReply {
  const lines = products.map((product) => formatProductLine(product, language));
  const outOfStock = products.find((product) => !product.inStock);
  const alternatives = outOfStock
    ? catalog
        .filter(
          (product) =>
            product.category === outOfStock.category &&
            product.inStock &&
            !products.some((matchedProduct) => matchedProduct.id === product.id),
        )
        .slice(0, 2)
    : [];
  if (outOfStock && alternatives.length > 0) {
    const alternativeNames = alternatives.map((product) => product.name).join(", ");
    lines.push(
      language === "bn"
        ? `স্টকে থাকা বিকল্প: ${alternativeNames}।`
        : language === "bn-latn"
          ? `Stock-e ache emon alternative: ${alternativeNames}.`
          : language === "hi"
            ? `स्टॉक में उपलब्ध विकल्प: ${alternativeNames}।`
            : language === "ar"
              ? `بدائل متوفرة: ${alternativeNames}.`
              : language === "zh"
                ? `有货的替代商品：${alternativeNames}。`
                : language === "es"
                  ? `Alternativas disponibles: ${alternativeNames}.`
                  : language === "fr"
                    ? `Alternatives disponibles : ${alternativeNames}.`
                    : language === "pt"
                      ? `Alternativas disponíveis: ${alternativeNames}.`
                      : language === "ru"
                        ? `Доступные альтернативы: ${alternativeNames}.`
                        : `In-stock alternatives: ${alternativeNames}.`,
    );
  }
  const productLinks: AssistantActionLink[] = products.map((product) => ({
    label: `View ${product.name}`,
    to: product.url,
    variant: "primary",
  }));
  const addToCartLinks: AssistantActionLink[] = [...products, ...alternatives]
    .filter((product) => product.inStock)
    .map((product) => ({
      label: `Add ${product.name} to cart`,
      to: product.url,
      variant: "secondary",
      action: { type: "add-to-cart", productId: product.id },
    }));
  const alternativeLinks: AssistantActionLink[] = alternatives.map((product) => ({
    label: `View ${product.name}`,
    to: product.url,
    variant: "secondary",
  }));
  return {
    text: lines.join("\n"),
    products: [...products, ...alternatives],
    links: uniqueLinks([
      ...productLinks,
      ...addToCartLinks,
      ...alternativeLinks,
    ]),
    intent: "product",
  };
}

function findProductForComparison(
  query: string,
  catalog: readonly AssistantProduct[],
): AssistantProduct | undefined {
  const normalized = normalize(query);
  const exact = catalog.find((product) =>
    [product.name, product.slug, product.sku].some(
      (field) => field && normalize(field) === normalized,
    ),
  );
  if (exact) return exact;
  return productMatches(query, tokenize(query), catalog)[0]?.product;
}

function getComparisonReply(
  input: string,
  catalog: readonly AssistantProduct[],
  language: ReplyLanguage,
): AssistantReply | undefined {
  const normalized = normalize(input).replace(/^compare\s+/u, "");
  const candidates = normalized
    .split(/\s+(?:and|vs|versus|with|against)\s+|,\s*/u)
    .map((part) => part.trim())
    .filter(Boolean);
  let pair: [AssistantProduct, AssistantProduct] | undefined;
  if (candidates.length >= 2) {
    const first = findProductForComparison(candidates[0], catalog);
    const second = findProductForComparison(candidates[1], catalog);
    if (first && second && first.id !== second.id) pair = [first, second];
  }

  if (!pair) {
    const matches = productMatches(
      normalized,
      tokenize(normalized),
      catalog,
    ).map(({ product }) => product);
    if (matches.length >= 2) pair = [matches[0], matches[1]];
  }
  if (!pair) return undefined;

  const reply = getProductReply(pair, catalog, language);
  return {
    ...reply,
    text:
      language === "bn"
        ? "ক্যাটালগের তথ্য অনুযায়ী এই দুটি পণ্য তুলনা করুন:"
        : "Compare these two products using their current catalog details:",
    comparison: [pair[0].id, pair[1].id],
  };
}

function getOfferReply(
  catalog: readonly AssistantProduct[],
  category?: AssistantCategory,
  cheapest = false,
  language: ReplyLanguage = "en",
  limit = 3,
): AssistantReply {
  const matchingProducts = catalog
    .filter(
      (product) =>
        (!category || product.category === category) &&
        product.discountedPrice !== undefined,
    )
    .sort((first, second) => {
      const priceDifference =
        (first.discountedPrice ?? first.price) -
        (second.discountedPrice ?? second.price);
      const discountDifference = second.discountPercent - first.discountPercent;
      return cheapest
        ? priceDifference || compareNames(first.name, second.name)
        : discountDifference || compareNames(first.name, second.name);
    })
    .slice(0, limit);
  const offerUrl = category
    ? `/shop?offers=1&category=${category}`
    : "/shop?offers=1";
  if (matchingProducts.length === 0) {
    const noOfferText: Record<ReplyLanguage, string> = {
      en: category
        ? `I couldn't verify any current ${category} deals in the product catalog. Browse live offers for current prices and availability.`
        : "I couldn't verify current deals in the product catalog. Browse live offers for current prices and availability.",
      bn: "ক্যাটালগে বর্তমান কোনো অফার যাচাই করতে পারিনি। সর্বশেষ দাম ও অফার দেখতে অফার পেজ দেখুন।",
      "bn-latn": "Catalog-e ekhon kono offer verify korte parini. Current price ebong offer dekhte offers page browse korun.",
      hi: "कैटलॉग में अभी कोई ऑफ़र सत्यापित नहीं हुआ। मौजूदा कीमतों और ऑफ़र के लिए ऑफ़र पेज देखें।",
      ar: "لم أتمكن من التحقق من عرض حالي في الكتالوج. تصفح صفحة العروض لمعرفة الأسعار الحالية.",
      zh: "目录中暂未找到可核实的优惠。请查看优惠页面了解当前价格。",
      es: "No pude verificar ofertas actuales en el catálogo. Visita la página de ofertas para ver los precios actuales.",
      fr: "Aucune offre actuelle n’a pu être vérifiée. Consultez la page des offres pour les prix actuels.",
      pt: "Não foi possível verificar ofertas atuais no catálogo. Veja a página de ofertas para conferir os preços.",
      ru: "Не удалось подтвердить актуальные предложения в каталоге. Посмотрите страницу акций для текущих цен.",
    };
    return {
      text: noOfferText[language],
      links: [{ label: category ? `Browse ${category} offers` : "Browse all offers", to: offerUrl, variant: "primary" }],
      intent: "offer",
    };
  }
  const lines = matchingProducts.map((product) =>
    formatProductLine(product, language),
  );
  return {
    text: lines.join("\n"),
    products: matchingProducts,
    links: uniqueLinks([
      ...matchingProducts.map((product) => ({
        label: `View ${product.name}`,
        to: product.url,
        variant: "secondary" as const,
      })),
      { label: category ? `More ${category} offers` : "All offers", to: offerUrl, variant: "primary" },
    ]),
    intent: "offer",
  };
}

function scoreKeywords(tokens: readonly string[], keywords: readonly string[]): number {
  const searchableKeywords = new Set(keywords.flatMap((keyword) => tokenize(keyword)));
  return tokens.reduce(
    (score, token) => score + (searchableKeywords.has(token) ? 1 : 0),
    0,
  );
}

function findBest<T extends { keywords: string[] }>(
  tokens: readonly string[],
  entries: readonly T[],
): T | undefined {
  return entries
    .map((entry) => ({ entry, score: scoreKeywords(tokens, entry.keywords) }))
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score)[0]?.entry;
}

function routeLink(route: AssistantRoute, label = route.title): AssistantActionLink {
  return { label, to: route.to, variant: "primary" };
}

function findRoute(id: string): AssistantRoute | undefined {
  return assistantRoutes.find((route) => route.id === id);
}

function localizedFaqAnswer(faq: AssistantFaq, language: ReplyLanguage): string {
  const answers: Record<string, Partial<Record<ReplyLanguage, string>>> = {
    returns: {
      bn: "ডেলিভারির ৭ ক্যালেন্ডার দিনের মধ্যে যোগ্য ভৌত পণ্য ফেরত দেওয়া যায়। ক্ষতিগ্রস্ত, ত্রুটিপূর্ণ বা ভুল পণ্য ২৪ ঘণ্টার মধ্যে জানান। খোলা/রিডিম করা ডিজিটাল কোড, সিল ভাঙা সফটওয়্যার, খোলা হাইজিন সিল এবং চূড়ান্ত বিক্রির চিহ্নিত পণ্য ফেরতযোগ্য নয়। অনুমোদনের পর রিফান্ডে ৩–৭ কর্মদিবস লাগে; প্রযোজ্য শিপিং চার্জ কাটা হতে পারে।",
      "bn-latn": "Delivery-r 7 calendar diner moddhe eligible physical product return kora jay. Damaged, defective ba wrong product 24 ghontar moddhe janan. Redeem kora digital code, seal khola software/hygiene item ebong final-sale item return kora jay na. Approval-er por refund-e 3–7 business day lage; projojjo shipping charge kata hote pare.",
      hi: "डिलीवरी के 7 कैलेंडर दिनों के भीतर पात्र भौतिक उत्पाद लौटाए जा सकते हैं। क्षतिग्रस्त, दोषपूर्ण या गलत उत्पाद की सूचना 24 घंटे में दें। खोले/रिडीम किए गए डिजिटल कोड, टूटी सील वाला सॉफ़्टवेयर, खोली गई हाइजीन सील और अंतिम बिक्री वाले उत्पाद वापस नहीं किए जा सकते। स्वीकृति के बाद रिफंड में 3–7 कार्यदिवस लगते हैं; लागू शिपिंग शुल्क कट सकता है।",
      ar: "يمكن إرجاع المنتجات المادية المؤهلة خلال 7 أيام تقويمية من التسليم. أبلغ عن المنتج التالف أو المعيب أو الخاطئ خلال 24 ساعة. لا تُقبل الرموز الرقمية المستخدمة أو المنتجات ذات الأختام المفتوحة أو منتجات البيع النهائي. يستغرق رد المبلغ 3–7 أيام عمل بعد الموافقة، وقد تُخصم رسوم الشحن المطبقة.",
      zh: "符合条件的实体商品可在送达后 7 个自然日内退货。商品损坏、缺陷或发错请在 24 小时内报告。已兑换的数字代码、封条已拆的软件/卫生用品以及标记为最终销售的商品不可退。退款批准后需 3–7 个工作日；可能扣除适用的运费。",
      es: "Los productos físicos elegibles pueden devolverse dentro de los 7 días naturales posteriores a la entrega. Informa de daños, defectos o artículos incorrectos dentro de 24 horas. Los códigos digitales usados, productos con sellos abiertos y artículos de venta final no son reembolsables. El reembolso tarda de 3 a 7 días hábiles tras la aprobación; pueden descontarse cargos de envío aplicables.",
      fr: "Les articles physiques éligibles peuvent être retournés dans les 7 jours calendaires suivant la livraison. Signalez tout dommage, défaut ou article incorrect sous 24 heures. Les codes numériques utilisés, les articles scellés ouverts et les ventes finales ne sont pas retournables. Le remboursement prend 3 à 7 jours ouvrés après approbation ; des frais d’expédition applicables peuvent être déduits.",
      pt: "Produtos físicos elegíveis podem ser devolvidos em até 7 dias corridos após a entrega. Informe danos, defeitos ou produto incorreto em até 24 horas. Códigos digitais usados, itens com lacres abertos e produtos de venda final não podem ser devolvidos. O reembolso leva de 3 a 7 dias úteis após aprovação; taxas de envio aplicáveis podem ser descontadas.",
      ru: "Подходящие физические товары можно вернуть в течение 7 календарных дней после доставки. Сообщите о повреждении, дефекте или ошибочном товаре в течение 24 часов. Использованные цифровые коды, товары со вскрытыми пломбами и товары окончательной распродажи возврату не подлежат. Возврат средств занимает 3–7 рабочих дней после одобрения; применимые расходы на доставку могут быть вычтены.",
    },
    warranty: {
      bn: "ওয়ারেন্টি পণ্যভেদে আলাদা। পণ্যের বিবরণ দেখুন অথবা পণ্য ও অর্ডারের তথ্যসহ সাপোর্টে যোগাযোগ করুন।",
      "bn-latn": "Warranty product-onujayi alada. Product details dekhun, ba product ebong order info diye support-e jogajog korun.",
      hi: "वारंटी उत्पाद के अनुसार अलग होती है। उत्पाद का विवरण देखें या उत्पाद और ऑर्डर की जानकारी के साथ सहायता से संपर्क करें।",
      ar: "تختلف الضمانات حسب المنتج. راجع تفاصيل المنتج أو تواصل مع الدعم بمعلومات المنتج والطلب.",
      es: "La garantía depende del producto. Consulta sus detalles o contacta con soporte con la información del producto y del pedido.",
      fr: "La garantie dépend du produit. Consultez ses détails ou contactez l’assistance avec les informations du produit et de la commande.",
      pt: "A garantia varia conforme o produto. Consulte os detalhes ou fale com o suporte informando o produto e o pedido.",
      zh: "保修因商品而异。请查看商品详情，或提供商品和订单信息联系支持团队。",
      ru: "Условия гарантии зависят от товара. Посмотрите описание товара или обратитесь в поддержку, указав товар и заказ.",
    },
    shipping: {
      bn: "কুরিয়ার ও এলাকার কারণে ডেলিভারির সময় পরিবর্তিত হতে পারে। ডেলিভারি চার্জ চেকআউটে হিসাব হয়।",
      "bn-latn": "Courier ebong location-er karone delivery time bodlate pare. Delivery charge checkout-e calculate hoy.",
      hi: "कूरियर और क्षेत्र के कारण डिलीवरी समय बदल सकता है। डिलीवरी शुल्क चेकआउट पर दिखेगा।",
      ar: "قد يختلف وقت التوصيل حسب شركة الشحن والمنطقة. تُحسب رسوم التوصيل عند إتمام الشراء.",
      es: "El plazo de entrega puede variar según el transportista y la zona. El envío se calcula al finalizar la compra.",
      fr: "Le délai de livraison peut varier selon le transporteur et la région. Les frais sont calculés au paiement.",
      pt: "O prazo pode variar conforme a transportadora e a região. O frete é calculado no checkout.",
      zh: "配送时间可能因快递公司和地区而异。运费将在结账时计算。",
      ru: "Срок доставки зависит от курьерской службы и региона. Стоимость доставки рассчитывается при оформлении заказа.",
    },
    payment: {
      bn: "চেকআউটে বর্তমানে উপলভ্য পেমেন্ট পদ্ধতি দেখুন। অর্ডার দেওয়ার আগে বিকল্পগুলো যাচাই করুন।",
      "bn-latn": "Checkout-e available payment method dekhun. Order korar age option-gulo verify korun.",
      hi: "चेकआउट पर उपलब्ध भुगतान विधियाँ देखें और ऑर्डर देने से पहले विकल्पों की पुष्टि करें।",
      ar: "تحقق من طرق الدفع المتاحة عند إتمام الشراء قبل تقديم الطلب.",
      es: "Consulta los métodos de pago disponibles al finalizar la compra antes de realizar el pedido.",
      fr: "Consultez les modes de paiement disponibles au moment du paiement avant de passer commande.",
      pt: "Confira as formas de pagamento disponíveis no checkout antes de fazer o pedido.",
      zh: "下单前请在结账页面查看当前可用的付款方式。",
      ru: "Перед оформлением заказа проверьте доступные способы оплаты на странице оформления.",
    },
    support: {
      bn: "যোগাযোগ পেজে সাপোর্ট টিমকে লিখুন। অর্ডার নম্বর ও পণ্যের তথ্য দিন; ক্ষতি বা ভুল পণ্য হলে ২৪ ঘণ্টার মধ্যে ছবি/আনবক্সিং ভিডিওসহ জানান।",
      "bn-latn": "Contact page diye support team-ke janan. Order number ebong product details din; damage/wrong item hole 24 ghontar moddhe photo/video pathan.",
      hi: "संपर्क पेज से सहायता टीम को लिखें और ऑर्डर नंबर व उत्पाद विवरण दें। नुकसान या गलत उत्पाद की सूचना 24 घंटे में फोटो/अनबॉक्सिंग वीडियो सहित दें।",
      ar: "تواصل مع الدعم عبر صفحة الاتصال وأرسل رقم الطلب وتفاصيل المنتج. أبلغ عن التلف أو الخطأ خلال 24 ساعة مع الصور أو فيديو فتح الطرد.",
      es: "Contacta con soporte desde la página de contacto e incluye el número de pedido y los detalles. Informa de daños o errores en 24 horas con fotos o vídeo.",
      fr: "Contactez l’assistance via la page de contact avec le numéro de commande et les détails. Signalez un dommage ou une erreur sous 24 heures avec photos ou vidéo.",
      pt: "Fale com o suporte pela página de contato e informe o número do pedido e os detalhes. Avise sobre danos ou erros em até 24 horas com fotos ou vídeo.",
      zh: "请通过联系页面联系支持团队，并提供订单号和商品信息。商品损坏或发错请在 24 小时内提供照片或开箱视频。",
      ru: "Свяжитесь с поддержкой через страницу контактов, указав номер заказа и товар. Сообщите о повреждении или ошибке в течение 24 часов и приложите фото или видео распаковки.",
    },
    cancellation: {
      bn: "অর্ডারের বর্তমান অবস্থা না জেনে এটি বাতিল করা যাবে কি না নিশ্চিত করতে পারি না। যত দ্রুত সম্ভব অর্ডার নম্বরসহ সাপোর্টে যোগাযোগ করুন; তারা সর্বশেষ অবস্থা দেখে জানাবে।",
      "bn-latn": "Order-er current status na jene cancel kora jabe kina confirm korte parchi na. Joto taratari sombhob order number diye support-e jogajog korun.",
    },
    "digital-content": {
      bn: "ডিজিটাল পণ্যের ডেলিভারি ও অ্যাক্টিভেশনের ধাপ পণ্যভেদে আলাদা। পণ্যের পেজ ও অর্ডারের বিবরণ দেখুন। কোড বা ডাউনলোড না পেলে/কাজ না করলে অর্ডার নম্বরসহ সাপোর্টে যোগাযোগ করুন।",
      "bn-latn": "Digital product-er delivery ebong activation step product-onujayi alada. Product page ebong order details dekhun. Code/download na pele ba kaj na korle order number diye support-e jogajog korun.",
    },
  };
  return answers[faq.id]?.[language] || faq.answer;
}

function getNavigationReply(
  input: string,
  tokens: readonly string[],
  catalog: readonly AssistantProduct[],
  language: ReplyLanguage,
): AssistantReply | undefined {
  const category = getCategory(input);
  const asksOffers = hasSynonymGroup(tokens, 1);
  const asksCancellation =
    hasAny(tokens, ["cancel", "cancellation", "cancel order", "stop order"]) ||
    /বাতিল|অর্ডার বন্ধ/u.test(input);
  if (asksCancellation) return undefined;
  const asksStore = hasAny(tokens, ["store", "shop", "দোকান", "tienda", "boutique", "loja", "متجر", "商店", "दुकान"]);
  if (category && asksOffers) return getOfferReply(catalog, category, false, language);

  const asksTracking = hasAny(tokens, [
    "track",
    "tracking",
    "status",
    "rastrear",
    "suivi",
    "تتبع",
    "ट्रैक",
    "订单跟踪",
  ]);
  if (asksTracking) {
    const route = findRoute("track-order");
    const ordersRoute = findRoute("orders");
    return route && ordersRoute
      ? {
          text: localizedMessage(language, "track"),
          links: [routeLink(route), routeLink(ordersRoute)],
          intent: "navigation",
        }
      : undefined;
  }
  if (hasSynonymGroup(tokens, 5) || hasAny(tokens, ["my orders", "order history", "orders", "historial", "mes commandes"])) {
    const route = findRoute("orders");
    return route
      ? {
          text: localizedMessage(language, "orders"),
          links: [routeLink(route)],
          intent: "navigation",
        }
      : undefined;
  }
  if (hasAny(tokens, ["cart", "basket", "bag", "carrito", "panier", "carrinho", "购物车", "سلة", "कार्ट"])) {
    const route = findRoute("cart");
    return route ? { text: localizedMessage(language, "cart"), links: [routeLink(route)], intent: "navigation" } : undefined;
  }
  if (hasAny(tokens, ["checkout", "check-out", "cashier", "结账", "चेकआउट"])) {
    const route = findRoute("checkout");
    return route ? { text: localizedMessage(language, "checkout"), links: [routeLink(route)], intent: "navigation" } : undefined;
  }
  if (hasAny(tokens, ["account", "dashboard", "profile", "cuenta", "compte", "conta", "حساب", "账户", "खाता"])) {
    const route = findRoute("dashboard");
    return route
      ? { text: localizedMessage(language, "dashboard"), links: [routeLink(route)], intent: "navigation" }
      : undefined;
  }
  if (asksStore && category) {
    const route = findRoute(`${category === "kids-zone" ? "kids" : category}-store`);
    return route
      ? { text: localizedMessage(language, "store", category), links: [routeLink(route)], intent: "navigation" }
      : undefined;
  }
  if (asksOffers) return getOfferReply(catalog, category, false, language);
  if (hasAny(tokens, ["shop", "browse", "catalog", "products"])) {
    const route = findRoute("shop");
    return route
      ? {
          text: localizedMessage(language, "all"),
          links: [routeLink(route)],
          intent: "navigation",
        }
      : undefined;
  }
  if (hasAny(tokens, ["home", "homepage"])) {
    const route = findRoute("home");
    return route
      ? { text: localizedMessage(language, "home"), links: [routeLink(route)], intent: "navigation" }
      : undefined;
  }
  return undefined;
}

function getFallback(
  tokens: readonly string[],
  catalog: readonly AssistantProduct[],
  language: ReplyLanguage,
): AssistantReply {
  const candidateRoutes = assistantRoutes
    .filter((route) => !route.id.includes("offers") && !route.id.includes("store"))
    .map((route) => ({ route, score: scoreKeywords(tokens, route.keywords) }))
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score)
    .slice(0, 2)
    .map(({ route }) => routeLink(route));
  return {
    text: catalog.length === 0
      ? localizedMessage(language, "catalogUnavailable")
      : localizedMessage(language, "fallback"),
    links: uniqueLinks([
      ...candidateRoutes,
      { label: "Browse all products", to: "/shop", variant: "secondary" },
      { label: "Browse offers", to: "/shop?offers=1", variant: "primary" },
      { label: "Contact support", to: "/contact", variant: "secondary" },
    ]),
    intent: "fallback",
    unmatched: true,
  };
}

function getAssistantResponseInternal(
  input: string,
  catalog: readonly AssistantProduct[],
  previousLinks: readonly AssistantActionLink[],
  preferredLanguage?: AssistantPreferredLanguage,
): AssistantReply {
  const normalized = normalize(input);
  const language = preferredLanguage || detectReplyLanguage(input);
  if (!normalized) {
    return {
      text: localizedMessage(language, "empty"),
      intent: "fallback",
    };
  }

  const tokens = tokenize(input);
  if (tokens.length > 0 && tokens.every((token) => greetingTokens.has(token))) {
    return {
      text: localizedMessage(language, "greeting"),
      intent: "greeting",
    };
  }

  if (/^(?:thanks|thank you|thank you so much|ধন্যবাদ|অনেক ধন্যবাদ|thanks a lot)$/u.test(normalized)) {
    return { text: localizedMessage(language, "thanks"), intent: "greeting" };
  }
  if (/^(?:bye|goodbye|see you|see you later|বিদায়|আবার দেখা হবে|আল্লাহ হাফেজ)$/u.test(normalized)) {
    return { text: localizedMessage(language, "goodbye"), intent: "greeting" };
  }
  if (/^(?:how are you|how are you doing|কেমন আছেন|কেমন আছো)$/u.test(normalized)) {
    return { text: localizedMessage(language, "howAreYou"), intent: "greeting" };
  }
  if (/^(?:what can you do|how can you help|কি করতে পারেন|কীভাবে সাহায্য করতে পারেন)$/u.test(normalized)) {
    return { text: localizedMessage(language, "capabilities"), intent: "greeting" };
  }

  const ordinalTokens = normalize(input).split(" ");
  const ordinal = ordinalTokens.find((token) =>
    [
      "first",
      "1st",
      "one",
      "second",
      "2nd",
      "two",
      "third",
      "3rd",
      "three",
      "prothom",
      "ditiyo",
      "tritiyo",
      "প্রথম",
      "প্রথমটা",
      "প্রথমটি",
      "দ্বিতীয়",
      "দ্বিতীয়",
      "দ্বিতীয়টা",
      "দ্বিতীয়টা",
      "তৃতীয়",
      "তৃতীয়",
      "তৃতীয়টা",
      "তৃতীয়টা",
    ].includes(token),
  );
  if (ordinal) {
    const position = [
      "first",
      "1st",
      "one",
      "prothom",
      "প্রথম",
      "প্রথমটা",
    ].includes(ordinal)
      ? 0
      : ["second", "2nd", "two", "ditiyo", "দ্বিতীয়", "দ্বিতীয়"].includes(
            ordinal,
          )
        ? 1
        : 2;
    const seenProductIds = new Set<string>();
    const productLinks = previousLinks.filter((link) => {
      const product = catalog.find((candidate) => link.to === candidate.url);
      if (!product || seenProductIds.has(product.id)) return false;
      seenProductIds.add(product.id);
      return true;
    });
    const selectedLink = productLinks[position];
    const selectedProduct = selectedLink
      ? catalog.find((product) => product.url === selectedLink.to)
      : undefined;
    if (selectedProduct) {
      return getProductReply([selectedProduct], catalog, language);
    }
    return {
      text: localizedMessage(language, "fallback"),
      links: uniqueLinks(productLinks.slice(0, 3)),
      intent: "fallback",
      unmatched: true,
    };
  }

  const exactProduct = catalog.find((product) =>
    [product.name, product.slug, product.sku].some(
      (value) => value && normalize(value) === normalized,
    ),
  );
  if (exactProduct) return getProductReply([exactProduct], catalog, language);
  if (normalized === "vip") {
    return {
      text: localizedMessage(language, "vip"),
      links: [
        { label: "Customer dashboard", to: "/dashboard", variant: "primary" },
        { label: "Contact support", to: "/contact", variant: "secondary" },
      ],
      intent: "navigation",
    };
  }

  const category = getCategory(input);
  const asksDiscount = hasSynonymGroup(tokens, 1);
  const asksBudget = hasSynonymGroup(tokens, 2) || getBudgetLimit(input) !== undefined;
  const categoryWords = new Set(
    category ? categoryAliases[category].flatMap((alias) => tokenize(alias)) : [],
  );
  const cheapestCategoryQuery =
    category &&
    hasSynonymGroup(tokens, 2) &&
    tokens.every(
      (token) =>
        categoryWords.has(token) ||
        ["cheap", "cheapest", "lowest", "kom", "কম", "dam", "দাম"].includes(token),
    );
  if (!asksDiscount && cheapestCategoryQuery) {
    return getOfferReply(catalog, category, true, language);
  }
  if (asksDiscount) {
    const asksCheapest = hasSynonymGroup(tokens, 2);
    const dailyDeal = /\bdaily deal drop\b/u.test(normalized);
    return getOfferReply(
      catalog,
      category,
      asksCheapest,
      language,
      dailyDeal ? 1 : 3,
    );
  }

  const navigation = getNavigationReply(input, tokens, catalog, language);
  if (navigation) return navigation;

  const faq: AssistantFaq | undefined = findBest(
    addCanonicalSynonyms(tokens),
    assistantFaqs,
  );
  if (faq) {
    return {
      text: localizedFaqAnswer(faq, language),
      links: faq.actionLink ? [faq.actionLink] : undefined,
      intent: "faq",
    };
  }

  if (/\bcompare\b/u.test(normalized)) {
    const comparison = getComparisonReply(input, catalog, language);
    if (comparison) return comparison;
  }

  if (asksBudget) {
    const budgetProducts = getBudgetProducts(input, tokens, catalog);
    if (budgetProducts.length > 0) {
      return getProductReply(budgetProducts, catalog, language);
    }
    const budget = getBudgetLimit(input);
    const budgetText =
      language === "bn"
        ? budget
          ? `৳${budget.toLocaleString("en-BD")} বাজেটের মধ্যে কোনো মিল থাকা পণ্য পেলাম না।`
          : "এই ক্যাটাগরিতে কম দামের পণ্য খুঁজে পাইনি।"
        : budget
          ? `I couldn't find matching products priced at or below BDT ${budget.toLocaleString("en-BD")}.`
          : "I couldn't find matching lower-priced products in the current catalog.";
    return {
      text: budgetText,
      links: [
        {
          label: category ? `Browse ${category} products` : "Browse all products",
          to: category ? `/${category}/shop` : "/shop",
          variant: "primary",
        },
      ],
      intent: "product",
      unmatched: true,
    };
  }

  if (category) {
    const categoryWords = new Set(
      categoryAliases[category].flatMap((alias) => tokenize(alias)),
    );
    if (tokens.every((token) => categoryWords.has(token))) {
      const categoryProducts = catalog
        .filter((product) => product.category === category)
        .sort((first, second) => {
          const availability = Number(second.inStock) - Number(first.inStock);
          if (availability !== 0) return availability;
          return (
            (first.discountedPrice ?? first.price) -
              (second.discountedPrice ?? second.price) ||
            compareNames(first.name, second.name)
          );
        })
        .slice(0, 3);
      if (categoryProducts.length > 0) {
        return getProductReply(categoryProducts, catalog, language);
      }
    }
  }

  const normalizedInput = normalize(input);
  const isProductInquiry = productInquiryMarkers.some((marker) =>
    normalizedInput.includes(normalize(marker)),
  );
  const categoryTokens = new Set(
    category ? categoryAliases[category].flatMap((alias) => tokenize(alias)) : [],
  );
  const searchTerms = tokenize(input)
    .filter(
      (token) =>
        !productInquiryMarkers.includes(token) &&
        !categoryTokens.has(token) &&
        ![
          "currently",
          "today",
          "tell",
          "list",
          "stock",
          "in",
          "right",
          "now",
          "purchase",
          "sell",
          "selling",
        ].includes(token) &&
        !["first", "one", "second", "two", "third", "three"].includes(token),
    )
    .join(" ");
  if (isProductInquiry && !searchTerms) {
    const availableProducts = catalog
      .filter(
        (product) => product.inStock && (!category || product.category === category),
      )
      .sort(
        (first, second) =>
          (first.discountedPrice ?? first.price) -
            (second.discountedPrice ?? second.price) ||
          compareNames(first.name, second.name),
      )
      .slice(0, 3);
    const shopLink: AssistantActionLink = {
      label: language === "bn" ? "সব পণ্য দেখুন" : "Browse all products",
      to: category ? `/${category}/shop` : "/shop",
      variant: "primary",
    };
    if (availableProducts.length === 0) {
      return {
        text: localizedMessage(language, "noAvailableProducts"),
        links: [shopLink],
        intent: "product",
        unmatched: true,
      };
    }

    const reply = getProductReply(availableProducts, catalog, language);
    return {
      ...reply,
      text: `${localizedMessage(language, "availableProducts")}\n${reply.text}`,
      links: uniqueLinks([...(reply.links || []), shopLink]),
    };
  }

  const productCandidates = productMatches(input, tokens, catalog);
  if (productCandidates.length > 0) {
    return getProductReply(
      productCandidates.map(({ product }) => product),
      catalog,
      language,
    );
  }

  if (hasSynonymGroup(tokens, 0)) {
    return {
      text: localizedMessage(language, "price"),
      links: [{ label: "Browse all products", to: "/shop", variant: "primary" }],
      intent: "product",
    };
  }

  if (isProductInquiry && searchTerms) {
    const gamingQuery =
      getCategory(input) === "gaming" ||
      /\b(game|games|gaming)\b/u.test(normalizedInput) ||
      /watch\s+dogs/u.test(normalizedInput);
    return {
      text: localizeProductNotFound(input, searchTerms),
      links: [
        {
          label: gamingQuery ? "Browse gaming products" : "Browse all products",
          to: gamingQuery ? "/gaming/shop" : "/shop",
          variant: "primary",
        },
      ],
      intent: "product",
      unmatched: true,
    };
  }

  return getFallback(tokens, catalog, language);
}

function localizeActionLabel(
  label: string,
  language: ReplyLanguage,
): string {
  const text: Record<
    ReplyLanguage,
    {
      view: string;
      add: string;
      shop: string;
      offers: string;
      cart: string;
      checkout: string;
      returns: string;
      support: string;
      track: string;
      orders: string;
      dashboard: string;
      home: string;
    }
  > = {
    en: { view: "View", add: "Add to cart", shop: "Browse products", offers: "Browse offers", cart: "Review cart", checkout: "Continue to checkout", returns: "Read return policy", support: "Contact support", track: "Track order", orders: "Your orders", dashboard: "Customer dashboard", home: "Home" },
    bn: { view: "দেখুন", add: "কার্টে যোগ করুন", shop: "পণ্য দেখুন", offers: "অফার দেখুন", cart: "কার্ট দেখুন", checkout: "চেকআউটে যান", returns: "রিটার্ন নীতি দেখুন", support: "সাপোর্টে যোগাযোগ", track: "অর্ডার ট্র্যাক করুন", orders: "আপনার অর্ডার", dashboard: "কাস্টমার ড্যাশবোর্ড", home: "হোম" },
    "bn-latn": { view: "Dekhun", add: "Cart-e jog korun", shop: "Product browse", offers: "Offer browse", cart: "Cart dekhun", checkout: "Checkout-e jan", returns: "Return policy dekhun", support: "Support-e jogajog", track: "Order track korun", orders: "Apnar order", dashboard: "Customer dashboard", home: "Home" },
    hi: { view: "देखें", add: "कार्ट में जोड़ें", shop: "उत्पाद देखें", offers: "ऑफ़र देखें", cart: "कार्ट देखें", checkout: "चेकआउट करें", returns: "रिटर्न नीति पढ़ें", support: "सहायता से संपर्क करें", track: "ऑर्डर ट्रैक करें", orders: "आपके ऑर्डर", dashboard: "ग्राहक डैशबोर्ड", home: "होम" },
    ar: { view: "عرض", add: "أضف إلى السلة", shop: "تصفح المنتجات", offers: "تصفح العروض", cart: "عرض السلة", checkout: "متابعة الدفع", returns: "سياسة الإرجاع", support: "تواصل مع الدعم", track: "تتبع الطلب", orders: "طلباتك", dashboard: "لوحة حسابك", home: "الرئيسية" },
    zh: { view: "查看", add: "加入购物车", shop: "浏览商品", offers: "浏览优惠", cart: "查看购物车", checkout: "继续结账", returns: "查看退货政策", support: "联系支持", track: "跟踪订单", orders: "我的订单", dashboard: "客户中心", home: "主页" },
    es: { view: "Ver", add: "Añadir al carrito", shop: "Ver productos", offers: "Ver ofertas", cart: "Ver carrito", checkout: "Continuar al pago", returns: "Leer política de devoluciones", support: "Contactar soporte", track: "Seguir pedido", orders: "Tus pedidos", dashboard: "Panel de cliente", home: "Inicio" },
    fr: { view: "Voir", add: "Ajouter au panier", shop: "Voir les produits", offers: "Voir les offres", cart: "Voir le panier", checkout: "Continuer le paiement", returns: "Lire la politique de retour", support: "Contacter l’assistance", track: "Suivre la commande", orders: "Vos commandes", dashboard: "Espace client", home: "Accueil" },
    pt: { view: "Ver", add: "Adicionar ao carrinho", shop: "Ver produtos", offers: "Ver ofertas", cart: "Ver carrinho", checkout: "Continuar para checkout", returns: "Ler política de devolução", support: "Contatar suporte", track: "Rastrear pedido", orders: "Seus pedidos", dashboard: "Área do cliente", home: "Início" },
    ru: { view: "Открыть", add: "Добавить в корзину", shop: "Все товары", offers: "Акции", cart: "Корзина", checkout: "Перейти к оформлению", returns: "Правила возврата", support: "Связаться с поддержкой", track: "Отследить заказ", orders: "Ваши заказы", dashboard: "Личный кабинет", home: "Главная" },
  };
  const words = text[language];
  const viewMatch = label.match(/^View (.+)$/);
  if (viewMatch) return `${words.view}: ${viewMatch[1]}`;
  const addMatch = label.match(/^Add (.+) to cart$/);
  if (addMatch) return `${words.add}: ${addMatch[1]}`;
  if (label === "Browse all products" || label === "Browse gaming products") return words.shop;
  if (/offer/i.test(label)) return words.offers;
  if (label === "Review cart") return words.cart;
  if (label === "Continue to checkout" || label === "Go to checkout") return words.checkout;
  if (label === "Read the return policy") return words.returns;
  if (label === "Contact support") return words.support;
  if (label === "Track order") return words.track;
  if (label === "Your orders") return words.orders;
  if (label === "Customer dashboard") return words.dashboard;
  if (label === "Home") return words.home;
  return label;
}

export function getAssistantResponse(input: string): AssistantReply;
export function getAssistantResponse(
  input: string,
  catalog: readonly AssistantProduct[],
  previousLinks?: readonly AssistantActionLink[],
  preferredLanguage?: AssistantPreferredLanguage,
): AssistantReply;
export function getAssistantResponse(
  input: string,
  catalog: readonly AssistantProduct[] = assistantProducts,
  previousLinks: readonly AssistantActionLink[] = [],
  preferredLanguage?: AssistantPreferredLanguage,
): AssistantReply {
  const reply = getAssistantResponseInternal(
    input,
    catalog,
    previousLinks,
    preferredLanguage,
  );
  const language = preferredLanguage || detectReplyLanguage(input);
  return {
    ...reply,
    links: reply.links?.map((link) => ({
      ...link,
      label: localizeActionLabel(link.label, language),
    })),
  };
}

export function getAssistantAutocomplete(
  input: string,
  catalog: readonly AssistantProduct[],
  preferredCategory?: AssistantCategory,
): AssistantProduct[] {
  const normalized = normalize(input);
  const tokens = tokenize(input);
  if (!normalized || tokens.length === 0) return [];
  return catalog
    .filter(
      (product) =>
        (!preferredCategory || product.category === preferredCategory) &&
        (normalize(product.name).includes(normalized) ||
          normalize(product.sku || "").includes(normalized) ||
          product.keywords.some((keyword) =>
            normalize(keyword).includes(normalized),
          )),
    )
    .sort((first, second) => {
      const firstScore = normalize(first.name).startsWith(normalized) ? 1 : 0;
      const secondScore = normalize(second.name).startsWith(normalized) ? 1 : 0;
      return (
        secondScore - firstScore ||
        Number(second.inStock) - Number(first.inStock) ||
        compareNames(first.name, second.name)
      );
    })
    .slice(0, 5);
}

export function getAssistantPromptSuggestions(
  input: string,
  language: AssistantPreferredLanguage,
): string[] {
  const query = normalize(input);
  if (query.length < 2) return [];

  const topics: Array<{ keywords: string[]; en: string[]; bn: string[] }> = [
    {
      keywords: ["deal", "offer", "discount", "অফার", "ছাড়"],
      en: ["Show current offers", "Find discounted gaming products"],
      bn: ["বর্তমান অফার দেখান", "ছাড়ে গেমিং পণ্য খুঁজুন"],
    },
    {
      keywords: ["coupon", "voucher", "কুপন", "ভাউচার"],
      en: ["Show active coupons", "Check coupons for my cart"],
      bn: ["চলতি কুপন দেখান", "আমার কার্টে কুপন মিলিয়ে দেখুন"],
    },
    {
      keywords: ["setup", "build", "সেটআপ", "পিসি বিল্ড"],
      en: ["Help me build a setup", "Suggest a gaming setup under BDT 10,000"],
      bn: ["আমার জন্য একটি সেটআপ সাজান", "১০,০০০ টাকার মধ্যে গেমিং সেটআপ সাজান"],
    },
    {
      keywords: ["return", "refund", "রিটার্ন", "ফেরত", "রিফান্ড"],
      en: ["Explain the return and refund policy", "Help me start a return"],
      bn: ["রিটার্ন ও রিফান্ড নীতি বুঝিয়ে বলুন", "রিটার্ন শুরু করতে সাহায্য করুন"],
    },
    {
      keywords: ["warranty", "ওয়ারেন্টি"],
      en: ["How does warranty coverage work?", "Help me check a product warranty"],
      bn: ["ওয়ারেন্টি কীভাবে কাজ করে?", "পণ্যের ওয়ারেন্টি জানতে সাহায্য করুন"],
    },
    {
      keywords: ["order", "track", "অর্ডার", "ট্র্যাক"],
      en: ["Track my order", "Show my order history"],
      bn: ["আমার অর্ডার ট্র্যাক করুন", "আমার অর্ডার হিস্ট্রি দেখান"],
    },
    {
      keywords: ["delivery", "shipping", "ডেলিভারি"],
      en: ["How much is delivery?", "When will my order arrive?"],
      bn: ["ডেলিভারি চার্জ কত?", "আমার অর্ডার কখন আসবে?"],
    },
    {
      keywords: ["payment", "পেমেন্ট"],
      en: ["Which payment methods are available?", "Take me to checkout"],
      bn: ["কোন পেমেন্ট পদ্ধতি আছে?", "চেকআউটে নিয়ে যান"],
    },
    {
      keywords: ["compare", "comparison", "তুলনা"],
      en: ["Compare two products for me", "What should I compare before buying?"],
      bn: ["দুটি পণ্যের তুলনা করুন", "কেনার আগে কোন বিষয়গুলো তুলনা করব?"],
    },
    {
      keywords: ["game", "gaming", "গেম", "গেমিং"],
      en: ["Recommend a gaming product for my budget", "Show gaming deals"],
      bn: ["আমার বাজেটে গেমিং পণ্য সাজেস্ট করুন", "গেমিং অফার দেখান"],
    },
  ];

  return topics
    .filter(({ keywords }) =>
      keywords.some((keyword) => {
        const normalizedKeyword = normalize(keyword);
        return (
          normalizedKeyword.startsWith(query) ||
          query.includes(normalizedKeyword) ||
          normalizedKeyword.includes(query)
        );
      }),
    )
    .flatMap((topic) => (language === "bn" ? topic.bn : topic.en))
    .slice(0, 3);
}
