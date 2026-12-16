"use client";

import { useEffect } from "react";

/** Feeds the pointer position to the cover's blueprint grid (see globals.css). */
export function GridGlow() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const cover = (e.target as Element).closest?.<HTMLElement>(".gn-page > section:first-child");
      if (!cover) return;
      const { left, top } = cover.getBoundingClientRect();
      cover.style.setProperty("--gn-x", `${e.clientX - left}px`);
      cover.style.setProperty("--gn-y", `${e.clientY - top}px`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, []);
  return null;
}
