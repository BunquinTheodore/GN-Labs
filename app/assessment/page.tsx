import type { Metadata } from "next";
import { AssessmentForm } from "@/components/assessment-form";
import { PlanContents } from "@/components/lead-magnet";

export const metadata: Metadata = {
  title: "Get your free AI starting plan | GN Labs",
  description:
    "Answer 5 short questions about your business. GN Labs will email you the first workflow we would automate and what a pilot would look like.",
};

export default function AssessmentPage() {
  return (
    <section aria-labelledby="assessment-title" className="deck-band theme-dark">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-16">
        <div>
          <h1 id="assessment-title" className="deck-title text-[clamp(2.2rem,4.6vw,3.6rem)]">
            Get your free AI starting plan
          </h1>
          <p className="deck-intro mt-6 max-w-xl">
            Five questions, about two minutes. Our team reads your answers and
            emails you a short plan written for your business.
          </p>
          <PlanContents className="mt-10" />
        </div>
        <AssessmentForm />
      </div>
    </section>
  );
}
