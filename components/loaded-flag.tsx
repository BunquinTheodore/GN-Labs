"use client";

import { useEffect } from "react";

/** The loading screen (components/gn) is over by then. */
const LOADER_DONE_MS = 1600;

/**
 * Marks <html data-loaded> once the loading screen has left, so the pages opened after it animate in at once
 * instead of waiting for a curtain that is no longer there (see [data-loaded] in globals.css).
 */
export function LoadedFlag() {
  useEffect(() => {
    const t = setTimeout(() => {
      document.documentElement.dataset.loaded = "";
    }, LOADER_DONE_MS);
    return () => clearTimeout(t);
  }, []);

  return null;
}
