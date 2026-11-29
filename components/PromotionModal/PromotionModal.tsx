// components/PromotionModal.tsx
"use client";

import { useState, useEffect } from "react";
import { X, Copy, Check, Gift, Star, Zap } from "lucide-react";

interface PromotionModalProps {
  onClose: () => void;
}

export default function PromotionModal({ onClose }: PromotionModalProps) {
  const [copied, setCopied] = useState(false);
  const promoCode = "DARK20";
  const [timeLeft, setTimeLeft] = useState({
    hours: 47,
    minutes: 59,
    seconds: 59
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(promoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-black/90 via-black/80 to-gray-900/90 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative max-w-md w-full mx-auto animate-in fade-in zoom-in-95 duration-300">
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-3xl blur-xl opacity-30 animate-pulse" />

        <div className="relative bg-gradient-to-br from-gray-950 via-gray-900 to-black rounded-2xl border border-gray-800 shadow-2xl overflow-visible">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-gray-900/80 backdrop-blur-sm border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800 transition-all duration-200"
          >
            <X size={18} />
          </button>

          {/* বাকি ডিজাইন আগের মতোই থাকবে... */}
          {/* ... */}

          {/* CTA Button-এ handleClose এর বদলে সরাসরি onClose দিন */}
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-[length:200%_auto] hover:bg-right text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/25 flex items-center justify-center gap-2"
          >
            <span>Shop Now →</span>
          </button>
        </div>
      </div>
    </div>
  );
}