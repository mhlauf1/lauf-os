"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  clients,
  contacts,
  projectContacts,
  type NewClient,
  type NewContact,
} from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { refresh } from "next/cache";

async function requireAuth() {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");
}

// --- Projects (clients table) ---

export async function createClient(
  data: Omit<NewClient, "id" | "createdAt" | "updatedAt">
) {
  await requireAuth();

  try {
    const [created] = await db
      .insert(clients)
      .values({
        ...data,
        updatedAt: new Date(),
      })
      .returning();

    refresh();
    return created;
  } catch (err: any) {
    console.error("createClient failed:", err?.message, "cause:", err?.cause?.message ?? err?.cause);
    throw err;
  }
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

// --- Contacts ---

export async function getAllContacts() {
  await requireAuth();
  return db.select().from(contacts);
}

export async function createContact(
  data: Omit<NewContact, "id" | "createdAt" | "updatedAt">
) {
  await requireAuth();

  const [created] = await db
    .insert(contacts)
    .values({ ...data, updatedAt: new Date() })
    .returning();

  refresh();
  return created;
}

export async function updateContact(
  id: string,
  data: Partial<Omit<NewContact, "id" | "createdAt" | "updatedAt">>
) {
  await requireAuth();

  const [updated] = await db
    .update(contacts)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(contacts.id, id))
    .returning();

  refresh();
  return updated;
}

export async function deleteContact(id: string) {
  await requireAuth();
  await db.delete(contacts).where(eq(contacts.id, id));
  refresh();
}

// --- Project ↔ Contact links ---

export async function getProjectContacts(projectId: string) {
  await requireAuth();
  const rows = await db
    .select({
      contact: contacts,
      isPrimary: projectContacts.isPrimary,
    })
    .from(projectContacts)
    .innerJoin(contacts, eq(projectContacts.contactId, contacts.id))
    .where(eq(projectContacts.projectId, projectId));

  return rows.map((r) => ({ ...r.contact, isPrimary: r.isPrimary }));
}

export async function getContactProjects(contactId: string) {
  await requireAuth();
  const rows = await db
    .select({
      client: clients,
      isPrimary: projectContacts.isPrimary,
    })
    .from(projectContacts)
    .innerJoin(clients, eq(projectContacts.projectId, clients.id))
    .where(eq(projectContacts.contactId, contactId));

  return rows.map((r) => ({ ...r.client, isPrimary: r.isPrimary }));
}

export async function linkContact(
  projectId: string,
  contactId: string,
  isPrimary = false
) {
  await requireAuth();
  await db
    .insert(projectContacts)
    .values({ projectId, contactId, isPrimary })
    .onConflictDoNothing();
  refresh();
}

export async function unlinkContact(projectId: string, contactId: string) {
  await requireAuth();
  await db
    .delete(projectContacts)
    .where(
      and(
        eq(projectContacts.projectId, projectId),
        eq(projectContacts.contactId, contactId)
      )
    );
  refresh();
}
