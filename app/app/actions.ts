"use server";

import { db } from "@/lib/db";
import { clients, type NewClient } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { refresh } from "next/cache";

export async function createClient(
  data: Omit<NewClient, "id" | "createdAt" | "updatedAt">
) {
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
