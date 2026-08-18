import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { migrationJobs, postRecords, sites } from "./schema";

export function listSitesForOrg(orgId: string) {
  return db
    .select()
    .from(sites)
    .where(eq(sites.orgId, orgId))
    .orderBy(desc(sites.createdAt));
}

export async function createSite(
  orgId: string,
  input: { name: string; wpUrl: string; confidenceThreshold?: number },
) {
  const [site] = await db
    .insert(sites)
    .values({
      orgId,
      name: input.name,
      wpUrl: input.wpUrl,
      ...(input.confidenceThreshold !== undefined
        ? { confidenceThreshold: input.confidenceThreshold }
        : {}),
    })
    .returning();

  return site;
}

export async function getSiteForOrg(orgId: string, siteId: string) {
  const [site] = await db
    .select()
    .from(sites)
    .where(and(eq(sites.orgId, orgId), eq(sites.id, siteId)))
    .limit(1);

  return site;
}

export async function getSiteById(siteId: string) {
  const [site] = await db
    .select()
    .from(sites)
    .where(eq(sites.id, siteId))
    .limit(1);

  return site;
}

export async function createMigrationJob(orgId: string, siteId: string) {
  const [job] = await db
    .insert(migrationJobs)
    .values({ orgId, siteId })
    .returning();

  return job;
}

export async function setJobWorkflowRunId(jobId: string, runId: string) {
  await db
    .update(migrationJobs)
    .set({ workflowRunId: runId })
    .where(eq(migrationJobs.id, jobId));
}

export function listJobsForOrg(orgId: string) {
  return db
    .select({
      id: migrationJobs.id,
      status: migrationJobs.status,
      totalPosts: migrationJobs.totalPosts,
      migratedCount: migrationJobs.migratedCount,
      reviewCount: migrationJobs.reviewCount,
      skippedCount: migrationJobs.skippedCount,
      createdAt: migrationJobs.createdAt,
      completedAt: migrationJobs.completedAt,
      siteName: sites.name,
      siteId: sites.id,
    })
    .from(migrationJobs)
    .innerJoin(sites, eq(sites.id, migrationJobs.siteId))
    .where(eq(migrationJobs.orgId, orgId))
    .orderBy(desc(migrationJobs.createdAt));
}

export function listNeedsReviewForOrg(orgId: string) {
  return db
    .select()
    .from(postRecords)
    .where(
      and(
        eq(postRecords.orgId, orgId),
        eq(postRecords.status, "needs_review"),
      ),
    )
    .orderBy(asc(postRecords.createdAt));
}

export function listPostRecordsForOrg(orgId: string) {
  return db
    .select()
    .from(postRecords)
    .where(eq(postRecords.orgId, orgId))
    .orderBy(asc(postRecords.createdAt));
}

export async function getPostRecordForOrg(orgId: string, postRecordId: string) {
  const [record] = await db
    .select()
    .from(postRecords)
    .where(
      and(eq(postRecords.orgId, orgId), eq(postRecords.id, postRecordId)),
    )
    .limit(1);

  return record;
}
