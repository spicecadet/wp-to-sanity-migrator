import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditEvents, migrationJobs, postRecords } from "@/db/schema";
import type { MessyWpPost } from "@/fixtures/messy-wp-posts";
import type { ClassifyPostResult } from "./classify-post";

/**
 * Records a post that passed the confidence threshold and was written to
 * Sanity automatically, with no human in the loop. Low-confidence posts
 * take the pause-for-review path instead — see record-needs-review.ts and
 * resolve-post-review.ts.
 */
export async function recordPostOutcome(input: {
  jobId: string;
  orgId: string;
  post: MessyWpPost;
  classified: ClassifyPostResult;
  issues: string[];
}) {
  "use step";

  const [record] = await db
    .insert(postRecords)
    .values({
      orgId: input.orgId,
      jobId: input.jobId,
      wpPostId: String(input.post.id),
      title: input.post.title,
      status: "auto_migrated",
      confidence: input.classified.confidence,
      issues: input.issues,
      originalHtml: input.post.contentHtml,
      transformedContent: input.classified.portableText,
      autoApproved: true,
    })
    .returning();

  await db.insert(auditEvents).values({
    orgId: input.orgId,
    jobId: input.jobId,
    postRecordId: record.id,
    actorId: "system",
    action: "post.auto_migrated",
    detail: {
      confidence: input.classified.confidence,
      issueCount: input.issues.length,
    },
  });

  await db
    .update(migrationJobs)
    .set({
      totalPosts: sql`${migrationJobs.totalPosts} + 1`,
      migratedCount: sql`${migrationJobs.migratedCount} + 1`,
    })
    .where(eq(migrationJobs.id, input.jobId));
}
