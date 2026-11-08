import type { Metadata } from "next";
import { TakeoverHero } from "@/components/takeover/takeover-hero";
import {
  AudienceSection,
  BonusesSection,
  BrandsSection,
  ClosingSection,
  ExpectationsSection,
  GuaranteeSection,
  OwnershipSection,
  PhasesSection,
  PlanSection,
  ScoreboardSection,
  TermsSection,
} from "@/components/takeover/takeover-sections";

export const metadata: Metadata = {
  title: "The 90-Day Brand Takeover | GN Labs",
  description:
    "A free website, 20 graphics and 6 videos a month, and a promo campaign, built and run for you. ₱4,000 a month, 8 founding slots.",
};

export default function TakeoverPage() {
  return (
    <>
      <TakeoverHero
        primary={{ href: "#claim", label: "Claim a founding slot" }}
        secondary={{ href: "#plan", label: "See what is included" }}
      />
      <AudienceSection />
      <BrandsSection />
      <PlanSection />
      <PhasesSection />
      <BonusesSection />
      <ExpectationsSection />
      <ScoreboardSection />
      <OwnershipSection />
      <GuaranteeSection />
      <TermsSection />
      <ClosingSection />
    </>
  );
}
