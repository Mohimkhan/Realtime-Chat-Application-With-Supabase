/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";

const FALLBACK_IMAGES = [
  "/profile/user-1.jpg",
  "/profile/user-2.webp",
  "/profile/user-3.jpg",
];

const RANK_WHEEL_GRADIENTS: Record<number, string> = {
  1: "conic-gradient(from 0deg, #3cfb5a, #ffffff, #16a34a, #ffffff, #3cfb5a)",
  2: "conic-gradient(from 0deg, #3b82f6, #ffffff, #60a5fa, #ffffff, #3b82f6)",
  3: "conic-gradient(from 0deg, #eab308, #ffffff, #facc15, #ffffff, #eab308)",
};

function getDeterministicFallback(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}

export function UserAvatar({
  name,
  imageUrl,
  rank,
  className = "w-11 h-11",
}: {
  name: string;
  imageUrl: string | null;
  rank?: number;
  className?: string;
}) {
  const [hasError, setHasError] = useState(false);

  const fallbackSrc = getDeterministicFallback(name || "user");
  const resolvedSrc = !imageUrl || hasError ? fallbackSrc : imageUrl;
  const wheelGradient = rank ? RANK_WHEEL_GRADIENTS[rank] : undefined;

  if (wheelGradient) {
    return (
      <div
        className={cn(
          "relative rounded-full p-[2.5px] overflow-hidden shrink-0",
          className,
        )}
      >
        <div
          aria-hidden="true"
          style={{ background: wheelGradient }}
          className="pointer-events-none absolute left-1/2 top-1/2 w-[200%] aspect-square animate-rank-wheel"
        />
        <img
          src={resolvedSrc}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => {
            if (!hasError) {
              setHasError(true);
            }
          }}
          className="relative w-full h-full rounded-full object-cover bg-muted"
        />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!hasError) {
          setHasError(true);
        }
      }}
      className={cn(
        "rounded-full object-cover border border-border shrink-0 bg-muted",
        className,
      )}
    />
  );
}
