import { defineHook } from "workflow";
import { fetchWpPostsPage } from "./steps/fetch-wp-posts";
import { classifyPost } from "./steps/classify-post";
import { resolveMedia } from "./steps/resolve-media";
import { writeToSanity } from "./steps/write-to-sanity";
import { setJobStatus } from "./steps/set-job-status";
import { recordPostOutcome } from "./steps/record-post-outcome";
import { recordNeedsReview } from "./steps/record-needs-review";
import { resolvePostReview } from "./steps/resolve-post-review";

export const postReviewHook = defineHook<{
  decision: "approved" | "edited" | "rejected";
  content?: unknown;
  reviewerId: string;
}>();

export async function migrateSiteWorkflow(
  jobId: string,
  orgId: string,
  siteId: string,
  confidenceThreshold: number,
) {
  "use workflow";

  await setJobStatus(jobId, "running");

  let totalProcessed = 0;

  try {
    let page = 1;

    while (true) {
      const { posts, hasMore } = await fetchWpPostsPage(siteId, page);
      if (posts.length === 0) break;

      for (const post of posts) {
        const classified = await classifyPost(post);
        const media = await resolveMedia(post.mediaRefs, siteId);
        const passesThreshold = classified.confidence >= confidenceThreshold;

        const mediaIssues = media.broken.map(
          (ref) => `Media #${ref.id} could not be resolved (broken source URL)`,
        );

        if (passesThreshold) {
          const writeResult = await writeToSanity({
            post,
            orgId,
            siteId,
            portableText: classified.portableText,
            media: media.resolved,
          });

          await recordPostOutcome({
            jobId,
            orgId,
            post,
            classified,
            issues: [
              ...classified.issues,
              ...mediaIssues,
              ...(writeResult.written
                ? []
                : [
                    `Sanity write skipped: ${writeResult.reason ?? "not configured"}`,
                  ]),
            ],
          });

          totalProcessed += 1;
          continue;
        }

        // Low confidence: persist as pending, then pause the job until a
        // human approves, edits, or rejects it from the dashboard.
        const record = await recordNeedsReview({
          jobId,
          orgId,
          post,
          classified,
          issues: [...classified.issues, ...mediaIssues],
        });

        await setJobStatus(jobId, "paused");

        const decision = await postReviewHook.create({
          token: `${jobId}:${post.id}`,
        });

        await setJobStatus(jobId, "running");

        let writeResult: { written: boolean; reason?: string } = {
          written: false,
        };
        if (decision.decision !== "rejected") {
          writeResult = await writeToSanity({
            post,
            orgId,
            siteId,
            portableText:
              decision.decision === "edited"
                ? decision.content
                : classified.portableText,
            media: media.resolved,
          });
        }

        await resolvePostReview({
          postRecordId: record.id,
          jobId,
          orgId,
          status: decision.decision,
          content: decision.content,
          written: writeResult.written,
          reviewerId: decision.reviewerId,
        });

        totalProcessed += 1;
      }

      if (!hasMore) break;
      page += 1;
    }
  } catch (error) {
    await setJobStatus(jobId, "failed");
    throw error;
  }

  await setJobStatus(jobId, "completed");

  return { jobId, totalProcessed };
}
