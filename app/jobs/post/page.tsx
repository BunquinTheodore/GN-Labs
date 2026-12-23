import type { Metadata } from "next";
import { ArrowDown } from "lucide-react";
import { Band, ButtonLink } from "@/components/deck/primitives";
import { JobPostForm } from "@/components/job-post-form";

export const metadata: Metadata = {
  title: "Post a Job | GN Labs",
  description:
    "Submit a job for the GN Labs job board. Submissions are reviewed before they go live.",
};

export default function PostJobPage() {
  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="page"
        eyebrow="For employers"
        title="Post a job"
        intro="Submit a role for the GN Labs job board. Every submission is reviewed by our team and requires admin approval before it is published."
        actions={
          <ButtonLink href="#form">
            Your details
            <ArrowDown aria-hidden="true" />
          </ButtonLink>
        }
      />
      <Band theme="light" id="form" eyebrow="Your details">
        <div className="max-w-3xl">
          <JobPostForm />
        </div>
      </Band>
    </>
  );
}
