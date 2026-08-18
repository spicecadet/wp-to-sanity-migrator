import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditEvents, migrationJobs, postRecords } from "@/db/schema";

/**
 * Applies a human's decision to a paused post_record once the review hook
 * resumes: updates the record, logs the decision, and moves the job's
 * counters from "pending review" into "migrated" or "skipped".
 */
export async function resolvePostReview(input: {
  postRecordId: string;
  jobId: string;
  orgId: string;
  status: "approved" | "edited" | "rejected";
  content: unknown;
  written: boolean;
  reviewerId: string;
}) {
  "use step";

  await db
    .update(postRecords)
    .set({
      status: input.status,
      transformedContent:
        input.status === "edited" ? input.content : undefined,
      reviewedBy: input.reviewerId,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(postRecords.id, input.postRecordId));

  await db.insert(auditEvents).values({
    orgId: input.orgId,
    jobId: input.jobId,
    postRecordId: input.postRecordId,
    actorId: input.reviewerId,
    action: `post.${input.status}`,
    detail: { written: input.written },
  });

  const migrated = input.status !== "rejected" && input.written ? 1 : 0;
  const skipped = input.status === "rejected" ? 1 : 0;

  await db
    .update(migrationJobs)
    .set({
      reviewCount: sql`${migrationJobs.reviewCount} - 1`,
      migratedCount: sql`${migrationJobs.migratedCount} + ${migrated}`,
      skippedCount: sql`${migrationJobs.skippedCount} + ${skipped}`,
    })
    .where(eq(migrationJobs.id, input.jobId));
}
