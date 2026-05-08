"use client";

import type { Client, Contact } from "@/lib/db/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./status-badge";
import { TypeBadge } from "./type-badge";
import { Check, X } from "lucide-react";

interface ClientTableProps {
  clients: Client[];
  contactsByProject: Record<string, Contact[]>;
  onRowClick: (client: Client) => void;
}

function getPrimaryContactName(
  client: Client,
  contactsByProject: Record<string, Contact[]>
) {
  const projectContacts = contactsByProject[client.id];
  if (projectContacts?.length) return projectContacts[0].name;
  return client.primaryContactName || null;
}

function formatDate(date: Date | string | null) {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ClientTable({ clients, contactsByProject, onRowClick }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <p className="text-lg font-medium">No projects yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first project record to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border shadow-sm">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Contact</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="hidden lg:table-cell">Website</TableHead>
            <TableHead className="hidden md:table-cell">Ownership</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden lg:table-cell">Started</TableHead>
            <TableHead className="hidden lg:table-cell">Next Bill</TableHead>
            <TableHead className="w-[1%]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow
              key={client.id}
              className="h-14 cursor-pointer transition-colors hover:bg-accent"
              onClick={() => onRowClick(client)}
            >
              <TableCell className="font-medium">{client.name}</TableCell>
              <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                {getPrimaryContactName(client, contactsByProject) || "—"}
              </TableCell>
              <TableCell>
                <TypeBadge type={client.type} />
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                {client.websiteUrl ? (
                  <a
                    href={client.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 hover:text-foreground hover:decoration-foreground/40 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {new URL(client.websiteUrl).hostname}
                  </a>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {client.ownership ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/40" />
                )}
              </TableCell>
              <TableCell>
                <StatusBadge status={client.status} />
              </TableCell>
              <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                {formatDate(client.dateStarted)}
              </TableCell>
              <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                {formatDate(client.nextBillDate)}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRowClick(client);
                  }}
                >
                  Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
