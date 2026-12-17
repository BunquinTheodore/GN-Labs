import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/deck/primitives";

const footerColumns = [
  {
    title: "Explore",
    links: [
      { href: "/takeover", label: "Offer" },
      { href: "/services", label: "Services" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Talent",
    links: [
      { href: "/jobs", label: "Jobs" },
      { href: "/jobs/post", label: "Post a job" },
      { href: "/jobs/join", label: "Join the talent list" },
    ],
  },
  {
    title: "Start",
    links: [
      { href: "/assessment", label: "Free AI plan" },
      { href: "/consultation", label: "Book a consultation" },
    ],
  },
];

/** Closing CTA band, link columns, then the deck's slide footer line: "GN LABS" left, a marker right. */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="theme-dark border-t border-lime">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 border-b border-lime/25 py-12 sm:flex-row sm:items-end sm:justify-between sm:py-14">
          <div>
            <p className="deck-eyebrow">Ready when you are</p>
            <p className="mt-3 max-w-md text-[clamp(1.35rem,2.4vw,1.75rem)] font-semibold leading-snug text-mist">
              Find out where AI saves your team the most time.
            </p>
          </div>
          <ButtonLink href="/assessment" className="shrink-0">
            Get my free plan
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex flex-col gap-4">
            <Link href="/" aria-label="GN Labs, home" className="w-fit">
              <Image
                src="/brand/gn-labs-logo-mark.png"
                alt="GN Labs"
                width={618}
                height={455}
                className="h-12 w-auto"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-mist-dim">
              AI automations and integrations for growing businesses.
            </p>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <p className="deck-eyebrow">{column.title}</p>
              <ul className="flex flex-col gap-1">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="gn-underline inline-block py-1 text-sm text-mist-dim transition-colors hover:text-mist"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-lime/25 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="deck-eyebrow">GN Labs</p>
          <p className="deck-eyebrow deck-eyebrow-muted">© {year} / Part of GN Ventures</p>
        </div>
      </div>
    </footer>
  );
}
