import { db } from "@/lib/db";
import { clients } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { ClientDashboard } from "./_components/client-dashboard";

export default async function AppPage() {
  const allClients = await db
    .select()
    .from(clients)
    .orderBy(desc(clients.updatedAt));

  return <ClientDashboard clients={allClients} />;
}
