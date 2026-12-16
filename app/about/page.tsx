import type { Metadata } from "next";
import Image from "next/image";
import { LeadMagnetCta } from "@/components/lead-magnet";
import { Band, Box, BoxBody } from "@/components/deck/primitives";

export const metadata: Metadata = {
  title: "About | GN Labs",
  description: "GN Labs is the applied AI studio in the GN Ventures family.",
};

const values = [
  {
    title: "Scoped, not sprawling",
    body: "We start with one workflow and prove it works before expanding.",
  },
  {
    title: "Built to hand off",
    body: "Every integration ships with documentation your team can maintain.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="about"
        eyebrow="About"
        title="About GN Labs"
        intro="GN Labs is the applied AI studio in the GN Ventures family. We work alongside operators and engineering teams to scope, build, and hand off AI integrations that hold up in production."
      />

      <Band theme="light" id="team" eyebrow="The team" title="Who we are">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="deck-box relative aspect-[4/5] overflow-hidden">
            <Image
              src="/team-01.jpg"
              alt="The GN Labs team gathered around a glowing gn Ventures sign"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <Box as="div" align="left" className="gap-5">
            <p className="deck-intro">
              GN Labs is a small, hands-on team, part of GN Ventures alongside
              GN Club, GN Academy, and GN Media.
            </p>
            <BoxBody className="max-w-md">
              Eleven people, one workshop, and a habit of shipping things that
              hold up after the demo ends.
            </BoxBody>
          </Box>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {values.map((value) => (
            <Box key={value.title} title={value.title}>
              <BoxBody>{value.body}</BoxBody>
            </Box>
          ))}
        </div>

        <div className="mt-5">
          <LeadMagnetCta />
        </div>
      </Band>
    </>
  );
}
