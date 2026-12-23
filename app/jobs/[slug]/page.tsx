import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Briefcase, MapPin, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Band, ButtonLink } from "@/components/deck/primitives";
import { Panel } from "@/components/panel";
import { getJobBySlug, getJobs } from "@/lib/jobs";

// Every job page is built with the site, like the list that links to it. Any
// other address is a 404 that needs no database call.
export const dynamicParams = false;

export async function generateStaticParams() {
  const jobs = await getJobs();
  return jobs.map((job) => ({ slug: job.slug }));
}

export async function generateMetadata(
  props: PageProps<"/jobs/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const job = await getJobBySlug(slug);

  if (!job) {
    return { title: "Job not found | GN Labs" };
  }

  return {
    title: `${job.title} | GN Labs Jobs`,
    description: job.summary,
  };
}

export default async function JobDetailPage(props: PageProps<"/jobs/[slug]">) {
  const { slug } = await props.params;
  const job = await getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  return (
    <>
      <section aria-labelledby="job-title" className="deck-band theme-dark">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <ButtonLink href="/jobs" variant="ghost" size="sm" className="-ml-4">
            <ArrowLeft aria-hidden="true" />
            Back to jobs
          </ButtonLink>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <p className="deck-eyebrow">{job.company}</p>
            {job.isExample && (
              <Badge variant="outline" className="border-mist">
                Example listing
              </Badge>
            )}
          </div>
          <h1 id="job-title" className="deck-title mt-3">
            {job.title}
          </h1>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-mist-dim">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {job.location}
              {job.remote ? " (remote)" : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <Briefcase className="size-3.5" aria-hidden="true" />
              {job.employmentType}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Posted {job.postedAt}
            </span>
          </div>
        </div>
      </section>

      <Band theme="light" id="role" eyebrow="The role">
        <Panel className="flex flex-col gap-8">
          <p className="deck-body max-w-3xl whitespace-pre-line text-lg">{job.description}</p>

          {job.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {job.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/jobs/join">Join the talent list</ButtonLink>
            <ButtonLink href="/jobs" variant="outline">
              All roles
            </ButtonLink>
          </div>
        </Panel>
      </Band>
    </>
  );
}
