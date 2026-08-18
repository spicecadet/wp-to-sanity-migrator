import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { postReviewHook } from "@/workflows/migrate-site";
import { getPostRecordForOrg } from "@/db/queries";

const DECISIONS = new Set(["approved", "edited", "rejected"]);

export async function POST(request: Request) {
  const { userId, orgId } = await auth();
  if (!userId || !orgId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { postRecordId, decision, content } = await request.json();
  if (!DECISIONS.has(decision)) {
    return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
  }

  // Scoping this lookup to orgId prevents resuming another org's paused
  // review just by guessing a jobId/postId pair.
  const record = await getPostRecordForOrg(orgId, postRecordId);
  if (!record || record.status !== "needs_review") {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const token = `${record.jobId}:${record.wpPostId}`;
  await postReviewHook.resume(token, { decision, content, reviewerId: userId });

  return NextResponse.json({ ok: true });
}
