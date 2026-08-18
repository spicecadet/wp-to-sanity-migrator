"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { createSite } from "@/db/queries";

export async function connectSite(formData: FormData) {
  const { orgId } = await auth();
  if (!orgId) {
    throw new Error("An active organization is required to connect a site.");
  }

  const name = String(formData.get("name") ?? "").trim();
  const wpUrl = String(formData.get("wpUrl") ?? "").trim();
  const thresholdRaw = formData.get("confidenceThreshold");

  if (!name || !wpUrl) {
    throw new Error("Site name and WordPress URL are required.");
  }

  let confidenceThreshold: number | undefined;
  if (thresholdRaw) {
    const parsed = Number(thresholdRaw);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 1) {
      throw new Error("Confidence threshold must be a number between 0 and 1.");
    }
    confidenceThreshold = parsed;
  }

  await createSite(orgId, { name, wpUrl, confidenceThreshold });
  revalidatePath("/dashboard");
}
