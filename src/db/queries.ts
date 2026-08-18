import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { sites } from "./schema";

export function listSitesForOrg(orgId: string) {
  return db
    .select()
    .from(sites)
    .where(eq(sites.orgId, orgId))
    .orderBy(desc(sites.createdAt));
}

export async function createSite(
  orgId: string,
  input: { name: string; wpUrl: string },
) {
  const [site] = await db
    .insert(sites)
    .values({ orgId, name: input.name, wpUrl: input.wpUrl })
    .returning();

  return site;
}
