"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/deck/primitives";

const links = [
  { href: "/takeover", label: "Offer" },
  { href: "/services", label: "Services" },
  { href: "/jobs", label: "Jobs" },
  { href: "/about", label: "About" },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ? ("page" as const) : undefined;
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
  // lg breakpoint (e.g. rotating a tablet, resizing a browser window).
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  return (
    <header className="theme-dark sticky top-0 z-40 w-full border-b border-lime/25">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center transition-[scale] duration-300 ease-out hover:scale-105 active:scale-95" aria-label="GN Labs, home">
          <Image
            src="/brand/gn-labs-logo-mark.png"
            alt="GN Labs"
            width={618}
            height={455}
            priority
            className="h-11 w-auto max-w-none lg:h-9"
          />
        </Link>

        <div className="hidden items-center gap-6 lg:flex xl:gap-9">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(link.href)}
              className="gn-underline py-2 text-[0.75rem] font-bold tracking-[0.16em] text-mist-dim uppercase transition-colors hover:text-mist aria-[current=page]:text-mist"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ButtonLink href="/consultation" variant="outline" size="sm" className="hidden lg:inline-flex">
            Book a Consultation
          </ButtonLink>
          <ButtonLink href="/assessment" size="sm" className="hidden sm:inline-flex">
            Get my free plan
          </ButtonLink>

          <Button
            ref={toggleRef}
            type="button"
            variant="outline"
            size="icon"
            className="size-11 lg:hidden"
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
          className="gn-menu border-t border-glass-border px-4 pb-4 sm:px-6 lg:hidden"
        >
          <div className="flex flex-col gap-1 pt-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={current(link.href)}
                className="aria-[current=page]:text-brand-text px-3 py-3 text-[0.75rem] font-bold tracking-[0.16em] text-mist-dim uppercase transition-colors hover:bg-glass-strong hover:text-mist"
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
            <ButtonLink
              href="/consultation"
              variant="outline"
              onClick={() => setOpen(false)}
              size="sm"
              className="mt-2 h-11 justify-center"
            >
              Book a Consultation
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
