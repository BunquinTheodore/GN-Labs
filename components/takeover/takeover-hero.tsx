import { ArrowRight } from "lucide-react";
import { offer } from "@/lib/takeover-content";
import { Box, ButtonLink } from "@/components/deck/primitives";

type Cta = { href: string; label: string };

/**
 * Slide 1 of the proposal (the black cover). Used as the /takeover page hero
 * (h1) and as a section on the homepage (h2), so the heading level is
 * configurable.
 */
export function TakeoverHero({
  headingLevel = "h1",
  primary,
  secondary,
}: {
  headingLevel?: "h1" | "h2";
  primary: Cta;
  secondary?: Cta;
}) {
  const Heading = headingLevel;
  return (
    <section aria-labelledby="takeover-hero-title" className="deck-band theme-dark">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="deck-eyebrow">GN Labs</p>
          <p className="deck-eyebrow">Founding offer / {offer.date}</p>
        </div>

        <Heading id="takeover-hero-title" className="deck-title gn-ink mt-20 text-[clamp(2.8rem,8vw,6rem)] sm:mt-28">
          <span className="block">{offer.title[0]}</span>
          <span className="block">{offer.title[1]}</span>
        </Heading>

        <p className="deck-intro mt-8 max-w-2xl">{offer.summary}</p>
        <p className="deck-eyebrow mt-6">{offer.byline}</p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={primary.href}>
            {primary.label}
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
          {secondary && (
            <ButtonLink href={secondary.href} variant="outline">
              {secondary.label}
            </ButtonLink>
          )}
        </div>

        <div className="gn-row-3 mt-16 grid grid-cols-2 gap-5 sm:grid-cols-[2fr_1fr_1fr]">
          <Box as="div" highlight className="col-span-2 min-h-44 sm:col-span-1 sm:min-h-52">
            <p className="deck-figure text-6xl sm:text-7xl">{offer.price}</p>
            <p className="deck-eyebrow mt-3">Per month</p>
          </Box>
          <Box as="div" className="min-h-40 sm:min-h-52">
            <p className="deck-figure text-5xl">{offer.termMonths}</p>
            <p className="deck-eyebrow mt-3">Month term</p>
          </Box>
          <Box as="div" className="min-h-40 sm:min-h-52">
            <p className="deck-figure text-5xl">{offer.slots}</p>
            <p className="deck-eyebrow mt-3">Slots</p>
          </Box>
        </div>
      </div>
    </section>
  );
}
