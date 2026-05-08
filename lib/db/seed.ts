import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { clients } from "./schema";
import { config } from "dotenv";
config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const seedData = [
  {
    name: "Cadence Private Capital",
    type: "website" as const,
    status: "live" as const,
    relationshipContext:
      "Cadence Private Capital is the parent company. This was the first project — led to the Embark relationship and all portfolio work.",
    websiteUrl: "https://cadenceprivatecapital.com",
    hostingProvider: "Vercel",
    dateStarted: "2024-01-01",
  },
  {
    name: "Embark Pet Services",
    type: "portfolio" as const,
    status: "live" as const,
    relationshipContext:
      "Embark is the pet service platform owned by Cadence Private Capital. Built the main Embark site, now building out redesigns for all portfolio pet service companies.",
    websiteUrl: "https://embarkpetservices.com",
    hostingProvider: "Vercel",
    dateStarted: "2024-03-01",
  },
  {
    name: "Hound Around Resort",
    type: "portfolio" as const,
    status: "live" as const,
    relationshipContext:
      "Embark portfolio client. Hound Around established the style direction for future Embark portfolio sites.",
    websiteUrl: "https://houndaroundresort.com",
    hostingProvider: "Vercel",
    dateStarted: "2024-06-01",
  },
  {
    name: "STOC Advisory",
    type: "website" as const,
    status: "live" as const,
    relationshipContext: "Website design and development project for STOC Advisory.",
    websiteUrl: "https://stocadvisory.com",
    hostingProvider: "Vercel",
    dateStarted: "2024-02-01",
  },
  {
    name: "Lauf.co",
    type: "internal" as const,
    status: "live" as const,
    relationshipContext:
      "Lauf company website. Needs updating to include all recent projects — currently only shows 7-8 of ~11 projects.",
    websiteUrl: "https://lauf.co",
    hostingProvider: "Vercel",
    notes: "Need to add all Embark portfolio sites to the portfolio section.",
    dateStarted: "2023-01-01",
  },
  {
    name: "Lauf OS",
    type: "internal" as const,
    status: "in_progress" as const,
    relationshipContext:
      "Internal operating system / client dashboard for tracking all Lauf projects and client context.",
    notes: "Simple v1 — single dashboard with side sheet editing.",
    dateStarted: "2025-05-01",
  },
];

async function seed() {
  console.log("Seeding database...");

  for (const record of seedData) {
    await db.insert(clients).values(record);
    console.log(`  Added: ${record.name}`);
  }

  console.log("Seeding complete.");
}

seed().catch(console.error);
