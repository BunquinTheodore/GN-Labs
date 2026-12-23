import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Band, Box, ButtonLink, NumberedBox } from "@/components/deck/primitives";

export const metadata: Metadata = {
  title: "Services: AI Integration for Business | GN Labs",
  description:
    "GN Labs helps businesses integrate AI into their existing workflows and tools.",
};

const approach = [
  {
    step: "01",
    title: "Scope",
    body: "A short consultation to understand your workflows, tools, and what you want automated or integrated.",
  },
  {
    step: "02",
    title: "Pilot",
    body: "A small, working version built against a real workflow, so you can evaluate it before committing further.",
  },
  {
    step: "03",
    title: "Rollout",
    body: "Hardening, documentation, and handoff so your team can run and extend the integration on its own.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="services"
        eyebrow="Services"
        title="AI integration for business"
        intro="GN Labs helps businesses put AI to work inside the tools and processes they already use. Below is how we approach an engagement."
        actions={
          <ButtonLink href="/consultation">
            Book a Consultation
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        }
      />

      <Band theme="light" id="approach" eyebrow="How we work" title="Scope, pilot, rollout">
        <ol className="gn-row-3 grid gap-5 md:grid-cols-3">
          {approach.map((item) => (
            <NumberedBox
              key={item.step}
              stacked
              number={item.step}
              title={item.title}
              body={item.body}
              srPrefix={`Step ${item.step}:`}
            />
          ))}
        </ol>

        {/*
          TODO(open item): the detailed, itemized service list (specific
          integrations, platforms, pricing tiers) is not confirmed yet.
          Replace this placeholder block once the service catalog is
          finalized. Do not present example services below as a firm
          offering list.
        */}
        <Box as="div" highlight className="mt-5 gap-5 px-6 py-14 sm:px-12 sm:py-20">
          <p className="deck-eyebrow">Detailed service list: to be confirmed</p>
          <p className="deck-body max-w-2xl text-lg">
            We are still finalizing the specific list of integrations and
            packages we offer. In the meantime, the fastest way to find out
            what GN Labs can do for your business is a short consultation
            where we look at your workflows directly.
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
