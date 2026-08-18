import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { migrationJobs } from "@/db/schema";

type JobStatus = "running" | "paused" | "completed" | "failed";

export async function setJobStatus(jobId: string, status: JobStatus) {
  "use step";

  await db
    .update(migrationJobs)
    .set({
      status,
      // A job can go running -> paused -> running multiple times across
      // review hooks; only the first "running" transition should set
      // startedAt.
      ...(status === "running"
        ? { startedAt: sql`coalesce(${migrationJobs.startedAt}, now())` }
        : {}),
      ...(status === "completed" || status === "failed"
        ? { completedAt: new Date() }
        : {}),
    })
    .where(eq(migrationJobs.id, jobId));
}
