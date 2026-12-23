import "server-only";

import { adminDb } from "./firebase-admin.ts";

export interface Job {
  slug: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  employmentType: string;
  postedAt: string;
  summary: string;
  description: string;
  tags: string[];
  isExample?: boolean;
}

// The public job list. Only the team writes to it: the "post a job" form saves
// to `labs_job_requests` instead, and a request appears here once someone has
// reviewed it and copied it over.
const JOBS_COLLECTION = "labs_jobs";

/**
 * The public fields of a job document, or null when it has no usable address
 * or title. Everything else stays out of the pages, such as the contact email
 * on a request that was copied over whole.
 */
export function toJob(data: Record<string, unknown>): Job | null {
  const text = (key: string) => (typeof data[key] === "string" ? data[key].trim() : "");
  const slug = text("slug");
  const title = text("title");
  if (!slug || slug.includes("/") || !title) return null;

  const postedAt = data.postedAt as { toDate?: () => Date } | null | undefined;
  return {
    slug,
    title,
    company: text("company"),
    location: text("location"),
    remote: data.remote === true,
    employmentType: text("employmentType"),
    // The Firebase console saves dates as timestamps.
    postedAt: postedAt?.toDate ? postedAt.toDate().toISOString().slice(0, 10) : text("postedAt"),
    summary: text("summary"),
    description: text("description"),
    tags: Array.isArray(data.tags) ? data.tags.filter((tag) => typeof tag === "string") : [],
    isExample: data.isExample === true,
  };
}

function readJobs(snapshot: FirebaseFirestore.QuerySnapshot): Job[] {
  return snapshot.docs.flatMap((doc) => {
    const job = toJob(doc.data());
    if (!job) console.warn("[data] skipped a job without a slug or title", { id: doc.id });
    return job ?? [];
  });
}

export async function getJobs(): Promise<Job[]> {
  try {
    // Sorted in memory rather than via Firestore's own `.orderBy("postedAt")`:
    // orderBy silently drops any document missing that field from the
    // result set entirely, and there's no admin UI yet guaranteeing every
    // manually-inserted job document has it. Sorting here means a job
    // without a valid postedAt still shows up (just sorted last), instead
    // of vanishing with no error.
    const snapshot = await adminDb().collection(JOBS_COLLECTION).get();
    const jobs = readJobs(snapshot);
    return jobs.sort((a, b) => {
      const aTime = Date.parse(a.postedAt);
      const bTime = Date.parse(b.postedAt);
      if (Number.isNaN(aTime) && Number.isNaN(bTime)) return 0;
      if (Number.isNaN(aTime)) return 1;
      if (Number.isNaN(bTime)) return -1;
      return bTime - aTime;
    });
  } catch (error) {
    // Missing collection / unreachable Firestore: fall back to an empty
    // data set instead of throwing, so pages can still render an empty
    // state.
    console.warn("[data] could not read jobs from Firestore", error);
    return [];
  }
}

export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  try {
    return readJobs(await adminDb().collection(JOBS_COLLECTION).where("slug", "==", slug).limit(1).get())[0];
  } catch (error) {
    console.warn("[data] could not read a job from Firestore", error);
    return undefined;
  }
}
