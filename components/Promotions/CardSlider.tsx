"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CardSliderProps {
  children: ReactNode;
  dark: boolean;
}

export function CardSlider({ children, dark }: CardSliderProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = useCallback(() => {
    const element = scrollerRef.current;
    if (!element) return;
    setCanLeft(element.scrollLeft > 4);
    setCanRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const element = scrollerRef.current;
    if (!element) return;
    update();
    element.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      element.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scrollBy = (direction: -1 | 1) => {
    const element = scrollerRef.current;
    if (!element) return;
    element.scrollBy({ left: direction * Math.max(element.clientWidth * 0.8, 320), behavior: "smooth" });
  };

  const arrowClass = "absolute top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 active:scale-95";
  const arrowStyle = {
    backgroundColor: dark ? "rgba(0,0,0,0.65)" : "rgba(255,255,255,0.95)",
    borderColor: dark ? "rgba(255,255,255,0.2)" : "#d1d5db",
    color: dark ? "#ffffff" : "#111827",
  };

  return (
    <div className="group/slider relative">
      <div ref={scrollerRef} className="flex gap-4 overflow-x-auto scroll-smooth pb-2.5 pl-0 pr-7 pt-1 [scroll-snap-type:x_mandatory] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
      {canLeft && (
        <button type="button" aria-label="Scroll left" onClick={() => scrollBy(-1)} className={`${arrowClass} left-2 opacity-0 group-hover/slider:opacity-100`} style={arrowStyle}>
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {canRight && (
        <button type="button" aria-label="Scroll right" onClick={() => scrollBy(1)} className={`${arrowClass} right-2 opacity-0 group-hover/slider:opacity-100`} style={arrowStyle}>
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
