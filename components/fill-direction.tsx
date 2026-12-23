"use client";

import { useEffect } from "react";

type Edge = "left" | "right" | "top" | "bottom";

// The same shapes as in globals.css: open, a pixel wider than the box; folded, closed for good.
const OPEN = "inset(-1px)";
/** The fill, folded away against one edge of its box. */
const FOLDED: Record<Edge, string> = {
  left: "inset(-1px 100% -1px 0)",
  right: "inset(-1px 0 -1px 100%)",
  top: "inset(0 -1px 100% -1px)",
  bottom: "inset(100% -1px 0 -1px)",
};

/** The edge of a box that a point is closest to, or, from outside, the one it crossed. */
function edgeAt(box: Element, x: number, y: number): Edge {
  const r = box.getBoundingClientRect();
  const gap: Record<Edge, number> = { left: x - r.left, right: r.right - x, top: y - r.top, bottom: r.bottom - y };
  return (Object.keys(gap) as Edge[]).reduce((a, b) => (gap[b] < gap[a] ? b : a));
}

/**
 * Lets a .gn-fill box fill from the edge the pointer or the keyboard focus came from, and empty towards the edge
 * it leaves by. The colours and the filled state are plain CSS; without this script the fill comes from the left.
 */
export function FillDirection() {
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const hover = matchMedia("(hover: hover)");
    const running = new WeakMap<Element, Animation>();
    const focused = new WeakSet<Element>();

    function slide(box: Element, edge: Edge, fill: boolean) {
      const last = running.get(box);
      // Turned around halfway: carry on from where the fill is now.
      const now = last?.playState === "running" ? getComputedStyle(box, "::before").clipPath : null;
      last?.cancel();
      running.set(
        box,
        box.animate(
          { clipPath: fill ? [now ?? FOLDED[edge], OPEN] : [now ?? OPEN, FOLDED[edge]] },
          // A touch longer than the CSS transition underneath, which has settled when this ends.
          { duration: 220, easing: "cubic-bezier(0.3, 0.2, 0.1, 1)", pseudoElement: "::before" },
        ),
      );
    }

    function onPointer(e: PointerEvent) {
      if (still.matches || !hover.matches || e.pointerType === "touch" || !(e.target instanceof Element)) return;
      const box = e.target.closest(".gn-fill");
      if (!box || focused.has(box) || (e.relatedTarget instanceof Node && box.contains(e.relatedTarget))) return;
      slide(box, edgeAt(box, e.clientX, e.clientY), e.type === "pointerover");
    }

    // Linked boxes only: a focused button keeps its colour and gets the focus outline.
    function onFocus(e: FocusEvent) {
      if (still.matches || !(e.target instanceof Element)) return;
      const box = e.target.closest(".deck-box.gn-fill");
      if (!box) return;
      const arriving = e.type === "focusin";
      if (arriving ? !e.target.matches(":focus-visible") : !focused.delete(box)) return;
      if (arriving) focused.add(box);
      const other = e.relatedTarget instanceof Element ? (e.relatedTarget.closest(".gn-fill") ?? e.relatedTarget) : null;
      if (!other || box.matches(":hover")) return;
      const r = other.getBoundingClientRect();
      slide(box, edgeAt(box, r.left + r.width / 2, r.top + r.height / 2), arriving);
    }

    document.addEventListener("pointerover", onPointer);
    document.addEventListener("pointerout", onPointer);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onFocus);
    return () => {
      document.removeEventListener("pointerover", onPointer);
      document.removeEventListener("pointerout", onPointer);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onFocus);
    };
  }, []);

  return null;
}
