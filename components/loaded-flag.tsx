"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

/**
 * Marks <html data-loaded> from the second page on, so its cover is drawn at once instead of waiting for the
 * loading screen's curtain (see --gn-cover in globals.css). The first page is left alone: taking the wait away
 * while its cover is being drawn would cut that short.
 */
export function LoadedFlag() {
  const pathname = usePathname();
  const first = useRef(pathname);

  useLayoutEffect(() => {
    if (pathname !== first.current) document.documentElement.dataset.loaded = "";
  }, [pathname]);

  return null;
}
