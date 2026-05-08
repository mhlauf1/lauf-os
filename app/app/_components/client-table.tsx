"use client";

import type { Client } from "@/lib/db/schema";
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

interface ClientTableProps {
  clients: Client[];
  onRowClick: (client: Client) => void;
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

export function ClientTable({ clients, onRowClick }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
        <p className="text-lg font-medium">No clients yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first client record to get started.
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
            <TableHead className="hidden md:table-cell">Primary Contact</TableHead>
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
                {client.primaryContactName || "—"}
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
                    className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {new URL(client.websiteUrl).hostname}
                  </a>
                ) : (
                  <span className="text-sm text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                {client.ownership ? "Y" : "N"}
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
