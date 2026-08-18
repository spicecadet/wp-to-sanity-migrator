import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

/**
 * Org identity itself lives in Clerk (org_xxx ids). Every table below is
 * scoped by orgId so queries can never leak across tenants.
 */

export const migrationJobStatus = pgEnum("migration_job_status", [
  "queued",
  "running",
  "paused",
  "completed",
  "failed",
]);

export const postRecordStatus = pgEnum("post_record_status", [
  "pending",
  "auto_migrated",
  "needs_review",
  "approved",
  "edited",
  "rejected",
  "skipped",
]);

export const sites = pgTable("sites", {
  id: id(),
  orgId: text("org_id").notNull(),
  name: text("name").notNull(),
  wpUrl: text("wp_url").notNull(),
  sanityProjectId: text("sanity_project_id"),
  sanityDataset: text("sanity_dataset"),
  confidenceThreshold: real("confidence_threshold").notNull().default(0.8),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const migrationJobs = pgTable("migration_jobs", {
  id: id(),
  orgId: text("org_id").notNull(),
  siteId: text("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "cascade" }),
  workflowRunId: text("workflow_run_id"),
  status: migrationJobStatus("status").notNull().default("queued"),
  totalPosts: integer("total_posts").notNull().default(0),
  migratedCount: integer("migrated_count").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  skippedCount: integer("skipped_count").notNull().default(0),
  startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const postRecords = pgTable("post_records", {
  id: id(),
  orgId: text("org_id").notNull(),
  jobId: text("job_id")
    .notNull()
    .references(() => migrationJobs.id, { onDelete: "cascade" }),
  wpPostId: text("wp_post_id").notNull(),
  title: text("title").notNull(),
  status: postRecordStatus("status").notNull().default("pending"),
  confidence: real("confidence"),
  issues: jsonb("issues").$type<string[]>().notNull().default([]),
  originalHtml: text("original_html"),
  transformedContent: jsonb("transformed_content"),
  autoApproved: boolean("auto_approved").notNull().default(false),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const auditEvents = pgTable("audit_events", {
  id: id(),
  orgId: text("org_id").notNull(),
  jobId: text("job_id").references(() => migrationJobs.id, {
    onDelete: "cascade",
  }),
  postRecordId: text("post_record_id").references(() => postRecords.id, {
    onDelete: "cascade",
  }),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  detail: jsonb("detail"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
