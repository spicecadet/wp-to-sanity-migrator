import { auth } from "@clerk/nextjs/server";
import { CreateOrganization } from "@clerk/nextjs";
import {
  listJobsForOrg,
  listNeedsReviewForOrg,
  listSitesForOrg,
} from "@/db/queries";
import { connectSite } from "./actions";
import { StartMigrationButton } from "./start-migration-button";
import { ReviewItem } from "./review-item";

const jobStatusLabel: Record<string, string> = {
  queued: "Queued",
  running: "Running",
  paused: "Paused",
  completed: "Completed",
  failed: "Failed",
};

export default async function DashboardPage() {
  const { orgId, orgSlug } = await auth();

  if (!orgId) {
    return (
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <h1 className="text-xl font-semibold text-white">
          Create or select a workspace
        </h1>
        <p className="text-sm text-slate-400">
          Sites, migration jobs, and review history are scoped to an
          organization. Create one to continue.
        </p>
        <CreateOrganization afterCreateOrganizationUrl="/dashboard" />
      </main>
    );
  }

  const [orgSites, jobs, needsReview] = await Promise.all([
    listSitesForOrg(orgId),
    listJobsForOrg(orgId),
    listNeedsReviewForOrg(orgId),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 md:px-10">
      <header className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
          {orgSlug ?? orgId}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white md:text-3xl">
          Migration dashboard
        </h1>
      </header>

      <section className="mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr]">
        <form
          action={connectSite}
          className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-6"
        >
          <h2 className="text-lg font-semibold text-white">
            Connect a WordPress site
          </h2>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Site name
            <input
              name="name"
              required
              placeholder="Acme Blog"
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            WordPress URL
            <input
              name="wpUrl"
              required
              type="url"
              placeholder="https://acme.com"
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="mt-2 rounded-full bg-violet-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-violet-300"
          >
            Connect site
          </button>
        </form>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-lg font-semibold text-white">
            Connected sites
          </h2>
          {orgSites.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">
              No connected sites yet for this workspace. Connect one to start
              a migration.
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {orgSites.map((site) => (
                <li
                  key={site.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-950/60 p-4"
                >
                  <div>
                    <p className="font-medium text-white">{site.name}</p>
                    <p className="text-sm text-slate-400">{site.wpUrl}</p>
                  </div>
                  <StartMigrationButton siteId={site.id} />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-xs text-slate-500">
            Migrations run against seeded &quot;messy WordPress&quot; fixture
            content until a real site connection is wired in.
          </p>
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-semibold text-white">Migration jobs</h2>
        {jobs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No migration jobs yet. Start one from a connected site above.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {jobs.map((job) => (
              <li
                key={job.id}
                className="rounded-xl border border-white/10 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium text-white">{job.siteName}</p>
                  <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.1em] text-violet-200">
                    {jobStatusLabel[job.status] ?? job.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {job.totalPosts} posts processed &middot;{" "}
                  {job.migratedCount} auto-migrated &middot; {job.reviewCount}{" "}
                  need review
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-semibold text-white">Needs review</h2>
        {needsReview.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            Nothing pending review right now.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {needsReview.map((record) => (
              <ReviewItem
                key={record.id}
                postRecordId={record.id}
                title={record.title}
                confidence={record.confidence}
                issues={record.issues}
                transformedContent={record.transformedContent}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
