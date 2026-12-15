"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  HelpCircle,
  Search,
  ChevronDown,
  MessageCircle,
  Mail,
  Phone,
  Headphones,
  BookOpen,
  Users,
  CreditCard,
  Truck,
  Package,
  RefreshCw,
  Shield,
  Gamepad,
  Clock,
  Sparkles,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import {
  FaFacebookF as Facebook,
  FaTwitter as Twitter,
  FaInstagram as Instagram,
  FaYoutube as Youtube,
} from "react-icons/fa";
import { faqService, FAQ, Category } from "../../services/faq.service";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import { usePublicSiteSettings } from "@/app/contexts/usePublicSiteSettings";
import { toast } from "react-hot-toast";
import Link from "next/link";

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

// FAQ Item Component
const FAQItem = ({
  faq,
  isOpen,
  onToggle,
  onHelpful,
  isDark,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
  onHelpful: (id: string, helpful: boolean) => Promise<void>;
  isDark: boolean;
}) => {
  const [helpful, setHelpful] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleHelpful = async (value: boolean) => {
    if (submitting) return;
    setSubmitting(true);
    setHelpful(value);
    await onHelpful(faq._id, value);
    setSubmitting(false);
  };

  return (
    <div
      style={{
        backgroundColor: isDark ? "#24262f" : "#ffffff",
        borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
      }}
      className="overflow-hidden rounded-xl border shadow-sm transition-all duration-300 hover:border-purple-500/60"
    >
      <button
        type="button"
        onClick={onToggle}
        className="group flex w-full items-center justify-between px-6 py-4 text-left"
      >
        <div className="flex-1">
          <h3
            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            className="pr-8 text-lg font-semibold transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
          >
            {faq.question}
          </h3>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-300 dark:text-gray-400 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-6 pb-5">
          <div className="border-t border-slate-200 pt-4 dark:border-gray-800">
            <p
              style={{ color: isDark ? "#cbd5e1" : "#334155" }}
              className="mb-4 whitespace-pre-wrap leading-relaxed"
            >
              {faq.answer}
            </p>

            {/* Related Links */}
            {faq.related && faq.related.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-sm text-slate-500 dark:text-gray-400">
                  Related Questions:
                </p>
                <div className="flex flex-wrap gap-2">
                  {faq.related.map((related) => (
                    <button
                      type="button"
                      key={related._id}
                      className="text-sm text-purple-600 underline decoration-purple-500/30 transition-all hover:text-purple-700 hover:decoration-purple-500 dark:text-purple-400 dark:hover:text-purple-300"
                    >
                      {related.question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Helpful Section */}
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-gray-800">
              <p className="text-sm text-slate-500 dark:text-gray-400">
                Was this helpful?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleHelpful(true)}
                  disabled={submitting}
                  aria-label="Mark answer as helpful"
                  className={`rounded-lg p-2 transition-all ${
                    helpful === true
                      ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-white/5"
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleHelpful(false)}
                  disabled={submitting}
                  aria-label="Mark answer as not helpful"
                  className={`rounded-lg p-2 transition-all ${
                    helpful === false
                      ? "bg-rose-500/20 text-rose-600 dark:text-red-400"
                      : "text-slate-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-white/5"
                  }`}
                >
                  <ThumbsDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Category Card Component
const CategoryCard = ({
  category,
  selected,
  onClick,
  count,
  isDark,
}: {
  category: { id: string; name: string; icon: React.ComponentType<{ className?: string }> };
  selected: boolean;
  onClick: () => void;
  count: number;
  isDark: boolean;
}) => {
  const Icon = category.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      style={
        selected
          ? undefined
          : {
              backgroundColor: isDark ? "#1c1e26" : "#f8fafc",
              borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)",
            }
      }
      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 transition-all duration-200 ${
        selected
          ? "border-purple-500 bg-purple-600 text-white shadow-sm"
          : "text-slate-700 hover:border-purple-500/50 hover:text-purple-600 dark:text-gray-300 dark:hover:text-purple-400"
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className="flex-1 text-left text-sm font-medium">
        {category.name}
      </span>
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
          selected
            ? "bg-white/20 text-white"
            : "bg-slate-200/80 text-slate-600 dark:bg-[#14151a] dark:text-gray-400"
        }`}
      >
        {count}
      </span>
    </button>
  );
};

// Search Component
const SearchBar = ({
  onSearch,
  isDark,
}: {
  onSearch: (query: string) => void;
  isDark: boolean;
}) => {
  const [query, setQuery] = useState("");

  return (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
      <input
        type="text"
        placeholder="Search for answers..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onSearch(e.target.value);
        }}
        style={{
          backgroundColor: isDark ? "#24262f" : "#ffffff",
          borderColor: isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.14)",
          color: isDark ? "#ffffff" : "#0f172a",
        }}
        className="w-full rounded-xl border py-4 pl-12 pr-10 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 dark:placeholder:text-gray-500"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            onSearch("");
          }}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-slate-400 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white"
        >
          ×
        </button>
      )}
    </div>
  );
};

// Contact Card Component
const ContactCard = ({
  icon: Icon,
  title,
  description,
  action,
  link,
  onClick,
  isDark,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action: string;
  link?: string;
  onClick?: () => void;
  isDark: boolean;
}) => {
  const content = (
    <div className="flex items-start gap-4">
      <div className="rounded-xl bg-gradient-to-br from-purple-600/15 to-indigo-600/15 p-3 transition-transform duration-300 group-hover:scale-110">
        <Icon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
      </div>
      <div className="flex-1">
        <h3
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
          className="mb-1 text-lg font-semibold"
        >
          {title}
        </h3>
        <p className="mb-3 text-sm text-slate-600 dark:text-gray-400">
          {description}
        </p>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-purple-600 transition-all group-hover:gap-2 dark:text-purple-400">
          {action}
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  );

  const className =
    "group rounded-xl border p-6 text-left shadow-sm transition-all duration-300 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/5";

  const style: React.CSSProperties = {
    backgroundColor: isDark ? "#24262f" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
  };

  return onClick ? (
    <button type="button" onClick={onClick} style={style} className={className}>
      {content}
    </button>
  ) : (
    <a href={link} style={style} className={className}>
      {content}
    </a>
  );
};

// Quick Help Component
const QuickHelp = ({ isDark }: { isDark: boolean }) => (
  <div
    style={{
      background: isDark
        ? "linear-gradient(135deg, rgba(147, 51, 234, 0.20) 0%, rgba(79, 70, 229, 0.20) 100%)"
        : "linear-gradient(135deg, rgba(147, 51, 234, 0.10) 0%, rgba(79, 70, 229, 0.10) 100%)",
      borderColor: isDark
        ? "rgba(168, 85, 247, 0.35)"
        : "rgba(147, 51, 234, 0.25)",
    }}
    className="relative overflow-hidden rounded-2xl border p-8 shadow-sm"
  >
    <div className="relative z-10">
      <div className="mb-3 flex items-center gap-2">
        <MessageCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
        <h3
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
          className="text-xl font-bold"
        >
          Still have questions?
        </h3>
      </div>
      <p
        style={{ color: isDark ? "#cbd5e1" : "#334155" }}
        className="mb-6 max-w-2xl"
      >
        Can&apos;t find what you&apos;re looking for? Our support team is here to
        help 24/7.
      </p>
      <Link
        href="/contact"
        className="inline-flex transform items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 font-medium text-white shadow-sm transition-all duration-300 hover:scale-105 hover:from-purple-700 hover:to-indigo-700"
      >
        Contact Support
      </Link>
    </div>
  </div>
);

// Popular Topics Component
const PopularTopics = ({
  isDark,
  onSelectTopic,
}: {
  isDark: boolean;
  onSelectTopic: (query: string) => void;
}) => {
  const topics = [
    { icon: Truck, label: "Shipping Info", search: "shipping" },
    { icon: RefreshCw, label: "Returns", search: "return" },
    { icon: CreditCard, label: "Payments", search: "payment" },
    { icon: Gamepad, label: "Digital Games", search: "game" },
    { icon: Users, label: "Account", search: "account" },
    { icon: Shield, label: "Security", search: "security" },
  ];

  return (
    <div
      style={{
        backgroundColor: isDark ? "#24262f" : "#ffffff",
        borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
      }}
      className="rounded-2xl border p-6 shadow-sm"
    >
      <h3
        style={{ color: isDark ? "#ffffff" : "#0f172a" }}
        className="mb-4 text-lg font-semibold"
      >
        Popular Topics
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {topics.map((topic) => {
          const Icon = topic.icon;
          return (
            <button
              type="button"
              key={topic.label}
              onClick={() => onSelectTopic(topic.search)}
              style={{
                backgroundColor: isDark ? "#1a1c23" : "#f8fafc",
                borderColor: isDark
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(15,23,42,0.08)",
              }}
              className="group flex items-center gap-2 rounded-xl border p-3 transition-all hover:border-purple-500/50"
            >
              <Icon className="h-4 w-4 shrink-0 text-purple-600 transition-transform group-hover:scale-110 dark:text-purple-400" />
              <span
                style={{ color: isDark ? "#e2e8f0" : "#334155" }}
                className="text-sm transition-colors group-hover:text-purple-600 dark:group-hover:text-white"
              >
                {topic.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Main Component
const FAQPage = () => {
  const isDark = useResolvedDarkMode();
  const pathname = usePathname();
  const storefrontTheme = getStorefrontTheme(pathname);
  const { settings } = usePublicSiteSettings();

  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaqs, setOpenFaqs] = useState<string[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const supportEmail =
    settings?.contactEmail?.trim() || "support@gamersbd.com";
  const supportPhone =
    settings?.contactPhone?.trim() || "+88 02 91100348";

  const categoryConfig = [
    { id: "all", name: "All Questions", icon: HelpCircle },
    { id: "orders", name: "Orders & Shipping", icon: Package },
    { id: "payment", name: "Payment & Billing", icon: CreditCard },
    { id: "returns", name: "Returns & Refunds", icon: RefreshCw },
    { id: "account", name: "Account Management", icon: Users },
    { id: "games", name: "Games & Digital", icon: Gamepad },
    { id: "technical", name: "Technical Support", icon: Headphones },
  ];

  const fetchFAQs = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (selectedCategory !== "all") params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const { data, categories: catData } = await faqService.getAllFAQs(
        params,
        abortController.signal,
      );
      setFaqs(data);
      setCategories(catData);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
      console.error("Error fetching FAQs:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      void fetchFAQs();
    }, 500);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchFAQs]);

  const toggleFaq = (id: string) => {
    setOpenFaqs((prev) =>
      prev.includes(id) ? prev.filter((faqId) => faqId !== id) : [...prev, id],
    );
  };

  const handleHelpful = async (id: string, helpful: boolean) => {
    try {
      await faqService.markHelpful(id, helpful);
    } catch (error) {
      console.error("Error marking helpful:", error);
      toast.error("Could not save your feedback. Please try again.");
    }
  };

  const copySupportPhone = async () => {
    try {
      await navigator.clipboard.writeText(supportPhone.replace(/\s+/g, ""));
      toast.success("Support phone number copied");
    } catch (error) {
      console.error("Could not copy support phone number:", error);
      toast.error("Could not copy the phone number");
    }
  };

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === "all") return faqs.length;
    const cat = categories.find((c) => c._id === categoryId);
    return cat?.count || 0;
  };

  const popularFaqs = faqs.filter((faq) => faq.popular);

  const pageStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#121318" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
    ["--storefront-accent" as string]: storefrontTheme.accent,
  };

  const surfaceCardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262f" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
  };

  if (loading && faqs.length === 0) {
    return (
      <div
        style={pageStyle}
        className="flex min-h-screen items-center justify-center transition-colors duration-300"
      >
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-purple-600 border-t-transparent" />
          <p className="text-slate-500 dark:text-gray-400">Loading FAQs...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={pageStyle}
      className="min-h-screen transition-colors duration-300"
    >
      {/* Hero Section */}
      <div
        style={{
          background: isDark
            ? "linear-gradient(180deg, rgba(124, 58, 237, 0.14) 0%, #121318 100%)"
            : "linear-gradient(180deg, rgba(124, 58, 237, 0.10) 0%, #f8fafc 100%)",
          borderColor: isDark
            ? "rgba(255,255,255,0.08)"
            : "rgba(15,23,42,0.08)",
        }}
        className="relative overflow-hidden border-b py-16 sm:py-20"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-40 -top-40 h-80 w-80 animate-pulse rounded-full bg-purple-600/15 blur-3xl dark:bg-purple-600/20" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 animate-pulse rounded-full bg-indigo-600/15 blur-3xl dark:bg-indigo-600/20" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div
              style={{
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.85)",
                borderColor: isDark
                  ? "rgba(255,255,255,0.12)"
                  : "rgba(15,23,42,0.10)",
              }}
              className="mb-6 inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 backdrop-blur-sm"
            >
              <HelpCircle className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                Help Center
              </span>
            </div>

            <h1
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl"
            >
              Frequently Asked{" "}
              <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-indigo-400">
                Questions
              </span>
            </h1>

            <p
              style={{ color: isDark ? "#cbd5e1" : "#475569" }}
              className="mx-auto mb-8 max-w-2xl text-lg sm:text-xl"
            >
              Find answers to common questions about orders, payments, returns,
              and more.
            </p>

            <div className="mx-auto max-w-2xl">
              <SearchBar onSearch={setSearchQuery} isDark={isDark} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Categories */}
              <div
                style={surfaceCardStyle}
                className="rounded-2xl border p-6 shadow-sm"
              >
                <h3
                  style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                  className="mb-4 text-lg font-semibold"
                >
                  Categories
                </h3>
                <div className="space-y-2">
                  {categoryConfig.map((category) => (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      selected={selectedCategory === category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      count={getCategoryCount(category.id)}
                      isDark={isDark}
                    />
                  ))}
                </div>
              </div>

              {/* Popular Topics */}
              <PopularTopics
                isDark={isDark}
                onSelectTopic={(q) => setSearchQuery(q)}
              />

              {/* Quick Stats */}
              <div
                style={surfaceCardStyle}
                className="rounded-2xl border p-6 shadow-sm"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3
                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    className="text-lg font-semibold"
                  >
                    Response Time
                  </h3>
                  <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Live Chat
                    </p>
                    <p
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                      className="font-medium"
                    >
                      &lt; 2 minutes
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Email Support
                    </p>
                    <p
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                      className="font-medium"
                    >
                      &lt; 4 hours
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Phone Support
                    </p>
                    <p
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                      className="font-medium"
                    >
                      &lt; 5 minutes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Content */}
          <div className="space-y-8 lg:col-span-3">
            {/* Popular FAQs Section */}
            {!searchQuery &&
              selectedCategory === "all" &&
              popularFaqs.length > 0 && (
                <div
                  style={surfaceCardStyle}
                  className="rounded-2xl border p-6 shadow-sm"
                >
                  <div className="mb-6 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    <h2
                      style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                      className="text-xl font-bold"
                    >
                      Popular Questions
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {popularFaqs.slice(0, 6).map((faq) => (
                      <button
                        type="button"
                        key={faq._id}
                        onClick={() => {
                          if (!openFaqs.includes(faq._id)) {
                            toggleFaq(faq._id);
                          }
                          document
                            .getElementById(`faq-${faq._id}`)
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            });
                        }}
                        style={{
                          backgroundColor: isDark ? "#1a1c23" : "#f8fafc",
                          borderColor: isDark
                            ? "rgba(255,255,255,0.08)"
                            : "rgba(15,23,42,0.08)",
                        }}
                        className="group rounded-xl border p-4 text-left transition-all hover:border-purple-500/50"
                      >
                        <p
                          style={{ color: isDark ? "#f1f5f9" : "#1e293b" }}
                          className="line-clamp-2 transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
                        >
                          {faq.question}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* FAQ List */}
            <div className="space-y-4">
              {faqs.length > 0 ? (
                faqs.map((faq) => (
                  <div key={faq._id} id={`faq-${faq._id}`}>
                    <FAQItem
                      faq={faq}
                      isOpen={openFaqs.includes(faq._id)}
                      onToggle={() => toggleFaq(faq._id)}
                      onHelpful={handleHelpful}
                      isDark={isDark}
                    />
                  </div>
                ))
              ) : (
                <div
                  style={surfaceCardStyle}
                  className="rounded-2xl border p-12 text-center shadow-sm"
                >
                  <Search className="mx-auto mb-4 h-16 w-16 text-slate-300 dark:text-gray-600" />
                  <h3
                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    className="mb-2 text-xl font-semibold"
                  >
                    No results found
                  </h3>
                  <p className="mb-4 text-slate-500 dark:text-gray-400">
                    Try different keywords or browse categories
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                    }}
                    className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-white transition-all hover:from-purple-700 hover:to-indigo-700"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>

            {/* Contact Options */}
            <div className="grid gap-4 md:grid-cols-3">
              <ContactCard
                icon={MessageCircle}
                title="Live Chat"
                description="Chat with our support team"
                action="Start Chat"
                link="/contact"
                isDark={isDark}
              />
              <ContactCard
                icon={Mail}
                title="Email Support"
                description="Get a reply within 4 hours"
                action="Send Email"
                link={`mailto:${supportEmail}`}
                isDark={isDark}
              />
              <ContactCard
                icon={Phone}
                title="Phone Support"
                description={`Copy our support number: ${supportPhone}`}
                action="Copy Number"
                onClick={() => void copySupportPhone()}
                isDark={isDark}
              />
            </div>

            {/* Quick Help Section */}
            <QuickHelp isDark={isDark} />
          </div>
        </div>
      </div>

      {/* Still Need Help Section */}
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div
          style={{
            background: isDark
              ? "linear-gradient(135deg, #24262f 0%, #1b1d24 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)",
            borderColor: isDark
              ? "rgba(255,255,255,0.10)"
              : "rgba(15,23,42,0.10)",
          }}
          className="relative overflow-hidden rounded-3xl border p-8 shadow-sm sm:p-12"
        >
          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-purple-600/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-indigo-600/10 blur-3xl" />

          <div className="relative z-10 text-center">
            <h2
              style={{ color: isDark ? "#ffffff" : "#0f172a" }}
              className="mb-4 text-3xl font-bold"
            >
              Still Need Help?
            </h2>
            <p
              style={{ color: isDark ? "#cbd5e1" : "#475569" }}
              className="mx-auto mb-8 max-w-2xl text-lg"
            >
              Our support team is available 24/7 to assist you with any
              questions or concerns.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/contact"
                className="flex transform items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-4 font-medium text-white transition-all duration-300 hover:scale-105 hover:from-purple-700 hover:to-indigo-700"
              >
                <Headphones className="h-5 w-5" />
                Contact Support
              </Link>
              <Link
                href="/news"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-8 py-4 font-medium text-slate-700 transition-all duration-300 hover:border-purple-500 hover:text-purple-600 dark:border-gray-700 dark:text-gray-300 dark:hover:text-white"
              >
                <BookOpen className="h-5 w-5" />
                Browse Guides
              </Link>
            </div>

            {/* Social Links */}
            <div className="mt-8 flex justify-center gap-4">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  style={{
                    backgroundColor: isDark ? "#15171d" : "#f8fafc",
                    borderColor: isDark
                      ? "rgba(255,255,255,0.10)"
                      : "rgba(15,23,42,0.10)",
                  }}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border text-slate-600 transition-all duration-300 hover:scale-110 hover:bg-purple-600 hover:text-white dark:text-gray-400"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;