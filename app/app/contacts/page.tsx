import { db } from "@/lib/db";
import { clients, contacts } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { ContactsPage } from "./_components/contacts-page";

export default async function ContactsRoute() {
  const [allContacts, allClients] = await Promise.all([
    db.select().from(contacts).orderBy(desc(contacts.updatedAt)),
    db.select().from(clients).orderBy(desc(clients.updatedAt)),
  ]);

  return <ContactsPage contacts={allContacts} clients={allClients} />;
}
