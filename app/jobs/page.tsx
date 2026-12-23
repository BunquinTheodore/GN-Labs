import type { Metadata } from "next";
import { Band, Box, BoxBody, ButtonLink } from "@/components/deck/primitives";
import { JobList } from "@/components/job-list";
import { getJobs } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "Jobs | GN Labs",
  description: "Open roles and talent opportunities from GN Labs.",
};

// Keeps the rendered list bounded even if the Firestore-backed role list
// grows well past a single screen.
const MAX_VISIBLE_JOBS = 40;

export default async function JobsPage() {
  const allJobs = await getJobs();
  const jobs = allJobs.slice(0, MAX_VISIBLE_JOBS);

  return (
    <>
      <Band
        theme="dark"
        headingLevel="h1"
        id="jobs"
        eyebrow="Careers"
        title="Jobs"
        intro="Roles from GN Labs and companies building with us."
        actions={
          <>
            <ButtonLink href="/jobs/join">Join the talent list</ButtonLink>
            <ButtonLink href="/jobs/post" variant="outline">
              Post a job
            </ButtonLink>
          </>
        }
      />

      <Band theme="light" id="open-roles" eyebrow="Open roles">
        {jobs.length === 0 ? (
          <Box as="div" title="No open roles right now" className="py-16">
            <BoxBody>
              Check back soon, or join the talent list so we can reach you
              when a role fits.
            </BoxBody>
            <ButtonLink href="/jobs/join" className="mt-3">
              Join the talent list
            </ButtonLink>
          </Box>
        ) : (
          <JobList
            jobs={jobs.map(({ slug, title, company, location, remote, employmentType, summary, isExample }) => ({
              slug, title, company, location, remote, employmentType, summary, isExample,
            }))}
          />
        )}
      </Band>
    </>
  );
}
