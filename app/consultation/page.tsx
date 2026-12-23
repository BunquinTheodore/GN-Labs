import type { Metadata } from "next";
import { ArrowDown } from "lucide-react";
import { Band, ButtonLink } from "@/components/deck/primitives";
import { ConsultationForm } from "@/components/consultation-form";

export const metadata: Metadata = {
  title: "Book a Consultation | GN Labs",
  description:
    "Tell us what you want to automate or integrate. GN Labs will follow up to schedule a consultation.",
};

export default function ConsultationPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="page"
        eyebrow="Consultation"
        title="Book a Consultation"
        intro="Tell us a bit about your business and what you would like to automate or integrate. We will follow up by email to confirm a time."
        actions={
          <ButtonLink href="#form">
            Your details
            <ArrowDown aria-hidden="true" />
          </ButtonLink>
        }
      />
      <Band theme="light" id="form" eyebrow="Your details">
        <div className="max-w-3xl">
          <ConsultationForm />
        </div>
      </Band>
    </>
  );
}
