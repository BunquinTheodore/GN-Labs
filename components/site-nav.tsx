"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/deck/primitives";

const links = [
  { href: "/takeover", label: "Offer" },
  { href: "/services", label: "Services" },
  { href: "/jobs", label: "Jobs" },
  { href: "/about", label: "About" },
  { href: "/consultation", label: "Contact" },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        !toggleRef.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  // Close the mobile menu automatically if the viewport grows past the
  // md breakpoint (e.g. rotating a tablet, resizing a browser window).
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  return (
    <header className="theme-dark sticky top-0 z-40 w-full border-b border-lime">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="GN Labs, home">
          <Image
            src="/brand/gn-labs-logo.png"
            alt="GN Labs"
            width={618}
            height={455}
            priority
            className="h-9 w-auto"
          />
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[0.75rem] font-bold tracking-[0.16em] text-mist-dim uppercase underline-offset-8 transition-colors hover:text-mist hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ButtonLink href="/assessment" size="sm" className="hidden sm:inline-flex">
            Get my free plan
          </ButtonLink>

          <Button
            ref={toggleRef}
            type="button"
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </nav>

      {open && (
        <div
          id={menuId}
          ref={panelRef}
          className="border-t border-glass-border px-4 pb-4 sm:px-6 md:hidden"
        >
          <div className="flex flex-col gap-1 pt-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="px-3 py-3 text-[0.75rem] font-bold tracking-[0.16em] text-mist-dim uppercase transition-colors hover:bg-glass-strong hover:text-mist"
              >
                {link.label}
              </Link>
            ))}
            <ButtonLink
              href="/assessment"
              onClick={() => setOpen(false)}
              size="sm"
              className="mt-2 justify-center sm:hidden"
            >
              Get my free plan
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
