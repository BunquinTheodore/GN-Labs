"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Eased wheel and trackpad scrolling, and eased jumps for links to a section of this page.
 * Touch keeps native scrolling; reduced motion turns it all off.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      lenis.current?.destroy();
      lenis.current = query.matches
        ? null
        : new Lenis({ autoRaf: true, lerp: 0.1, allowNestedScroll: true });
    };
    start();
    query.addEventListener("change", start);

    // Capture phase on window runs before React, so Next's Link sees the click as handled.
    const onClick = (e: MouseEvent) => {
      const scroller = lenis.current;
      if (!scroller || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash && !target) return;
      e.preventDefault();
      if (url.hash !== location.hash) history.pushState(history.state, "", url.hash || url.pathname);
      if (!target) return scroller.scrollTo(0);
      scroller.scrollTo(target);
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    window.addEventListener("click", onClick, true);

    return () => {
      query.removeEventListener("change", start);
      window.removeEventListener("click", onClick, true);
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  // Lenis keeps its own scroll target; sync it, or it glides back to where the last page was.
  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
