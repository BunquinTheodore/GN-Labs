import { ArrowRight, Check } from "lucide-react";
import { Box, ButtonLink } from "@/components/deck/primitives";

const contents = [
  "The one workflow we would automate first, and why",
  "What a small pilot of it would look like in the tools you already use",
  "What we would need from your team to build it",
];

/** What the visitor receives for completing the assessment. */
export function PlanContents({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h2 className="heading-plain text-lg font-semibold">What your plan covers</h2>
      <ul className="mt-4 flex max-w-xl flex-col gap-3">
        {contents.map((item) => (
          <li key={item} className="flex gap-3">
            <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand-text" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-mist-dim">
        Free, with no obligation to hire us.
      </p>
    </div>
  );
}

/** Closing call to action, shared by the home, services and about pages. */
export function LeadMagnetCta() {
  return (
    <Box as="section" highlight className="gap-6 px-6 py-14 sm:px-12 sm:py-20">
      <h2 className="deck-title text-[clamp(1.8rem,4.4vw,3.1rem)]">
        Find the first task worth automating
      </h2>
      <p className="deck-body max-w-2xl text-lg">
        Answer five questions about your business and we will email you a free
        AI starting plan. Already know what you need? Talk to us directly.
      </p>
      <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <ButtonLink href="/assessment">
          Get my free plan
          <ArrowRight aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href="/consultation" variant="outline">
          Book a consultation
        </ButtonLink>
      </div>
    </Box>
  );
}
