"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { clients, type NewClient } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";

async function requireAuth() {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
}

export async function createClient(
  data: Omit<NewClient, "id" | "createdAt" | "updatedAt">
) {
  await requireAuth();

  const [created] = await db
    .insert(clients)
    .values({
      ...data,
      updatedAt: new Date(),
    })
    .returning();

  refresh();
  return created;
}

export async function updateClient(
  id: string,
  data: Partial<Omit<NewClient, "id" | "createdAt" | "updatedAt">>
) {
  await requireAuth();

  const [updated] = await db
    .update(clients)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(clients.id, id))
    .returning();

  refresh();
  return updated;
}
