import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const secret = url.searchParams.get("secret");
  const siteId = url.searchParams.get("siteId");
  const wpPostId = url.searchParams.get("wpPostId");

  if (secret !== process.env.SANITY_PREVIEW_SECRET) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }
  if (!siteId || !wpPostId) {
    return NextResponse.json(
      { error: "Missing siteId or wpPostId" },
      { status: 400 },
    );
  }

  const draft = await draftMode();
  draft.enable();

  redirect(`/site/${siteId}/${wpPostId}`);
}
