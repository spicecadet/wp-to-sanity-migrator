import type { MessyWpMediaRef } from "@/fixtures/messy-wp-posts";

export type ResolvedMediaRef = { id: number; sanityAssetId: string | null };

/**
 * Real media resolution (download from WP, dedupe, re-upload to Sanity's
 * asset pipeline or S3/R2) is the multi-cloud integration milestone. For
 * now this proves the workflow shape: broken source URLs are surfaced as
 * unresolved rather than silently dropped or silently written.
 */
export async function resolveMedia(
  mediaRefs: MessyWpMediaRef[],
  siteId: string,
): Promise<{ resolved: ResolvedMediaRef[]; broken: MessyWpMediaRef[] }> {
  "use step";

  void siteId;

  const resolved: ResolvedMediaRef[] = [];
  const broken: MessyWpMediaRef[] = [];

  for (const ref of mediaRefs) {
    if (ref.broken) {
      broken.push(ref);
      resolved.push({ id: ref.id, sanityAssetId: null });
      continue;
    }
    resolved.push({ id: ref.id, sanityAssetId: `image-fixture-${ref.id}` });
  }

  return { resolved, broken };
}
