import type { Metadata } from "next";
import { ArrowDown } from "lucide-react";
import { Band, ButtonLink } from "@/components/deck/primitives";
import { TalentJoinForm } from "@/components/talent-join-form";

export const metadata: Metadata = {
  title: "Join the Talent List | GN Labs",
  description:
    "Add yourself to the GN Labs talent list to hear about roles that fit.",
};

export default function JoinTalentPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="page"
        eyebrow="For talent"
        title="Join the talent list"
        intro="Tell us about yourself and we will reach out directly when a role on the board fits."
        actions={
          <ButtonLink href="#form">
            Your details
            <ArrowDown aria-hidden="true" />
          </ButtonLink>
        }
      />
      <Band theme="light" id="form" eyebrow="Your details">
        <div className="max-w-3xl">
          <TalentJoinForm />
        </div>
      </Band>
    </>
  );
}
