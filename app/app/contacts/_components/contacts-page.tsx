"use client";

import { useState } from "react";
import type { Client, Contact } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Plus, Mail, Phone } from "lucide-react";
import { ContactSheet } from "./contact-sheet";

interface ContactsPageProps {
  contacts: Contact[];
  clients: Client[];
}

export function ContactsPage({ contacts: initial, clients }: ContactsPageProps) {
  const [contacts, setContacts] = useState(initial);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  function handleNew() {
    setSelected(null);
    setSheetOpen(true);
  }

  function handleSelect(contact: Contact) {
    setSelected(contact);
    setSheetOpen(true);
  }

  function handleSaved(contact: Contact) {
    setContacts((prev) => {
      const idx = prev.findIndex((c) => c.id === contact.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = contact;
        return next;
      }
      return [contact, ...prev];
    });
    setSelected(contact);
    setSheetOpen(false);
  }

  function handleDeleted(id: string) {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    setSheetOpen(false);
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Contacts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {contacts.length} contact{contacts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={handleNew}>
          <Plus className="mr-2 h-4 w-4" />
          New Contact
        </Button>
      </div>

      {contacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <p className="text-lg font-medium">No contacts yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first contact to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              type="button"
              className="flex w-full items-center justify-between rounded-lg border p-4 text-left transition-colors hover:bg-accent"
              onClick={() => handleSelect(contact)}
            >
              <div>
                <p className="font-medium">{contact.name}</p>
                {contact.role && (
                  <p className="text-sm text-muted-foreground">
                    {contact.role}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {contact.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {contact.email}
                  </span>
                )}
                {contact.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {contact.phone}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <ContactSheet
        contact={selected}
        allClients={clients}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        onSaved={handleSaved}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
