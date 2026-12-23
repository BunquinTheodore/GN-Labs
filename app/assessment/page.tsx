import type { Metadata } from "next";
import { ArrowDown, Check } from "lucide-react";
import { AssessmentForm } from "@/components/assessment-form";
import { Band, ButtonLink } from "@/components/deck/primitives";

export const metadata: Metadata = {
  title: "Get your free AI starting plan | GN Labs",
  description:
    "Answer 5 short questions about your business. GN Labs will email you the first workflow we would automate and what a pilot would look like.",
};

const contents = [
  "The one workflow we would automate first, and why",
  "What a small pilot of it would look like in the tools you already use",
  "What we would need from your team to build it",
];

export default function AssessmentPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="page"
        title="Get your free AI starting plan"
        intro="Five questions, about two minutes. Our team reads your answers and emails you a short plan written for your business."
        actions={
          <>
            <ButtonLink href="#assessment">
              Get my free plan
              <ArrowDown aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/consultation" variant="outline">
              Book a Consultation
            </ButtonLink>
          </>
        }
      />
      <Band theme="light" id="form">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-16">
          <div>
            <h2 className="heading-plain text-xl font-semibold">What your plan covers</h2>
            <ul className="mt-5 flex max-w-xl flex-col gap-4">
              {contents.map((item) => (
                <li key={item} className="flex gap-3">
                  <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-brand-text" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-mist-dim">Free, with no obligation to hire us.</p>
          </div>
          <AssessmentForm />
        </div>
      </Band>
    </>
  );
}
