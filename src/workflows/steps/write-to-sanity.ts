import { createClient } from "@sanity/client";
import type { MessyWpPost } from "@/fixtures/messy-wp-posts";
import type { ResolvedMediaRef } from "./resolve-media";

export type WriteToSanityResult = { written: boolean; reason?: string };

export async function writeToSanity(input: {
  post: MessyWpPost;
  orgId: string;
  siteId: string;
  // AI-classified content matches ClassifyPostResult["portableText"], but a
  // human-edited submission from the review UI can't be type-guaranteed to
  // match that shape, so this accepts either.
  portableText: unknown;
  media: ResolvedMediaRef[];
}): Promise<WriteToSanityResult> {
  "use step";

  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET;
  const token = process.env.SANITY_API_TOKEN;

  if (!projectId || !dataset || !token) {
    return { written: false, reason: "Sanity project not configured yet" };
  }

  const sanity = createClient({
    projectId,
    dataset,
    token,
    apiVersion: "2025-02-19",
    useCdn: false,
  });

  await sanity.createOrReplace({
    _id: `wp-post-${input.post.id}`,
    _type: "post",
    title: input.post.title,
    body: input.portableText,
    media: input.media,
    orgId: input.orgId,
    siteId: input.siteId,
    wpPostId: String(input.post.id),
  });

  return { written: true };
}
