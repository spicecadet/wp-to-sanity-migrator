# WordPress → Sanity Migration Platform

A self-serve, multi-tenant platform that migrates messy WordPress content into a modern Sanity + Next.js stack. An AI step handles the transform (broken shortcodes, inconsistent custom fields, page-builder markup); anything it isn't confident about pauses for a human to approve, edit, or reject before it's published.

## How it works

1. Sign in, connect a WordPress site, and start a migration job from the dashboard.
2. A durable workflow fetches posts, classifies each one with an LLM (structured content + a confidence score + flagged issues), resolves media, and writes to Sanity.
3. Posts below the site's confidence threshold pause the job and show up in "Needs review" until someone approves, edits, or rejects them.
4. The result is a live site at `/site/[siteId]`, kept fresh via ISR and a Sanity webhook — publishing an edit in Sanity updates it without a redeploy.

## Stack

- **Next.js 16** (App Router) on Vercel
- **Clerk** — auth and org-scoped workspaces
- **Postgres (Neon)** via Drizzle ORM — sites, jobs, per-post review state, audit log
- **Vercel Workflow DevKit** — the durable migration pipeline, including the human-review pause/resume
- **AI SDK + AI Gateway** — classification, with a same-provider and cross-provider fallback chain
- **Sanity** — target CMS
- **ISR + Draft Mode** — the resulting public site

## Getting started

```bash
npm install
npm run db:migrate   # apply the Drizzle schema to your Postgres database
npm run dev
```

You'll need a `.env.local` — see `.env.example` for the full list and where to get each value (Clerk, Neon/Postgres, AI Gateway, Sanity).

## Project structure

```
src/app/dashboard/    the product UI — connect sites, run jobs, review queue
src/app/site/         the public migrated site (no auth)
src/app/api/          route handlers: start a migration, resolve a review, Sanity webhook, draft mode
src/workflows/        the durable workflow and its steps (fetch, classify, resolve media, write, persist)
src/db/               Drizzle schema and queries
src/fixtures/         seeded "messy WordPress" content used for demo runs
```
