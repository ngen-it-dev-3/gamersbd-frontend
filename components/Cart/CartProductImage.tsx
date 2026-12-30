"use client";

import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "../../services/imageFallback";

export default function CartProductImage({
  src,
  alt,
}: {
  src: unknown;
  alt: string;
}) {
  const resolvedSrc = resolveImageSource(src);
  const [imageSrc, setImageSrc] = useState(resolvedSrc);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setImageSrc(resolvedSrc);
    setFallbackFailed(false);
  }, [resolvedSrc]);

  if (fallbackFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center"
      >
        <ShoppingBag className="h-8 w-8 text-slate-400 dark:text-gray-600" />
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (imageSrc !== NO_IMAGE_FALLBACK) {
          setImageSrc(NO_IMAGE_FALLBACK);
        } else {
          setFallbackFailed(true);
        }
      }}
      className="h-full w-full object-cover"
    />
  );
}
