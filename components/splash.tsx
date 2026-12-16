"use client";

import { useEffect } from "react";
import Image from "next/image";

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
      <Image
        src="/brand/gn-labs-logo-mark.png"
        alt=""
        width={620}
        height={456}
        priority
        className="gn-splash-logo"
      />
      <span className="gn-splash-track">
        <span className="gn-splash-bar" />
      </span>
    </div>
  );
}
