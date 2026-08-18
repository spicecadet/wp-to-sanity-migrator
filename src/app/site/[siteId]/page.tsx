import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteById } from "@/db/queries";
import { getPublicSanityClient } from "@/lib/sanity-client";

export const revalidate = 60;

type SitePost = { _id: string; title: string; wpPostId: string };

export default async function SiteHomePage({
  params,
}: PageProps<"/site/[siteId]">) {
  const { siteId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();

  const sanity = getPublicSanityClient();
  const posts = sanity
    ? await sanity.fetch<SitePost[]>(
        `*[_type == "post" && siteId == $siteId] | order(_createdAt desc){ _id, title, wpPostId }`,
        { siteId },
      )
    : [];

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-600">
          Live site
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {site.name}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Migrated from {site.wpUrl}
        </p>

        {posts.length === 0 ? (
          <p className="mt-10 text-sm text-slate-500">
            {sanity
              ? "No posts published yet."
              : "Sanity isn't configured yet, so there's nothing to show here."}
          </p>
        ) : (
          <ul className="mt-10 flex flex-col divide-y divide-slate-200">
            {posts.map((post) => (
              <li key={post._id} className="py-4">
                <Link
                  href={`/site/${siteId}/${post.wpPostId}`}
                  className="text-lg font-medium text-slate-900 hover:text-violet-600"
                >
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
