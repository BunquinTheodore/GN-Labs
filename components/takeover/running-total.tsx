"use client";

import { useEffect, useRef, useState } from "react";

/** The first price waits until the box has scrolled into view; the whole count stays under a second. */
const FIRST_MS = 420;
const STEP_MS = 140;

const amount = (price: string) => Number(price.replace(/\D/g, ""));

/**
 * The total of the prices listed above it. When it scrolls into view it adds them up once, one price per tick.
 * The real total stays in the page the whole time, for screen readers, search and print.
 */
export function RunningTotal({ prices, total }: { prices: string[]; total: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [soFar, setSoFar] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const add = (sum: number, next: number) => {
        // The last price brings it to the total, which takes over.
        if (next === prices.length) return setSoFar(null);
        setSoFar(`₱${sum.toLocaleString("en-US")}`);
        timer = setTimeout(add, next === 1 ? FIRST_MS : STEP_MS, sum + amount(prices[next]), next + 1);
      };
      add(amount(prices[0]), 1);
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [prices]);

  return (
    <span ref={ref} className="relative">
      <span className={soFar ? "opacity-0" : undefined}>{total}</span>
      {soFar && (
        <span aria-hidden="true" className="absolute inset-0 text-center">
          {soFar}
        </span>
      )}
    </span>
  );
}
