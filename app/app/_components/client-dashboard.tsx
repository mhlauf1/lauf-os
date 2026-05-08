"use client";

import { useMemo, useState } from "react";
import type { Client } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { ClientTable } from "./client-table";
import { ClientSheet } from "./client-sheet";

interface ClientDashboardProps {
  clients: Client[];
}

export function ClientDashboard({ clients }: ClientDashboardProps) {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return clients;
    return clients.filter((c) => {
      const fields = [c.name, c.status, c.type, c.primaryContactName, c.notes, c.relationshipContext];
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
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Clients</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length === clients.length
              ? `${clients.length} record${clients.length !== 1 ? "s" : ""}`
              : `${filtered.length} of ${clients.length} records`}
          </p>
        </div>
        <Button onClick={handleNewClient}>
          <Plus className="mr-2 h-4 w-4" />
          New Client
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients..."
          className="pl-9"
        />
      </div>

      <ClientTable clients={filtered} onRowClick={handleRowClick} />

      <ClientSheet
        client={selectedClient}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSaved={handleSaved}
      />
    </div>
  );
}
