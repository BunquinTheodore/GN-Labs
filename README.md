# GN Labs

## 1. Overview

GN Labs is the applied-AI studio site in the GN Ventures family (alongside
GN Club, GN Academy, and GN Media). It positions GN Labs as a small studio
that scopes, builds, and hands off practical AI integrations and
automations for growing businesses, and it exists to (a) explain that
offering, (b) capture leads through a "Book a Consultation" form, and (c) run
a minimal job board (browse roles, post a role for review, join a talent
list). The audience is two-sided: prospective business clients looking for
AI integration help, and prospective hires/freelancers looking at GN Labs
job listings.

## 2. Stack

- **Framework:** Next.js 16.5.3 (App Router, TypeScript, Turbopack dev
  server) on React 19.2.8 / react-dom 19.2.8.
- **Styling:** Tailwind CSS v4 via `@tailwindcss/postcss`, with design
  tokens defined using `@theme inline` in `app/globals.css`. Logo colours
  (lime, cyan, amber) on the layout of the GN Labs proposal deck: scoped
  `.theme-dark` / `.theme-light` bands and the deck classes (`.deck-box`,
  `.deck-title`, `.deck-eyebrow`...). See PLAN.md, "2026-11-08".
- **Component system:** shadcn/ui (`base-nova` style preset per
  `components.json`) built on `@base-ui/react` primitives, plus
  `class-variance-authority` for variants. Local UI primitives live in
  `components/ui/` (`badge.tsx`, `button.tsx`, `input.tsx`, `label.tsx`,
  `select.tsx`, `separator.tsx`, `textarea.tsx`) — note there is no
  `card.tsx`; outlined surfaces use `Box` from
  `components/deck/primitives.tsx` or `Panel` (`components/panel.tsx`).
- **Icons:** `lucide-react`.
- **Fonts:** `next/font/google` (self-hosted at build, not linked
  Google Fonts) — Geist for body text, Space Grotesk for display/headings.
- **Backend/CMS/forms:** No CMS and no admin UI. All four forms
  (consultation, post-a-job, join-talent-list, assessment) post to local
  Next.js Route Handlers under `app/api/`, which share one handler
  (`lib/form-route.ts`) and persist to **Cloud Firestore** — this reuses GN
  Academy's existing Firebase project (same project id / service account) but writes
  to its own `labs_`-prefixed collections (`labs_jobs`, `labs_job_requests`,
  `labs_talent`, `labs_consultations`, `labs_leads`, `labs_limits`) so GN Labs
  data can never collide with GN Academy's own collections in that shared
  project. The admin SDK
  (service account credentials, via `FIREBASE_ADMIN_PROJECT_ID` /
  `FIREBASE_ADMIN_CLIENT_EMAIL` / `FIREBASE_ADMIN_PRIVATE_KEY` env vars)
  bypasses Firestore security rules — there is no client-side Firestore
  access from GN Labs.
  - Every form route validates input, writes one document
    (`labs_consultations`, `labs_job_requests`, `labs_talent` or
    `labs_leads`) and then emails the team inbox. There is no CRM or calendar
    integration. If the Firestore write fails or takes over 8 seconds, the
    routes surface that honestly (`success: false`) rather than faking
    success.
  - Submissions and alert emails are limited per visitor and per form, and all
    servers share the counts through `labs_limits`. On a very busy day the
    emails stop and submissions are only saved, so look in Firestore too. The
    numbers are in `lib/rate-limit.ts` and `lib/submissions.ts`. Raise them
    before an event where many people sign up over one Wi-Fi connection.
  - `POST /api/assessment` validates the onboarding answers from
    `/assessment`, writes a `labs_leads` document
    (email, answers, consent, marketing opt-in, `status: "new"`) and emails
    the team inbox. Leads are read in the Firebase console. The "free AI
    starting plan" promised to the visitor is written and emailed by the
    team by hand; nothing sends it automatically.
  - There is no authentication/accounts system, and no admin UI yet for
    moving a `labs_job_requests` entry into `labs_jobs` or reviewing
    `labs_talent` signups — see "What's missing" below.

## 3. Structure

### Route map

| Route | File | Description |
|---|---|---|
| `/` | `app/page.tsx` | Home: hero with "Book a Consultation" / "See services" CTAs, three-pillar feature grid (Process automation / AI integration / Measurable rollout), and an About-teaser section. |
| `/about` | `app/about/page.tsx` | About page: mission blurb, team-photo placeholder slot, two "values" cards. |
| `/services` | `app/services/page.tsx` | Services page: 3-step approach (Scope / Pilot / Rollout) plus an explicit "detailed service list: to be confirmed" placeholder card linking to `/consultation`. |
| `/consultation` | `app/consultation/page.tsx` | Consultation booking form page (renders `ConsultationForm`). |
| `/jobs` | `app/jobs/page.tsx` | Job listing page; reads the `labs_jobs` Firestore collection via `lib/jobs.ts`; shows an empty state if there are no jobs, and an "Example" badge/banner when listings are placeholders. |
| `/jobs/[slug]` | `app/jobs/[slug]/page.tsx` | Job detail page; every job is built with the site (`generateStaticParams`), and any other address is a 404. |
| `/jobs/post` | `app/jobs/post/page.tsx` | "Post a job" request form (renders `JobPostForm`); submissions require manual admin approval. |
| `/jobs/join` | `app/jobs/join/page.tsx` | "Join the talent list" form (renders `TalentJoinForm`). |
| `POST /api/consultation` | `app/api/consultation/route.ts` | Validates and writes a `labs_consultations` Firestore document, then emails the team inbox. |
| `POST /api/jobs/post` | `app/api/jobs/post/route.ts` | Validates and writes a pending job-post request document to the `labs_job_requests` collection. |
| `POST /api/jobs/join` | `app/api/jobs/join/route.ts` | Validates and writes a talent signup document to the `labs_talent` collection. |

### Key directories

- `components/` — `site-nav.tsx` (sticky black nav with accessible mobile
  menu), `site-footer.tsx`, `deck/primitives.tsx` (Band, Box, NumberedBox,
  PriceTag, ButtonLink: what every page is built from), `panel.tsx`,
  `takeover/` (the 90-Day Brand Takeover offer), `consultation-form.tsx`,
  `job-post-form.tsx`, `talent-join-form.tsx`.
- `components/ui/` — shadcn/ui primitives (badge, button, input, label,
  select, separator, textarea).
- `lib/form-route.ts` and `lib/submissions.ts` — the handler behind every form
  route, and the storage and limits behind that.
- `lib/jobs.ts` — reads the job list: `getJobs` and `getJobBySlug` return only
  the public fields of a job; `getJobs` sorts results in memory (rather than
  via Firestore's own `.orderBy("postedAt")`) so a manually-inserted job document missing that
  field still shows up instead of silently being dropped, and falls back
  to an empty array with a logged warning if Firestore is unreachable.
- `lib/firebase-admin.ts` — lazily-initialized Firebase Admin SDK app/
  Firestore client, credentialed via `FIREBASE_ADMIN_PROJECT_ID` /
  `FIREBASE_ADMIN_CLIENT_EMAIL` / `FIREBASE_ADMIN_PRIVATE_KEY`. Reuses GN
  Academy's Firebase project; all GN Labs data lives in `labs_`-prefixed
  collections in that same project.
- `lib/utils.ts` — re-exports `cn` from the `cn` package.
- Firestore collections (the "database" for the job board and
  consultation form; there is no `data/` directory anymore) — `labs_jobs`,
  `labs_job_requests`, `labs_talent`, `labs_consultations`, `labs_leads`, and
  `labs_limits` (counts only, no personal data).
- `app/globals.css` — black and white design tokens (the legacy
  `--lime`/`--cyan`/`--amber` names all resolve to the foreground color)
  and the deck system.
- `lib/takeover-content.ts` — all copy for the `/takeover` offer page.

## 4. What exists

- Fully built marketing home page (`/`) with hero, 3-pillar feature grid,
  and an About teaser section — content is real copy, not lorem ipsum.
- `/about` and `/services` pages with real copy for the parts that are
  decided (mission, values, 3-step engagement approach).
- A working, client-validated + server-validated **consultation form**
  (`components/consultation-form.tsx` + `/api/consultation`) with loading,
  success, and error states, and a budget-range `Select` plus optional
  date field.
- A working **job board v1**:
  - Listing page with populated vs. empty states.
  - Job detail page with static params generation and a 404 for unknown
    slugs.
  - "Post a job" form that submits to a moderation queue (a `labs_job_requests`
    Firestore document, `status: "pending"`) rather than publishing
    immediately — there is no admin UI or automated path from
    `labs_job_requests` into `labs_jobs`; publishing a job today means
    manually writing/copying a document into `labs_jobs` (e.g. via a
    one-off script), then redeploying, because the job pages are built with
    the site.
  - "Join the talent list" form that writes a document to the
    `labs_talent` Firestore collection.
  - 3 clearly TODO-labeled example job listings (seeded directly in
    `labs_jobs`), marked `isExample: true` and shown with an "Example"
    badge in the UI, plus a page-level amber notice when any listing is an
    example.
- Responsive, accessible site nav (`components/site-nav.tsx`): keyboard
  (Escape) close, click-outside close, auto-close on viewport resize past
  the `md` breakpoint, `aria-expanded`/`aria-controls`/`aria-label` on the
  mobile toggle.
- Black and white deck design system in `app/globals.css`, with a
  `prefers-reduced-motion` fallback for the intro splash.
- Honest failure handling on the Firestore-backed API routes: if a write
  throws, the route logs the failure server-side and returns
  `success: false` with a clear message, instead of a fake success.
- A very thorough `PLAN.md` already documenting the architecture, the
  Firestore data-store decision, the API contracts, and the open items
  list below (largely mirrored here).

## 5. What's missing / known gaps

- **`/services` has no confirmed offering list.** `app/services/page.tsx`
  (lines 71–77) contains an explicit `TODO(open item)` comment and renders
  a placeholder "Detailed service list: to be confirmed" card instead of
  real packages/pricing tiers. No pricing or package data exists anywhere
  in the codebase.
- **No real job listings.** All three documents currently in the
  `labs_jobs` Firestore collection are TODO-marked (`"TODO: placeholder
  example listing only..."` in both `summary` and `description` for every
  entry), with fake companies named "Example Company (placeholder)" and
  `isExample: true`. These must be replaced or removed before the job
  board is treated as live; there is currently no real job in the system.
- **No team photo.** Both `app/page.tsx` (lines 123–129) and
  `app/about/page.tsx` (lines 37–42) have a code comment describing an
  icon placeholder slot (`<Users>` icon) to be swapped for
  `public/team-01.jpg` once a real photo exists. `public/` currently only
  contains the default `create-next-app` SVGs (`file.svg`, `globe.svg`,
  `next.svg`, `vercel.svg`, `window.svg`) plus `favicon.ico` — no team
  photo has been added.
- **Job board has no admin/moderation UI.** Approving a pending
  `labs_job_requests` document into `labs_jobs`, or reviewing
  `labs_talent` signups, is a fully manual, out-of-band process — there is
  no `/admin` route or any UI for this anywhere in `app/`. Today, the only
  way to publish a job is to manually write or copy a document into the
  `labs_jobs` Firestore collection (for example with a one-off script
  using the Firebase Admin SDK, or by hand in the Firebase console),
  matching the `Job` shape in `lib/jobs.ts`.
- **Nav has no link to `/`'s "About" anchor consistency check**: the
  home page has an `id="about"` section (`app/page.tsx` line 120) that
  duplicates the separate `/about` route's content almost verbatim —
  worth deciding whether the home-page About section should just summarize
  and link to `/about`, or whether `/about` is redundant.
- **No sitemap/robots/OG image handling** — no `app/sitemap.ts`,
  `app/robots.ts`, or Open Graph image (`opengraph-image`) were found;
  only per-page `<title>`/`<description>` metadata exists.
- **No CI config** was found in the repo (no `.github/workflows`, etc.).
- **Accessibility notes:**
  - Icon-only mobile menu button (`components/site-nav.tsx`) correctly
    has `aria-label`/`aria-expanded`/`aria-controls` — good — but no
    similar audit was done on the `Select` component's accessible name
    beyond the paired `<Label htmlFor="budgetRange">`.
  - Form error messages (`FieldError` components in all three forms) are
    rendered as plain text next to inputs but are not wired via
    `aria-describedby` to the corresponding `<Input>`/`<Textarea>`, so a
    screen reader focused on the field will not automatically announce
    the associated error text.
  - No skip-to-content link before `<SiteNav>` in `app/layout.tsx` for
    keyboard users to bypass the nav.
- **No admin UI over the Firestore data.** `labs_talent` and
  `labs_job_requests` documents can currently only be inspected/edited via
  the Firebase console or a one-off script — there is no in-app view for
  reviewing talent signups or job-post requests.

## 6. Dev

From `package.json`:

```bash
npm install
npm run dev     # next dev (Turbopack) — starts the local dev server
npm run build   # next build — production build
npm run start   # next start — run the production build
npm run lint    # eslint
npm test        # node --test; database tests are skipped without an emulator
```

To include the database tests, run them with the Firestore emulator (needs
Java, and never touches the live project):

```bash
npx firebase-tools emulators:exec --only firestore --project demo-gn-labs "npm test"
```

`firestore.rules` denies browsers all access to the database. After changing
it, publish it to the Firebase project with
`npx firebase-tools deploy --only firestore:rules --project <project id>`.

No custom port is configured anywhere in the repo (no `.env`, no
`-p`/`PORT` flag in `package.json` scripts, no hardcoded port in
`next.config.ts`), so `npm run dev` uses Next.js's default dev port,
**http://localhost:3000**. `PLAN.md`'s "Verification performed" section
confirms `npm run dev` / `next start` were checked against `/`,
`/services`, `/consultation`, `/jobs`, `/jobs/post`, and `/jobs/join`,
all returning HTTP 200, consistent with the default port.

## Changelog

### 2026-12-17: Colour rebrand and lead capture ([PR #1](https://github.com/BunquinTheodore/GN-Labs/pull/1))

- Logo colours (lime, cyan, amber) and full-colour photos restored, approved by the owner. This supersedes the black and white only design from 2026-11-08.
- New `/assessment` page ("Get my free plan"). Leads are saved to Firestore `labs_leads` and announced to the team inbox.
- Added animations, Lenis smooth scroll and a new loading screen.
- Open: nothing sends the promised "AI starting plan" automatically. The team needs to write and email it to each lead.
- Open: if the team notification email fails, the visitor still sees success. Check `labs_leads` for leads that never reached the inbox.
- Open: `components/smooth-scroll.tsx` compares only the pathname on same-page links, so a future link that changes only the query string would not navigate. No current link is affected.
