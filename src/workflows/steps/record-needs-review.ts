import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { auditEvents, migrationJobs, postRecords } from "@/db/schema";
import type { MessyWpPost } from "@/fixtures/messy-wp-posts";
import type { ClassifyPostResult } from "./classify-post";

/**
 * Persists a low-confidence post as "needs_review" before the workflow
 * pauses on the review hook, so the dashboard can show it immediately
 * rather than only after a human has already acted on it.
 */
export async function recordNeedsReview(input: {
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
      status: "needs_review",
      confidence: input.classified.confidence,
      issues: input.issues,
      originalHtml: input.post.contentHtml,
      transformedContent: input.classified.portableText,
      autoApproved: false,
    })
    .returning();

  await db.insert(auditEvents).values({
    orgId: input.orgId,
    jobId: input.jobId,
    postRecordId: record.id,
    actorId: "system",
    action: "post.flagged_for_review",
    detail: {
      confidence: input.classified.confidence,
      issueCount: input.issues.length,
    },
  });

  await db
    .update(migrationJobs)
    .set({
      totalPosts: sql`${migrationJobs.totalPosts} + 1`,
      reviewCount: sql`${migrationJobs.reviewCount} + 1`,
    })
    .where(eq(migrationJobs.id, input.jobId));

  return record;
}
