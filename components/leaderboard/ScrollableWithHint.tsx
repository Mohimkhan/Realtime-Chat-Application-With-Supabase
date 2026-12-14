"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function ScrollableWithHint({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const checkScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const hasMoreBelow = el.scrollTop + el.clientHeight < el.scrollHeight - 12;
    setCanScrollDown(hasMoreBelow);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(() => checkScroll());
    observer.observe(el);
    window.addEventListener("resize", checkScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  const scrollDownStep = () => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollBy({ top: 340, behavior: "smooth" });
  };

  return (
    <div className={cn("relative flex-1 min-h-0 flex flex-col", className)}>
      <div
        ref={containerRef}
        onScroll={checkScroll}
        className="flex-1 overflow-y-auto no-scrollbar"
      >
        {children}
      </div>

      {canScrollDown && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background via-background/70 to-transparent flex items-end justify-center pb-2">
          <button
            type="button"
            onClick={scrollDownStep}
            aria-label="Scroll down for more"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border bg-card/90 backdrop-blur-sm px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm hover:text-foreground transition-colors"
          >
            <span>More below</span>
            <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
          </button>
        </div>
      )}
    </div>
  );
}
