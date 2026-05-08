"use client";

import { useMemo, useState } from "react";
import type { Client, Contact } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { ClientTable } from "./client-table";
import { ClientSheet } from "./client-sheet";

interface ClientDashboardProps {
  clients: Client[];
  allContacts: Contact[];
  contactsByProject: Record<string, Contact[]>;
}

export function ClientDashboard({
  clients,
  allContacts,
  contactsByProject,
}: ClientDashboardProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return clients;
    return clients.filter((c) => {
      const fields = [c.name, c.status, c.type, c.notes, c.relationshipContext];
      return fields.some((f) => f?.toLowerCase().includes(q));
    });
  }, [clients, search]);

  function handleRowClick(client: Client) {
    setSelectedClient(client);
    setSheetOpen(true);
  }

  function handleNewClient() {
    setSelectedClient(null);
    setSheetOpen(true);
  }

  function handleSaved(saved: Client) {
    setSelectedClient(saved);
    setSheetOpen(false);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Projects</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length === clients.length
              ? `${clients.length} record${clients.length !== 1 ? "s" : ""}`
              : `${filtered.length} of ${clients.length} records`}
          </p>
        </div>
        <Button onClick={handleNewClient}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="pl-9"
        />
      </div>

      <ClientTable
        clients={filtered}
        contactsByProject={contactsByProject}
        onRowClick={handleRowClick}
      />

      <ClientSheet
        client={selectedClient}
        allContacts={allContacts}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSaved={handleSaved}
      />
    </div>
  );
}
