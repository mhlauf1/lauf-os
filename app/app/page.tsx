import { db } from "@/lib/db";
import { clients, contacts, projectContacts } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { ClientDashboard } from "./_components/client-dashboard";

export default async function AppPage() {
  const [allClients, allContacts, allLinks] = await Promise.all([
    db.select().from(clients).orderBy(desc(clients.updatedAt)),
    db.select().from(contacts).orderBy(desc(contacts.updatedAt)),
    db
      .select({
        projectId: projectContacts.projectId,
        contact: contacts,
      })
      .from(projectContacts)
      .innerJoin(contacts, eq(projectContacts.contactId, contacts.id)),
  ]);

  const contactsByProject: Record<string, typeof allContacts> = {};
  for (const link of allLinks) {
    (contactsByProject[link.projectId] ??= []).push(link.contact);
  }

  return (
    <ClientDashboard
      clients={allClients}
      allContacts={allContacts}
      contactsByProject={contactsByProject}
    />
  );
}
