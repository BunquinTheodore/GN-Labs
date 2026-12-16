import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AssessmentForm } from "@/components/assessment-form";
import { Band, Box, BoxBody, ButtonLink, NumberedBox } from "@/components/deck/primitives";
import { LeadMagnetCta, PlanContents } from "@/components/lead-magnet";
import { TakeoverHero } from "@/components/takeover/takeover-hero";
import { brands } from "@/lib/takeover-content";

const outcomes = [
  {
    title: "Get your hours back",
    problem: "Your team does the same copying, sorting and chasing every week.",
    body: "Process automation: we map that repetitive work and replace it with reliable, monitored automations.",
  },
  {
    title: "Keep the tools you know",
    problem: "You want to use AI, but not at the price of replacing how you work.",
    body: "AI integration: we connect large language models to the tools your team already uses, without a rebuild.",
  },
  {
    title: "See it work first",
    problem: "You do not want to fund a big project on the strength of a demo.",
    body: "Measurable rollout: every integration ships with a clear scope, a pilot, and a way to tell if it worked.",
  },
];

const steps = [
  { title: "Scope", body: "A short consultation to understand your workflows, tools, and what you want automated." },
  { title: "Pilot", body: "A small, working version built against a real workflow, so you can evaluate it before committing further." },
  { title: "Rollout", body: "Hardening, documentation, and handoff so your team can run and extend the integration on its own." },
];

const objections = [
  {
    q: "Do we have to replace our software?",
    a: "No. We start from the tools your team already uses and connect AI to them.",
  },
  {
    q: "What if it does not work for us?",
    a: "That is what the pilot is for. You see a small working version on a real workflow and evaluate it before you commit to more.",
  },
  {
    q: "Will we depend on you forever?",
    a: "No. Rollout includes documentation and handoff, so your team can run and extend the integration on its own.",
  },
  {
    q: "We are not technical. Is this for us?",
    a: "Yes. You describe the work that slows you down, in your own words. Choosing the technology is our job.",
  },
  {
    q: "What does it cost?",
    a: "It depends on the workflow, so we scope it with you first. The starting plan is free and does not commit you to a project.",
  },
];

export default function HomePage() {
  return (
    <>
      <section aria-labelledby="home-title" className="deck-band theme-dark">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-16">
          <div>
            <h1 id="home-title" className="deck-title text-[clamp(2.2rem,4.5vw,3.6rem)]">
              Practical AI integrations that fit how your team already works.
            </h1>
            <p className="deck-intro mt-7 max-w-xl">
              GN Labs builds AI-powered automations for growing businesses, from
              a first working pilot to a system your team can run on its own.
              Not sure where to start? Answer five questions and we will tell you.
            </p>
            <ButtonLink href="#assessment" className="mt-8 w-full lg:hidden">
              Get my free plan
            </ButtonLink>
            <PlanContents className="mt-9" />
          </div>
          <AssessmentForm />
        </div>
      </section>

      <Band theme="light" id="what" title="What changes for your business">
        <ul className="grid gap-5 md:grid-cols-3">
          {outcomes.map((item) => (
            <Box key={item.title} as="li" align="left" title={item.title} className="justify-start gap-4">
              <p className="deck-body font-semibold">{item.problem}</p>
              <p className="deck-body text-mist-dim">{item.body}</p>
            </Box>
          ))}
        </ul>
        <div className="mt-10">
          <ButtonLink href="/assessment">
            Find my first automation
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </div>
      </Band>

      <Band theme="dark" id="how" title="How working with us goes">
        <ol className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <NumberedBox
              key={step.title}
              stacked
              number={`0${index + 1}`}
              title={step.title}
              body={step.body}
              srPrefix={`Step ${index + 1}:`}
            />
          ))}
        </ol>
      </Band>

      <Band theme="light" id="about" title="Why GN Labs">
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
          <Box align="left" as="div" className="gap-6">
            <BoxBody className="max-w-xl text-lg">
              GN Labs is the applied AI studio in the GN Ventures family,
              alongside GN Club, GN Academy and GN Media. We work with operators
              and engineering teams to scope, build, and hand off AI
              integrations that hold up in production, not just in a demo.
            </BoxBody>
            <div>
              <h3 className="font-semibold">Brands we have worked with</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {brands.map((brand) => (
                  <li key={brand} className="border border-border bg-glass-strong px-3 py-1.5 text-sm">
                    {brand}
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/about" className="font-semibold text-brand-text underline underline-offset-4">
              Meet the team
            </Link>
          </Box>
        </div>
      </Band>

      <Band theme="dark" id="questions" title="Questions before you start">
        <div className="max-w-3xl border-t border-border">
          {objections.map((item) => (
            <details key={item.q} className="group border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden="true" className="text-2xl text-brand-text transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-5 text-mist-dim">{item.a}</p>
            </details>
          ))}
        </div>
      </Band>

      <TakeoverHero
        headingLevel="h2"
        primary={{ href: "/takeover", label: "See the full offer" }}
        secondary={{ href: "/takeover#claim", label: "Claim a founding slot" }}
      />

      <Band theme="light" id="start">
        <LeadMagnetCta />
      </Band>
    </>
  );
}
