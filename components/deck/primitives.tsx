import type { ReactNode } from "react";
import Link from "next/link";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/*
  The deck system. Every page is a stack of Bands (one per "slide"),
  each holding outlined Boxes. Built from the GN Labs proposal deck:
  black and white only, square 1px boxes, one inverted box for emphasis.
*/

export type Theme = "dark" | "light";

/** One full-width section, styled as one slide of the deck. */
export function Band({
  theme = "light",
  id,
  eyebrow,
  title,
  intro,
  headingLevel = "h2",
  actions,
  children,
  className,
}: {
  theme?: Theme;
  id?: string;
  eyebrow?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  headingLevel?: "h1" | "h2";
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  const Heading = headingLevel;
  const hasHeader = Boolean(eyebrow || title || intro || actions);
  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("deck-band scroll-mt-16", `theme-${theme}`, className)}
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        {eyebrow && <p className="deck-eyebrow">{eyebrow}</p>}
        {title && (
          <Heading id={headingId} className="deck-title mt-3">
            {title}
          </Heading>
        )}
        {intro && <p className="deck-intro mt-6 max-w-3xl">{intro}</p>}
        {actions && <div className="mt-10 flex flex-col gap-3 sm:flex-row">{actions}</div>}
        {children && <div className={cn(hasHeader && "mt-12")}>{children}</div>}
      </div>
    </section>
  );
}

/** Outlined square box. `highlight` inverts it (the deck's solid box). */
export function Box({
  title,
  children,
  highlight = false,
  align = "center",
  className,
  as: Tag = "article",
}: {
  title?: ReactNode;
  children?: ReactNode;
  highlight?: boolean;
  align?: "center" | "left";
  className?: string;
  as?: "article" | "div" | "li" | "section";
}) {
  return (
    <Tag
      className={cn(
        "deck-box flex flex-col justify-center gap-3 p-7 sm:p-9",
        highlight && "deck-invert",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {title && <h3 className="deck-box-title">{title}</h3>}
      {children}
    </Tag>
  );
}

export function BoxBody({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("deck-body max-w-sm", className)}>{children}</p>;
}

/** "VALUE ₱18,000" / "NORMALLY ₱15,000" style line. */
export function PriceTag({
  label,
  price,
  stacked = false,
  size = "md",
}: {
  label: string;
  price: string;
  stacked?: boolean;
  size?: "md" | "lg";
}) {
  return (
    <p
      className={cn(
        "mt-2 flex items-baseline justify-center gap-x-4",
        stacked && "flex-col items-center gap-1",
      )}
    >
      <span className="deck-eyebrow text-[0.7rem]">{label}</span>
      <span className={cn("deck-figure", size === "lg" ? "text-5xl sm:text-6xl" : "text-4xl")}>
        {price}
      </span>
    </p>
  );
}

/** Big light numeral beside a box's text, as on the "Plan, then 90 days" slide. */
export function NumberedBox({
  number,
  title,
  body,
  srPrefix,
  as = "li",
  stacked = false,
}: {
  number: ReactNode;
  title: string;
  body: ReactNode;
  srPrefix?: string;
  as?: "li" | "article";
  /** Numeral above the text instead of beside it (for 3-up rows). */
  stacked?: boolean;
}) {
  return (
    <Box
      as={as}
      align="left"
      className={cn(
        stacked
          ? "justify-start gap-6"
          : "grid grid-cols-[auto_1fr] items-center gap-x-8 sm:gap-x-10",
      )}
    >
      <span className="deck-numeral" aria-hidden="true">
        {number}
      </span>
      <div className="flex flex-col gap-2">
        <h3 className="deck-box-title">
          {srPrefix && <span className="sr-only">{srPrefix} </span>}
          {title}
        </h3>
        <p className="deck-body">{body}</p>
      </div>
    </Box>
  );
}

/** A Next link styled as a deck button (no Base UI wrapper needed). */
export function ButtonLink({
  href,
  children,
  variant = "default",
  size = "lg",
  className,
  onClick,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
} & VariantProps<typeof buttonVariants>) {
  return (
    <Link href={href} onClick={onClick} className={cn(buttonVariants({ variant, size }), className)}>
      {children}
    </Link>
  );
}
