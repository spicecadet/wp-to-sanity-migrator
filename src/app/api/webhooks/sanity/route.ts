import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

type SanityWebhookPayload = {
  _id?: string;
  siteId?: string;
  wpPostId?: string;
};

export async function POST(request: Request) {
  const secret = process.env.SANITY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_WEBHOOK_SECRET not configured" },
      { status: 500 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get(SIGNATURE_HEADER_NAME) ?? "";

  const valid = await isValidSignature(rawBody, signature, secret);
  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload: SanityWebhookPayload = JSON.parse(rawBody);
  if (!payload.siteId) {
    return NextResponse.json({ error: "Missing siteId" }, { status: 400 });
  }

  revalidatePath(`/site/${payload.siteId}`);
  if (payload.wpPostId) {
    revalidatePath(`/site/${payload.siteId}/${payload.wpPostId}`);
  }

  return NextResponse.json({ revalidated: true });
}
