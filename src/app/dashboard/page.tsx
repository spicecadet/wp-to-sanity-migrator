import { auth } from "@clerk/nextjs/server";
import { CreateOrganization } from "@clerk/nextjs";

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

      <section className="mt-10 rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
        <p className="text-sm text-slate-300">
          No connected sites or migration jobs yet for this workspace.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Job and audit persistence, and the &quot;connect a WordPress
          site&quot; flow, are the next milestones.
        </p>
      </section>
    </main>
  );
}
