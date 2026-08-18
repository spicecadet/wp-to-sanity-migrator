import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { start } from "workflow/api";
import { migrateSiteWorkflow } from "@/workflows/migrate-site";
import {
  createMigrationJob,
  getSiteForOrg,
  setJobWorkflowRunId,
} from "@/db/queries";

export async function POST(request: Request) {
  const { orgId } = await auth();
  if (!orgId) {
    return NextResponse.json({ error: "No active organization" }, { status: 401 });
  }

  const { siteId } = await request.json();
  const site = await getSiteForOrg(orgId, siteId);
  if (!site) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const job = await createMigrationJob(orgId, site.id);

  const run = await start(migrateSiteWorkflow, [
    job.id,
    orgId,
    site.id,
    site.confidenceThreshold,
  ]);

  await setJobWorkflowRunId(job.id, run.runId);

  return NextResponse.json({ jobId: job.id, runId: run.runId });
}
