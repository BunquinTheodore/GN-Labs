"use client";

import { useSyncExternalStore } from "react";
import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import { BoxLink } from "@/components/deck/primitives";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Job } from "@/lib/jobs";
import { cn } from "@/lib/utils";

export type ListedJob = Omit<Job, "postedAt" | "description" | "tags">;

const REMOTE = "Remote";
/** Below this, reading the list is quicker than filtering it. */
const FILTER_FROM = 4;

const kindsOf = (job: ListedJob) => [...(job.remote ? [REMOTE] : []), job.employmentType];

// The chosen filter lives in the address, so the browser's Back button and a reload keep it.
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}
const readKind = () => new URLSearchParams(window.location.search).get("type") ?? "";
function choose(kind: string) {
  window.history.replaceState(null, "", kind ? `?type=${encodeURIComponent(kind)}` : window.location.pathname);
  listeners.forEach((listener) => listener());
}

/** The open roles. The page arrives with all of them; the filter only offers kinds that make the list shorter. */
export function JobList({ jobs }: { jobs: ListedJob[] }) {
  const asked = useSyncExternalStore(subscribe, readKind, () => "");
  const kinds = [...new Set([REMOTE, ...jobs.map((job) => job.employmentType)])].filter((kind) => {
    const count = jobs.filter((job) => kindsOf(job).includes(kind)).length;
    return count > 0 && count < jobs.length;
  });
  const kind = kinds.includes(asked) ? asked : "";
  const shown = kind ? jobs.filter((job) => kindsOf(job).includes(kind)) : jobs;

  return (
    <>
      {jobs.length >= FILTER_FROM && kinds.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter roles" className="flex flex-wrap gap-2">
            {["", ...kinds].map((option) => (
              <Button
                key={option}
                variant="outline"
                size="sm"
                aria-pressed={option === kind}
                onClick={() => choose(option)}
                className="aria-pressed:border-lime aria-pressed:bg-lime aria-pressed:text-[#050605] aria-pressed:[--gn-fill:var(--lime)]"
              >
                {option || "All roles"}
              </Button>
            ))}
          </div>
          <p role="status" className="ml-auto text-sm text-mist-dim tabular-nums">
            {shown.length} of {jobs.length} roles
          </p>
        </div>
      )}

      <div className="gn-row-2 grid gap-5 md:grid-cols-2">
        {shown.map((job) => (
          <article
            key={job.slug}
            className="deck-box gn-ink gn-fill group/box flex flex-col gap-4 p-6 [contain-intrinsic-size:0_280px] [content-visibility:auto] sm:p-9"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-2xl text-mist">
                  <BoxLink href={`/jobs/${job.slug}`}>{job.title}</BoxLink>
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

            {/* The whole card is the link; this only shows where it goes. */}
            <div className="mt-auto pt-2" aria-hidden="true">
              <span className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none")}>
                View role
                <ArrowRight className="group-hover/box:translate-x-1.5 group-has-[a:focus-visible]/box:translate-x-1.5" />
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
