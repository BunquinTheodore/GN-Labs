import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, MapPin, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Band, Box, BoxBody, ButtonLink } from "@/components/deck/primitives";
import { Panel } from "@/components/panel";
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
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <Panel
                key={job.slug}
                as="article"
                className="flex flex-col gap-4 [content-visibility:auto] [contain-intrinsic-size:0_280px]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl text-mist">
                      <Link href={`/jobs/${job.slug}`} className="underline-offset-6 hover:underline">
                        {job.title}
                      </Link>
                    </h2>
                    <p className="deck-eyebrow deck-eyebrow-muted mt-2">{job.company}</p>
                  </div>
                  {job.isExample && <Badge variant="outline" className="border-mist">Example</Badge>}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-mist-dim">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {job.location}
                    {job.remote ? " (remote)" : ""}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="size-3.5" aria-hidden="true" />
                    {job.employmentType}
                  </span>
                </div>

                <p className="deck-body">{job.summary}</p>

                <div className="mt-auto pt-2">
                  <ButtonLink href={`/jobs/${job.slug}`} variant="outline" size="sm">
                    View role
                    <ArrowRight aria-hidden="true" />
                  </ButtonLink>
                </div>
              </Panel>
            ))}
          </div>
        )}
      </Band>
    </>
  );
}
