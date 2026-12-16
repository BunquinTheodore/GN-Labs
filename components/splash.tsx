"use client";

import { useEffect } from "react";

/**
 * Plays on every full page load, including a refresh. It lives in the root
 * layout, which client-side navigation never remounts, so switching pages
 * does not replay it.
 */
export function Splash() {
  useEffect(() => {
    // Ends the cover's wait-for-the-curtain delay, so later pages animate in at once.
    const t = setTimeout(() => {
      document.documentElement.dataset.loaded = "";
    }, 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div aria-hidden="true" className="gn-splash">
      <span className="gn-splash-title">GN Labs</span>
      <span className="gn-splash-bar" />
    </div>
  );
}
