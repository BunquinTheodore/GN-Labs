import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { LeadMagnetCta } from "@/components/lead-magnet";
import { Band, ButtonLink, NumberedBox } from "@/components/deck/primitives";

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
        title="Less manual work, using the tools you already have"
        intro="GN Labs helps businesses put AI to work inside the tools and processes they already use. Below is how we approach an engagement."
        actions={
          <>
            <ButtonLink href="/assessment">
              Get my free plan
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/consultation" variant="outline">
              Book a consultation
            </ButtonLink>
          </>
        }
      />

      <Band theme="light" id="approach" eyebrow="How we work" title="Scope, pilot, rollout">
        <ol className="grid gap-5 md:grid-cols-3">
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

        {/* TODO(open item): no itemized service list or pricing is confirmed yet. Do not invent one. */}
        <div className="mt-5">
          <LeadMagnetCta />
        </div>
      </Band>
    </>
  );
}
