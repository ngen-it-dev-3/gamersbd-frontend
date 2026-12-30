"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { X, Clock, ChevronRight, TrendingUp, Eye, Sparkles } from "lucide-react";
import { formatTaka } from "@/services/promotionService";
import CartProductImage from "@/components/Cart/CartProductImage";

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  discount?: number;
  href?: string;
}

interface ProductNotificationToastProps {
  products?: Product[];
  displayDuration?: number; // Milliseconds per card
  cardsPerCycle?: number;
  position?: "left" | "right";
  initialDelay?: number; // Milliseconds before starting
  cooldownHours?: number; // Default 24 hours (0 to disable cooldown)
  onSelectProduct?: (product: Product) => void;
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Gaming Mouse Pro",
    price: 49.99,
    image: "https://picsum.photos/id/1/100/100",
    category: "Gaming",
    discount: 20,
  },
  {
    id: "2",
    name: "Mechanical Keyboard",
    price: 89.99,
    image: "https://picsum.photos/id/2/100/100",
    category: "Accessories",
    discount: 15,
  },
  {
    id: "3",
    name: "4K Gaming Monitor",
    price: 299.99,
    image: "https://picsum.photos/id/3/100/100",
    category: "Displays",
    discount: 10,
  },
  {
    id: "4",
    name: "Wireless Headset",
    price: 79.99,
    image: "https://picsum.photos/id/4/100/100",
    category: "Audio",
    discount: 25,
  },
];

const STORAGE_KEY = "productToastLastShown";

export function ProductNotificationToast({
  products,
  displayDuration = 3500,
  cardsPerCycle = 4,
  position = "right",
  initialDelay = 3000,
  cooldownHours = 24,
  onSelectProduct,
}: ProductNotificationToastProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const cycleProducts = useMemo(() => {
    const source = products && products.length > 0 ? products : DEFAULT_PRODUCTS;
    return source.slice(0, Math.max(1, cardsPerCycle));
  }, [products, cardsPerCycle]);

  const rafRef = useRef<number | null>(null);
  const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const elapsedRef = useRef<number>(0);
  const lastTickRef = useRef<number>(0);
  const indexRef = useRef<number>(0);
  const isHoveringRef = useRef<boolean>(false);
  const isTransitioningRef = useRef<boolean>(false);
  const isActiveRef = useRef<boolean>(false);

  useEffect(() => {
    isHoveringRef.current = isHovering;
    if (isVisible && !isTransitioningRef.current) {
      lastTickRef.current = performance.now();
    }
  }, [isHovering, isVisible]);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (exitTimeoutRef.current) {
      clearTimeout(exitTimeoutRef.current);
      exitTimeoutRef.current = null;
    }
    if (startTimeoutRef.current) {
      clearTimeout(startTimeoutRef.current);
      startTimeoutRef.current = null;
    }
  }, []);

  const finishSequence = useCallback(() => {
    isActiveRef.current = false;
    isTransitioningRef.current = true;
    setIsExiting(true);

    exitTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      setIsExiting(false);
      setProgress(0);
      isTransitioningRef.current = false;
    }, 300);
  }, []);

  const stepRef = useRef<(now: number) => void>(() => { });

  const goToNextCard = useCallback(() => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const nextIndex = indexRef.current + 1;
    if (nextIndex >= cycleProducts.length) {
      finishSequence();
      return;
    }

    setIsExiting(true);
    exitTimeoutRef.current = setTimeout(() => {
      indexRef.current = nextIndex;
      elapsedRef.current = 0;
      lastTickRef.current = performance.now();

      setCurrentCardIndex(nextIndex);
      setProgress(0);
      setIsExiting(false);
      isTransitioningRef.current = false;

      if (isActiveRef.current) {
        rafRef.current = requestAnimationFrame(stepRef.current);
      }
    }, 250);
  }, [cycleProducts.length, finishSequence]);

  useEffect(() => {
    stepRef.current = (now: number) => {
      if (!isActiveRef.current || isTransitioningRef.current) return;

      if (!lastTickRef.current) {
        lastTickRef.current = now;
      }

      if (!isHoveringRef.current) {
        const delta = now - lastTickRef.current;
        elapsedRef.current += delta;
        const pct = Math.min((elapsedRef.current / displayDuration) * 100, 100);
        setProgress(pct);

        if (pct >= 100) {
          goToNextCard();
          return;
        }
      }

      lastTickRef.current = now;
      rafRef.current = requestAnimationFrame(stepRef.current);
    };
  }, [displayDuration, goToNextCard]);

  useEffect(() => {
    if (cycleProducts.length === 0) return;

    if (cooldownHours > 0) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const lastShown = parseInt(raw, 10);
          const cooldownMs = cooldownHours * 60 * 60 * 1000;
          if (!Number.isNaN(lastShown) && Date.now() - lastShown < cooldownMs) {
            return;
          }
        }
      } catch {
        // Ignore storage errors (private mode / restricted context)
      }
    }

    startTimeoutRef.current = setTimeout(() => {
      if (cooldownHours > 0) {
        try {
          localStorage.setItem(STORAGE_KEY, Date.now().toString());
        } catch {
          // Ignore storage errors
        }
      }

      indexRef.current = 0;
      elapsedRef.current = 0;
      lastTickRef.current = performance.now();
      isActiveRef.current = true;
      isTransitioningRef.current = false;

      setCurrentCardIndex(0);
      setProgress(0);
      setIsExiting(false);
      setIsHovering(false);
      setIsVisible(true);

      rafRef.current = requestAnimationFrame(stepRef.current);
    }, initialDelay);

    return () => {
      isActiveRef.current = false;
      clearTimers();
    };
  }, [cycleProducts.length, initialDelay, cooldownHours, clearTimers]);

  const handleCloseCard = () => {
    goToNextCard();
  };

  const handleViewDeal = () => {
    const product = cycleProducts[currentCardIndex];
    if (product && onSelectProduct) {
      onSelectProduct(product);
    }
  };

  const currentProduct = cycleProducts[currentCardIndex];
  if (!isVisible || !currentProduct) return null;

  const hasDiscount =
    typeof currentProduct.discount === "number" && currentProduct.discount > 0;
  const discountedPrice = hasDiscount
    ? currentProduct.price * (1 - currentProduct.discount! / 100)
    : null;

  const isLeft = position === "left";

  return (
    <>
      <style jsx global>{`
        @keyframes slide-in-right-modern {
          0% {
            opacity: 0;
            transform: translateX(100%) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes slide-in-left-modern {
          0% {
            opacity: 0;
            transform: translateX(-100%) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        @keyframes slide-out-right-modern {
          0% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateX(100%) scale(0.92);
          }
        }

        @keyframes slide-out-left-modern {
          0% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateX(-100%) scale(0.92);
          }
        }

        @keyframes shimmer-card {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        .animate-slide-in-right {
          animation: slide-in-right-modern 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .animate-slide-in-left {
          animation: slide-in-left-modern 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .animate-slide-out-right {
          animation: slide-out-right-modern 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .animate-slide-out-left {
          animation: slide-out-left-modern 0.25s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        .card-shimmer {
          background: linear-gradient(
            90deg,
            transparent,
            rgba(249, 115, 22, 0.06),
            transparent
          );
          background-size: 200% 100%;
          animation: shimmer-card 3s infinite;
        }
      `}</style>

      <div
        role="status"
        aria-live="polite"
        className={`fixed z-[9999] bottom-6 ${isLeft ? "left-6" : "right-6"}`}
      >
        <div
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className={`relative w-[320px] max-w-[calc(100vw-2rem)] sm:w-[340px] ${isExiting
              ? isLeft
                ? "animate-slide-out-left"
                : "animate-slide-out-right"
              : isLeft
                ? "animate-slide-in-left"
                : "animate-slide-in-right"
            }`}
        >
          <div className="relative bg-gradient-to-br from-[#0a0a0a] to-[#111111] rounded-2xl border border-white/10 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.65)] overflow-hidden backdrop-blur-sm">
            {/* Shimmer Overlay */}
            <div className="absolute inset-0 card-shimmer pointer-events-none" />

            {/* Top Progress Bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-amber-400 relative"
                style={{ width: `${progress}%` }}
              >
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-orange-400 rounded-full blur-[2px]" />
              </div>
            </div>

            {/* Dismiss Current Card Button */}
            <button
              type="button"
              onClick={handleCloseCard}
              aria-label="Dismiss notification"
              className="absolute top-3.5 right-3.5 p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors z-10"
            >
              <X size={15} />
            </button>

            {/* Body */}
            <div className="p-4 pt-5">
              <div className="flex gap-3">
                {/* Thumbnail */}
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-white/10 to-white/5 p-[1px]">
                    <div className="w-full h-full rounded-xl overflow-hidden bg-gray-900">
                      <CartProductImage
                        src={currentProduct.image}
                        alt={currentProduct.name}
                      />
                    </div>
                  </div>

                  {hasDiscount && (
                    <span className="absolute -top-2 -right-2 bg-gradient-to-br from-orange-500 to-orange-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-md">
                      -{currentProduct.discount}%
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 text-[9px] font-black text-orange-400 uppercase tracking-wider">
                      <TrendingUp size={10} />
                      {currentProduct.category}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-gray-700" />
                    <span className="inline-flex items-center gap-1 text-[9px] text-gray-500 font-medium">
                      <Eye size={9} />
                      Trending
                    </span>
                  </div>

                  <h4 className="text-white font-bold text-sm truncate mb-1.5">
                    {currentProduct.name}
                  </h4>

                  <div className="flex items-baseline gap-2">
                    {discountedPrice ? (
                      <>
                        <span className="text-base font-black text-white">
                          {formatTaka(discountedPrice)}
                        </span>
                        <span className="text-[10px] text-gray-500 line-through">
                          {formatTaka(currentProduct.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-base font-black text-white">
                        {formatTaka(currentProduct.price)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[9px] text-gray-400 font-medium">
                      {isHovering ? "Paused on hover" : "In Stock"}
                    </span>
                    <Sparkles size={10} className="text-orange-400 ml-0.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 flex justify-between items-center border-t border-white/5 bg-white/[0.03]">
              <div className="flex items-center gap-1.5">
                <Clock size={12} className="text-orange-400" />
                <span className="text-[10px] text-gray-400 font-mono font-bold tracking-wider">
                  {String(currentCardIndex + 1).padStart(2, "0")}/
                  {String(cycleProducts.length).padStart(2, "0")}
                </span>
              </div>

              <button
                type="button"
                onClick={handleViewDeal}
                className="group relative text-[10px] font-black text-orange-400 hover:text-orange-300 uppercase flex items-center gap-1 transition-all"
              >
                <span>View Deal</span>
                <ChevronRight
                  size={12}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}