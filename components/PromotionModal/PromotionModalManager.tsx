"use client";

import { useState, useEffect } from "react";
import PromotionModal from "./PromotionModal";

export default function Home() {
  const [showPromo, setShowPromo] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem("promotionModalLastShown");
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;

    // যদি আগে কখনো না দেখানো হয় অথবা ২৪ ঘণ্টা পার হয়ে যায়
    if (!lastShown || now - parseInt(lastShown, 10) >= twentyFourHours) {
      setShowPromo(true);
      // মোডাল দেখানোর সাথে সাথেই বর্তমান সময় সেভ করে রাখুন
      localStorage.setItem("promotionModalLastShown", now.toString());
    }
  }, []);

  return (
    <main>
      {/* আপনার পেজের অন্যান্য কন্টেন্ট */}

      {showPromo && (
        <PromotionModal onClose={() => setShowPromo(false)} />
      )}
    </main>
  );
}