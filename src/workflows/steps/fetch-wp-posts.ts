import { MESSY_WP_FIXTURES, type MessyWpPost } from "@/fixtures/messy-wp-posts";

const PAGE_SIZE = 2;

/**
 * Stands in for a paginated WP REST API fetch
 * (`/wp-json/wp/v2/posts?per_page=...&page=...`) against the seeded
 * fixture set, so the pagination shape matches what a real WP source
 * would require without depending on a live site for the demo.
 */
export async function fetchWpPostsPage(
  siteId: string,
  page: number,
): Promise<{ posts: MessyWpPost[]; hasMore: boolean }> {
  "use step";

  void siteId;

  const start = (page - 1) * PAGE_SIZE;
  const posts = MESSY_WP_FIXTURES.slice(start, start + PAGE_SIZE);

  return {
    posts,
    hasMore: start + PAGE_SIZE < MESSY_WP_FIXTURES.length,
  };
}
