import { ArrowRight } from "lucide-react";
import {
  audience,
  bonuses,
  brands,
  closing,
  expectations,
  guarantee,
  offer,
  ownership,
  phases,
  plan,
  scoreboard,
  terms,
} from "@/lib/takeover-content";
import { Band, Box, BoxBody, ButtonLink, NumberedBox, PriceTag } from "@/components/deck/primitives";
import { RunningTotal } from "@/components/takeover/running-total";

const GRID_3 = "gn-row-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const GRID_2 = "gn-row-2 grid gap-5 md:grid-cols-2";

export function AudienceSection() {
  return (
    <Band theme="light" id="who" eyebrow="Who it is for" title="Who this is for" intro={audience.intro}>
      <div className={GRID_3}>
        {audience.items.map((item) => (
          <Box key={item.title} title={item.title}>
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
        <Box highlight title="Not a fit" className="min-h-0 sm:col-span-2 lg:col-span-3">
          <p className="deck-body max-w-4xl">{audience.notAFit}</p>
        </Box>
      </div>
    </Band>
  );
}

export function BrandsSection() {
  return (
    <Band
      theme="dark" id="proof"
      eyebrow="Proof"
      title={
        <>
          Brands we have
          <br />
          worked with
        </>
      }
    >
      <ul className="gn-row-3 grid grid-cols-2 gap-5 lg:grid-cols-3">
        {brands.map((brand) => (
          // On a phone the type shrinks with the box, so the longest name stays inside it.
          <Box
            key={brand}
            as="li"
            title={brand}
            className="min-h-36 max-sm:px-1 sm:min-h-48 max-sm:[&_h3]:text-[clamp(0.75rem,3.7vw,1.1rem)]"
          />
        ))}
      </ul>
    </Band>
  );
}

export function PlanSection() {
  return (
    <Band theme="light" id="plan" eyebrow="What is included" title="Your monthly plan">
      <div className={GRID_2}>
        {plan.items.map((item) => (
          <Box key={item.title} title={item.title}>
            <BoxBody>{item.body}</BoxBody>
            <PriceTag label="Value" price={item.price} />
          </Box>
        ))}
        <Box as="div" className="min-h-40">
          <PriceTag
            label="Total if bought separately"
            price={<RunningTotal prices={plan.items.map((item) => item.price)} total={plan.totalSeparately} />}
            stacked
            size="lg"
          />
        </Box>
        <Box as="div" highlight className="min-h-40">
          <PriceTag label="Your price, per month" price={offer.price} stacked size="lg" />
        </Box>
      </div>
    </Band>
  );
}

export function PhasesSection() {
  return (
    <Band theme="dark" id="how" eyebrow="How it starts" title="Plan, then 90 days" intro={phases.intro}>
      <ol className={GRID_2}>
        {phases.items.map((item, index) => (
          <NumberedBox
            key={item.title}
            number={index}
            title={item.title}
            body={item.body}
            srPrefix={`Phase ${index}:`}
          />
        ))}
      </ol>
    </Band>
  );
}

export function BonusesSection() {
  return (
    <Band theme="light" id="bonuses" eyebrow="Bonuses" title="Founding client bonuses" intro={bonuses.intro}>
      <div className={GRID_3}>
        {bonuses.items.map((item) => (
          <Box key={item.title} title={item.title} className="lg:min-h-96">
            <BoxBody>{item.body}</BoxBody>
            <PriceTag label="Normally" price={item.price} stacked />
          </Box>
        ))}
        <Box as="div" highlight className="min-h-40 sm:col-span-2 lg:col-span-3">
          <PriceTag
            label="Total bonus value"
            price={<RunningTotal prices={bonuses.items.map((item) => item.price)} total={bonuses.total} />}
            stacked
            size="lg"
          />
        </Box>
      </div>
    </Band>
  );
}

export function ExpectationsSection() {
  return (
    <Band theme="dark" id="expect" eyebrow="Timeline" title="What to expect" intro={expectations.intro}>
      <ol className={GRID_3}>
        {expectations.items.map((item) => (
          <Box key={item.title} as="li" title={item.title}>
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
      </ol>
    </Band>
  );
}

export function ScoreboardSection() {
  return (
    <Band
      theme="light" id="report"
      eyebrow="Monthly report"
      title={
        <>
          What your
          <br />
          scoreboard shows
        </>
      }
      intro={scoreboard.intro}
    >
      <div className={GRID_2}>
        {scoreboard.items.map((item) => (
          <Box key={item.title} title={item.title}>
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
      </div>
    </Band>
  );
}

export function OwnershipSection() {
  return (
    <Band theme="dark" id="ownership" eyebrow="Ownership" title="Yours for life">
      <div className={GRID_3}>
        {ownership.map((item) => (
          <Box key={item.title} title={item.title} className="lg:min-h-96">
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
      </div>
    </Band>
  );
}

export function GuaranteeSection() {
  return (
    <Band theme="light" id="guarantee" eyebrow="Guarantee" title="Our guarantee">
      <p className="deck-title gn-ink -mt-4 max-w-5xl text-[clamp(1.35rem,2.6vw,2.2rem)] leading-snug tracking-[0.08em]">
        {guarantee.headline}
      </p>
      <div className={`${GRID_3} mt-12`}>
        {guarantee.items.map((item) => (
          <Box key={item.title} title={item.title} className="lg:min-h-[26rem]">
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
      </div>
    </Band>
  );
}

export function TermsSection() {
  return (
    <Band theme="dark" id="terms" eyebrow="The fine print" title="Terms">
      <div className={GRID_2}>
        {terms.items.map((item) => (
          <Box key={item.title} title={item.title}>
            <BoxBody>{item.body}</BoxBody>
          </Box>
        ))}
        <Box title={terms.addOns.title} className="min-h-0 md:col-span-2">
          <p className="deck-body max-w-4xl">{terms.addOns.body}</p>
        </Box>
      </div>
    </Band>
  );
}

export function ClosingSection() {
  return (
    <Band theme="light" id="claim" eyebrow="Next step">
      <Box as="div" highlight className="mt-6 gap-6 px-6 py-20 sm:px-12 sm:py-28">
        <h2 className="deck-title text-[clamp(2.4rem,6vw,4.25rem)]">
          <span className="block">{closing.title[0]}</span>
          <span className="block">{closing.title[1]}</span>
        </h2>
        <p className="deck-body max-w-2xl text-lg">{closing.body}</p>
        <p className="font-semibold text-mist">{closing.signature}</p>
        <ButtonLink href="/consultation" className="mt-4">
          Book your free preview
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
      </Box>
    </Band>
  );
}
