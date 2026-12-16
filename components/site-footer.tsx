import Link from "next/link";

const footerLinks = [
  { href: "/takeover", label: "Offer" },
  { href: "/services", label: "Services" },
  { href: "/jobs", label: "Jobs" },
  { href: "/jobs/post", label: "Post a job" },
  { href: "/jobs/join", label: "Join the talent list" },
  { href: "/consultation", label: "Book a consultation" },
];

/** Mirrors the deck's slide footer: "GN LABS" left, a marker right. */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="theme-dark border-t border-lime">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6">
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="deck-eyebrow deck-eyebrow-muted gn-underline py-1 transition-colors hover:text-mist"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="deck-eyebrow">GN Labs</p>
          <p className="deck-eyebrow deck-eyebrow-muted">
            © {year} / Part of GN Ventures
          </p>
        </div>
        <p className="gn-wordmark" aria-hidden="true">
          GN Labs
        </p>
      </div>
    </footer>
  );
}
