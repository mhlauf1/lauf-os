import { pgTable, pgEnum, uuid, text, date, timestamp, boolean } from "drizzle-orm/pg-core";

export const clientTypeEnum = pgEnum("client_type", [
  "portfolio",
  "website",
  "maintenance",
  "prospect",
  "internal",
  "other",
]);

export const clientStatusEnum = pgEnum("client_status", [
  "prospect",
  "active",
  "in_progress",
  "waiting",
  "live",
  "maintenance",
  "paused",
  "archived",
]);

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),

  // Identity
  name: text("name").notNull(),
  type: clientTypeEnum("type").default("website"),
  status: clientStatusEnum("status").default("active"),
  relationshipContext: text("relationship_context"),
  notes: text("notes"),

  // Primary contact
  primaryContactName: text("primary_contact_name"),
  primaryContactRole: text("primary_contact_role"),
  primaryContactEmail: text("primary_contact_email"),
  primaryContactPhone: text("primary_contact_phone"),
  primaryContactNotes: text("primary_contact_notes"),

  // Links
  websiteUrl: text("website_url"),
  liveUrl: text("live_url"),
  stagingUrl: text("staging_url"),
  githubUrl: text("github_url"),
  vercelUrl: text("vercel_url"),
  cmsUrl: text("cms_url"),
  figmaUrl: text("figma_url"),
  driveUrl: text("drive_url"),
  otherUrl: text("other_url"),

  // Infrastructure
  dnsProvider: text("dns_provider"),
  domainRegistrar: text("domain_registrar"),
  emailProvider: text("email_provider"),
  hostingProvider: text("hosting_provider"),
  cmsProvider: text("cms_provider"),
  domainNotes: text("domain_notes"),
  infrastructureNotes: text("infrastructure_notes"),

  // Ownership & billing
  ownership: boolean("ownership").default(false),
  nextBillDate: date("next_bill_date"),

  // Dates
  dateStarted: date("date_started"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  archivedAt: timestamp("archived_at"),
});

export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;
