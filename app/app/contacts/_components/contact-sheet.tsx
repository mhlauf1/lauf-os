"use client";

import { useEffect, useState, useTransition } from "react";
import type { Client, Contact } from "@/lib/db/schema";
import {
  createContact,
  updateContact,
  deleteContact,
  getContactProjects,
  linkContact,
  unlinkContact,
} from "../../actions";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Briefcase, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { TypeBadge } from "../../_components/type-badge";

type LinkedClient = Client & { isPrimary: boolean | null };

interface ContactSheetProps {
  contact: Contact | null;
  allClients: Client[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (contact: Contact) => void;
  onDeleted: (id: string) => void;
}

export function ContactSheet({
  contact,
  allClients,
  open,
  onOpenChange,
  onSaved,
  onDeleted,
}: ContactSheetProps) {
  const [form, setForm] = useState({
    name: "",
    role: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [isPending, startTransition] = useTransition();
  const [linkedClients, setLinkedClients] = useState<LinkedClient[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const isNew = !contact;

  useEffect(() => {
    setForm({
      name: contact?.name ?? "",
      role: contact?.role ?? "",
      email: contact?.email ?? "",
      phone: contact?.phone ?? "",
      notes: contact?.notes ?? "",
    });
    setShowPicker(false);
    if (contact) {
      getContactProjects(contact.id).then(setLinkedClients);
    } else {
      setLinkedClients([]);
    }
  }, [contact]);

  const unlinkedClients = allClients.filter(
    (c) => !linkedClients.some((lc) => lc.id === c.id)
  );

  async function handleLink(clientId: string) {
    if (!contact) return;
    await linkContact(clientId, contact.id);
    const client = allClients.find((c) => c.id === clientId);
    if (client) {
      setLinkedClients((prev) => [...prev, { ...client, isPrimary: false }]);
    }
    setShowPicker(false);
    toast.success("Project linked");
  }

  async function handleUnlink(clientId: string) {
    if (!contact) return;
    await unlinkContact(clientId, contact.id);
    setLinkedClients((prev) => prev.filter((c) => c.id !== clientId));
    toast.success("Project removed");
  }

  function handleSave() {
    if (!form.name.trim()) return;

    startTransition(async () => {
      try {
        const data = {
          name: form.name,
          role: form.role || null,
          email: form.email || null,
          phone: form.phone || null,
          notes: form.notes || null,
        };

        const saved = isNew
          ? await createContact(data)
          : await updateContact(contact.id, data);

        onSaved(saved);
        toast.success(isNew ? "Contact created" : "Contact updated");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to save contact"
        );
      }
    });
  }

  function handleDelete() {
    if (!contact) return;
    startTransition(async () => {
      try {
        await deleteContact(contact.id);
        onDeleted(contact.id);
        toast.success("Contact deleted");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete contact"
        );
      }
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader className="space-y-1.5 pb-4">
          <SheetTitle>
            {isNew ? "New Contact" : form.name || "Untitled"}
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-4 px-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Name</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Full name"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Role</Label>
            <Input
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. CEO, Marketing Director"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Phone</Label>
            <Input
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Notes</Label>
            <Textarea
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              rows={3}
            />
          </div>

          {/* Projects */}
          <div className="space-y-2 pt-2">
            <Label className="text-xs text-muted-foreground">
              Projects{linkedClients.length > 0 && ` (${linkedClients.length})`}
            </Label>
            {isNew ? (
              <p className="text-sm text-muted-foreground">
                Save the contact first, then you can link projects.
              </p>
            ) : (
              <>
                {linkedClients.length > 0 && (
                  <div className="space-y-2">
                    {linkedClients.map((client) => (
                      <div
                        key={client.id}
                        className="flex items-center justify-between rounded-md border px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{client.name}</p>
                            <TypeBadge type={client.type} />
                          </div>
                        </div>
                        <button
                          type="button"
                          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                          onClick={() => handleUnlink(client.id)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {showPicker ? (
                  <div className="space-y-1 rounded-md border p-2">
                    {unlinkedClients.length === 0 ? (
                      <p className="px-2 py-3 text-center text-sm text-muted-foreground">
                        No more projects to link.
                      </p>
                    ) : (
                      unlinkedClients.map((client) => (
                        <button
                          key={client.id}
                          type="button"
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
                          onClick={() => handleLink(client.id)}
                        >
                          <Briefcase className="h-3 w-3 text-muted-foreground" />
                          <span>{client.name}</span>
                        </button>
                      ))
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => setShowPicker(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPicker(true)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Link Project
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleSave}
              disabled={isPending || !form.name.trim()}
              className="flex-1 h-11"
            >
              {isPending
                ? "Saving..."
                : isNew
                  ? "Create Contact"
                  : "Save Changes"}
            </Button>
            {!isNew && (
              <Button
                variant="ghost"
                onClick={handleDelete}
                disabled={isPending}
                className="h-11 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
