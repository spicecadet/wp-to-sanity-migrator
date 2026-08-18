import { createClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET;

export const sanityConfigured = Boolean(projectId && dataset);

/**
 * Read client for the public site. `useCdn: true` serves cached, fast
 * reads for anonymous visitors — freshness comes from ISR + the publish
 * webhook, not from hitting the live API on every request.
 */
export function getPublicSanityClient() {
  if (!projectId || !dataset) return null;

  return createClient({
    projectId,
    dataset,
    apiVersion: "2025-02-19",
    useCdn: true,
    perspective: "published",
  });
}

/**
 * Draft-aware client for Draft Mode: bypasses the CDN and reads the
 * `drafts` perspective so an editor previewing an unpublished change in
 * Sanity Studio sees it immediately.
 */
export function getDraftSanityClient() {
  if (!projectId || !dataset || !process.env.SANITY_API_TOKEN) return null;

  return createClient({
    projectId,
    dataset,
    apiVersion: "2025-02-19",
    useCdn: false,
    perspective: "drafts",
    token: process.env.SANITY_API_TOKEN,
  });
}
