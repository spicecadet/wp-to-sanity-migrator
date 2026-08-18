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

  if (!name || !wpUrl) {
    throw new Error("Site name and WordPress URL are required.");
  }

  await createSite(orgId, { name, wpUrl });
  revalidatePath("/dashboard");
}
