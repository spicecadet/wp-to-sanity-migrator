import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { getSiteById } from "@/db/queries";
import { getDraftSanityClient, getPublicSanityClient } from "@/lib/sanity-client";
import { PortableTextBody } from "@/components/portable-text-body";

export const revalidate = 60;

type SitePost = { _id: string; title: string; body: unknown };

const POST_QUERY = `*[_type == "post" && siteId == $siteId && wpPostId == $wpPostId][0]{ _id, title, body }`;

export default async function SitePostPage({
  params,
}: PageProps<"/site/[siteId]/[wpPostId]">) {
  const { siteId, wpPostId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();

  const { isEnabled: isDraft } = await draftMode();
  const sanity = isDraft ? getDraftSanityClient() : getPublicSanityClient();
  const post = sanity
    ? await sanity.fetch<SitePost | null>(POST_QUERY, { siteId, wpPostId })
    : null;

  if (!post) notFound();

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {isDraft && (
        <div className="bg-amber-400 px-6 py-2 text-center text-xs font-semibold uppercase tracking-wide text-amber-950">
          Draft preview — this content may not be published yet
        </div>
      )}
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link
          href={`/site/${siteId}`}
          className="text-sm text-violet-600 hover:text-violet-700"
        >
          &larr; {site.name}
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
          {post.title}
        </h1>
        <div className="mt-8">
          <PortableTextBody blocks={post.body} />
        </div>
      </div>
    </main>
  );
}
