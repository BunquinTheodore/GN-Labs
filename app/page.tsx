import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Band, Box, BoxBody, ButtonLink, NumberedBox } from "@/components/deck/primitives";
import { TakeoverHero } from "@/components/takeover/takeover-hero";

const pillars = [
  {
    title: "Process automation",
    body: "Map the repetitive work in your business and replace it with reliable, monitored automations.",
  },
  {
    title: "AI integration",
    body: "Connect large language models to the tools your team already uses, without a rebuild.",
  },
  {
    title: "Measurable rollout",
    body: "Every integration ships with a clear scope, a pilot, and a way to tell if it worked.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Cover */}
      <section aria-labelledby="home-title" className="deck-band theme-dark">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="deck-eyebrow">GN Labs</p>
            <p className="deck-eyebrow">AI integration for business</p>
          </div>

          <h1 id="home-title" className="deck-title mt-20 max-w-5xl text-[clamp(2.5rem,6.6vw,5.25rem)] sm:mt-28">
            Practical AI integrations that fit how your team already works.
          </h1>

          <p className="deck-intro mt-8 max-w-2xl">
            GN Labs designs and builds AI-powered automations and integrations
            for growing businesses, from a first working pilot to a system your
            team can rely on.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/assessment">
              Get my free plan
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/consultation" variant="outline">
              Book a Consultation
            </ButtonLink>
            <ButtonLink href="/services" variant="outline">
              See services
            </ButtonLink>
          </div>
        </div>
      </section>

      <Band theme="light" id="what" eyebrow="What we do" title="Three ways we help">
        <ol className="grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => (
            <NumberedBox
              key={pillar.title}
              stacked
              number={`0${index + 1}`}
              title={pillar.title}
              body={pillar.body}
            />
          ))}
        </ol>
      </Band>

      <TakeoverHero
        headingLevel="h2"
        primary={{ href: "/takeover", label: "See the full offer" }}
        secondary={{ href: "/takeover#claim", label: "Claim a founding slot" }}
      />

      <Band theme="light" id="about" eyebrow="Who we are" title="About GN Labs">
        <div className="grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="deck-box relative aspect-[4/5] overflow-hidden md:aspect-auto md:min-h-96">
            <Image
              src="/team-01.jpg"
              alt="The GN Labs team gathered around a glowing gn Ventures sign"
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <Box align="left" as="div">
            <BoxBody className="max-w-xl text-lg">
              GN Labs is the applied AI studio in the GN Ventures family. We
              work alongside operators and engineering teams to scope, build,
              and hand off AI integrations that hold up in production, not
              just in a demo.
            </BoxBody>
            <p className="deck-eyebrow mt-4">
              Part of GN Ventures, with GN Club, GN Academy and GN Media
            </p>
          </Box>
        </div>

        <Box as="div" highlight className="mt-5 gap-6 px-6 py-16 sm:px-12 sm:py-24">
          <h2 className="deck-title text-[clamp(2rem,5vw,3.5rem)]">Book a consultation.</h2>
          <p className="deck-body max-w-2xl text-lg">
            Tell us a bit about your business and what you would like to
            automate or integrate. We will follow up by email to confirm a time.
          </p>
          <ButtonLink href="/consultation" className="mt-2">
            Book a Consultation
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </Box>
      </Band>
    </>
  );
}
