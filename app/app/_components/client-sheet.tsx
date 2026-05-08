"use client";

import { useEffect, useState, useTransition } from "react";
import type { Client, Contact } from "@/lib/db/schema";
import {
  createClient,
  updateClient,
  getProjectContacts,
  linkContact,
  unlinkContact,
} from "../actions";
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
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "./status-badge";
import { TypeBadge } from "./type-badge";
import { UrlField } from "./url-field";
import { ChevronDown, Globe, Loader2, Plus, User, X } from "lucide-react";
import { toast } from "sonner";
import { normalizeDomain } from "@/lib/lookup/normalize";

const STATUS_OPTIONS = [
  { value: "prospect", label: "Prospect" },
  { value: "active", label: "Active" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting", label: "Waiting" },
  { value: "live", label: "Live" },
  { value: "maintenance", label: "Maintenance" },
  { value: "paused", label: "Paused" },
  { value: "archived", label: "Archived" },
];

const TYPE_OPTIONS = [
  { value: "portfolio", label: "Portfolio" },
  { value: "website", label: "Website" },
  { value: "maintenance", label: "Maintenance" },
  { value: "prospect", label: "Prospect" },
  { value: "internal", label: "Internal" },
  { value: "other", label: "Other" },
];

type FormData = {
  name: string;
  type: string;
  status: string;
  relationshipContext: string;
  notes: string;
  websiteUrl: string;
  liveUrl: string;
  stagingUrl: string;
  githubUrl: string;
  vercelUrl: string;
  cmsUrl: string;
  figmaUrl: string;
  driveUrl: string;
  otherUrl: string;
  dnsProvider: string;
  domainRegistrar: string;
  emailProvider: string;
  hostingProvider: string;
  cmsProvider: string;
  domainNotes: string;
  infrastructureNotes: string;
  dateStarted: string;
  ownership: boolean;
  nextBillDate: string;
};

function clientToForm(client: Client | null): FormData {
  return {
    name: client?.name ?? "",
    type: client?.type ?? "website",
    status: client?.status ?? "active",
    relationshipContext: client?.relationshipContext ?? "",
    notes: client?.notes ?? "",
    websiteUrl: client?.websiteUrl ?? "",
    liveUrl: client?.liveUrl ?? "",
    stagingUrl: client?.stagingUrl ?? "",
    githubUrl: client?.githubUrl ?? "",
    vercelUrl: client?.vercelUrl ?? "",
    cmsUrl: client?.cmsUrl ?? "",
    figmaUrl: client?.figmaUrl ?? "",
    driveUrl: client?.driveUrl ?? "",
    otherUrl: client?.otherUrl ?? "",
    dnsProvider: client?.dnsProvider ?? "",
    domainRegistrar: client?.domainRegistrar ?? "",
    emailProvider: client?.emailProvider ?? "",
    hostingProvider: client?.hostingProvider ?? "",
    cmsProvider: client?.cmsProvider ?? "",
    domainNotes: client?.domainNotes ?? "",
    infrastructureNotes: client?.infrastructureNotes ?? "",
    dateStarted: client?.dateStarted ?? "",
    ownership: client?.ownership ?? false,
    nextBillDate: client?.nextBillDate ?? "",
  };
}

function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-md px-1 py-2.5 text-sm font-semibold tracking-tight text-foreground transition-colors hover:bg-accent"
        onClick={() => setOpen(!open)}
      >
        {title}
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="space-y-3 px-1 pb-4">{children}</div>}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function hasLinksData(c: Client | null) {
  return !!(c?.websiteUrl || c?.liveUrl || c?.stagingUrl || c?.githubUrl || c?.vercelUrl || c?.cmsUrl || c?.figmaUrl || c?.driveUrl || c?.otherUrl);
}

function hasInfraData(c: Client | null) {
  return !!(c?.dnsProvider || c?.domainRegistrar || c?.emailProvider || c?.hostingProvider || c?.cmsProvider || c?.domainNotes || c?.infrastructureNotes);
}

type LinkedContact = Contact & { isPrimary: boolean | null };

interface ClientSheetProps {
  client: Client | null;
  allContacts: Contact[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (client: Client) => void;
}

export function ClientSheet({
  client,
  allContacts,
  open,
  onOpenChange,
  onSaved,
}: ClientSheetProps) {
  const [form, setForm] = useState<FormData>(() => clientToForm(client));
  const [isPending, startTransition] = useTransition();
  const [lookupState, setLookupState] = useState<"idle" | "loading">("idle");
  const [linkedContacts, setLinkedContacts] = useState<LinkedContact[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const isNew = !client;

  useEffect(() => {
    setForm(clientToForm(client));
    setShowPicker(false);
    if (client) {
      getProjectContacts(client.id).then(setLinkedContacts);
    } else {
      setLinkedContacts([]);
    }
  }, [client]);

  const unlinkedContacts = allContacts.filter(
    (c) => !linkedContacts.some((lc) => lc.id === c.id)
  );

  async function handleLink(contactId: string) {
    if (!client) return;
    await linkContact(client.id, contactId);
    const contact = allContacts.find((c) => c.id === contactId);
    if (contact) {
      setLinkedContacts((prev) => [...prev, { ...contact, isPrimary: false }]);
    }
    setShowPicker(false);
    toast.success("Contact linked");
  }

  async function handleUnlink(contactId: string) {
    if (!client) return;
    await unlinkContact(client.id, contactId);
    setLinkedContacts((prev) => prev.filter((c) => c.id !== contactId));
    toast.success("Contact removed from project");
  }

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const infraFieldLabels: Record<string, string> = {
    dnsProvider: "DNS Provider",
    domainRegistrar: "Domain Registrar",
    emailProvider: "Email Provider",
    hostingProvider: "Hosting Provider",
    cmsProvider: "CMS Provider",
  };

  async function handleLookup() {
    const url = form.websiteUrl || form.liveUrl;
    const domain = normalizeDomain(url);
    if (!domain) return;

    setLookupState("loading");
    try {
      const res = await fetch(
        `/api/lookup?domain=${encodeURIComponent(domain)}`,
      );
      if (!res.ok) throw new Error();
      const data = await res.json();

      const infraKeys = Object.keys(infraFieldLabels) as (keyof FormData)[];

      setForm((current) => {
        const updates: Partial<FormData> = {};
        const filled: string[] = [];
        for (const key of infraKeys) {
          if (!current[key] && data[key]) {
            (updates as any)[key] = data[key];
            filled.push(infraFieldLabels[key as string]);
          }
        }
        if (filled.length > 0) {
          toast.success(`Filled in: ${filled.join(", ")}`);
        } else {
          toast.info("No new info found");
        }
        return { ...current, ...updates };
      });
    } catch {
      toast.error("Lookup failed — couldn't reach domain");
    } finally {
      setLookupState("idle");
    }
  }

  function handleSave() {
    if (!form.name.trim()) return;

    startTransition(async () => {
      try {
        const data = {
          ...form,
          type: form.type as "portfolio" | "website" | "maintenance" | "prospect" | "internal" | "other",
          status: form.status as "prospect" | "active" | "in_progress" | "waiting" | "live" | "maintenance" | "paused" | "archived",
          dateStarted: form.dateStarted || null,
          ownership: form.ownership,
          nextBillDate: form.nextBillDate || null,
          relationshipContext: form.relationshipContext || null,
          notes: form.notes || null,
          websiteUrl: form.websiteUrl || null,
          liveUrl: form.liveUrl || null,
          stagingUrl: form.stagingUrl || null,
          githubUrl: form.githubUrl || null,
          vercelUrl: form.vercelUrl || null,
          cmsUrl: form.cmsUrl || null,
          figmaUrl: form.figmaUrl || null,
          driveUrl: form.driveUrl || null,
          otherUrl: form.otherUrl || null,
          dnsProvider: form.dnsProvider || null,
          domainRegistrar: form.domainRegistrar || null,
          emailProvider: form.emailProvider || null,
          hostingProvider: form.hostingProvider || null,
          cmsProvider: form.cmsProvider || null,
          domainNotes: form.domainNotes || null,
          infrastructureNotes: form.infrastructureNotes || null,
        };

        const saved = isNew
          ? await createClient(data)
          : await updateClient(client.id, data);

        onSaved(saved);
        toast.success(isNew ? "Project created" : "Project updated");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to save project"
        );
      }
    });
  }

  function formatTimestamp(date: Date | null) {
    if (!date) return "—";
    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-4xl">
        <SheetHeader className="space-y-1.5 pb-2">
          <SheetTitle>
            {isNew ? "New Project" : form.name || "Untitled"}
          </SheetTitle>
          {!isNew && (
            <div className="flex gap-2">
              <StatusBadge status={form.status} />
              <TypeBadge type={form.type} />
            </div>
          )}
        </SheetHeader>

        <div className="space-y-0 px-4">
          {/* Identity */}
          <Section title="Identity" defaultOpen={true}>
            <Field label="Name">
              <Input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Project name"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Status">
                <Select
                  value={form.status}
                  onValueChange={(v) => v && update("status", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Type">
                <Select
                  value={form.type}
                  onValueChange={(v) => v && update("type", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field label="Date Started">
              <Input
                type="date"
                value={form.dateStarted}
                onChange={(e) => update("dateStarted", e.target.value)}
              />
            </Field>
            <Field label="Next Bill Date">
              <Input
                type="date"
                value={form.nextBillDate}
                onChange={(e) => update("nextBillDate", e.target.value)}
              />
            </Field>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="ownership"
                checked={form.ownership}
                onChange={(e) => update("ownership", e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <Label htmlFor="ownership" className="text-sm">Ownership</Label>
            </div>
          </Section>

          <Separator />

          {/* Contacts */}
          <Section
            title={
              <span className="flex items-center gap-2">
                Contacts
                {linkedContacts.length > 0 && (
                  <span className="text-xs font-normal text-muted-foreground">
                    ({linkedContacts.length})
                  </span>
                )}
              </span>
            }
            defaultOpen={!isNew && linkedContacts.length > 0}
          >
            {isNew ? (
              <p className="text-sm text-muted-foreground">
                Save the project first, then you can link contacts.
              </p>
            ) : (
              <>
                {linkedContacts.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {linkedContacts.map((contact) => (
                      <div
                        key={contact.id}
                        className="flex items-center justify-between rounded-md border px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{contact.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {[contact.role, contact.email]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                          onClick={() => handleUnlink(contact.id)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {showPicker ? (
                  <div className="space-y-1 rounded-md border p-2">
                    {unlinkedContacts.length === 0 ? (
                      <p className="px-2 py-3 text-center text-sm text-muted-foreground">
                        No more contacts to link. Create one in the Contacts tab
                        first.
                      </p>
                    ) : (
                      unlinkedContacts.map((contact) => (
                        <button
                          key={contact.id}
                          type="button"
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
                          onClick={() => handleLink(contact.id)}
                        >
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span>{contact.name}</span>
                          {contact.role && (
                            <span className="text-muted-foreground">
                              · {contact.role}
                            </span>
                          )}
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
                    Link Contact
                  </Button>
                )}
              </>
            )}
          </Section>

          <Separator />

          {/* Links */}
          <Section title="Links" defaultOpen={isNew || hasLinksData(client)}>
            <UrlField
              label="Website"
              value={form.websiteUrl}
              onChange={(v) => update("websiteUrl", v)}
            />
            <UrlField
              label="Live URL"
              value={form.liveUrl}
              onChange={(v) => update("liveUrl", v)}
            />
            <UrlField
              label="Staging"
              value={form.stagingUrl}
              onChange={(v) => update("stagingUrl", v)}
            />
            <UrlField
              label="GitHub"
              value={form.githubUrl}
              onChange={(v) => update("githubUrl", v)}
            />
            <UrlField
              label="Vercel"
              value={form.vercelUrl}
              onChange={(v) => update("vercelUrl", v)}
            />
            <UrlField
              label="CMS"
              value={form.cmsUrl}
              onChange={(v) => update("cmsUrl", v)}
            />
            <UrlField
              label="Figma"
              value={form.figmaUrl}
              onChange={(v) => update("figmaUrl", v)}
            />
            <UrlField
              label="Drive"
              value={form.driveUrl}
              onChange={(v) => update("driveUrl", v)}
            />
            <UrlField
              label="Other"
              value={form.otherUrl}
              onChange={(v) => update("otherUrl", v)}
            />
          </Section>

          <Separator />

          {/* Infrastructure */}
          <Section
            title={
              <span className="flex items-center gap-2">
                Infrastructure
                {!isNew && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs font-normal text-muted-foreground"
                    disabled={
                      lookupState === "loading" ||
                      (!form.websiteUrl && !form.liveUrl)
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLookup();
                    }}
                  >
                    {lookupState === "loading" ? (
                      <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                    ) : (
                      <Globe className="mr-1 h-3 w-3" />
                    )}
                    {lookupState === "loading" ? "Looking up…" : "Lookup"}
                  </Button>
                )}
              </span>
            }
            defaultOpen={isNew || hasInfraData(client)}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="DNS Provider">
                <Input
                  value={form.dnsProvider}
                  onChange={(e) => update("dnsProvider", e.target.value)}
                />
              </Field>
              <Field label="Domain Registrar">
                <Input
                  value={form.domainRegistrar}
                  onChange={(e) => update("domainRegistrar", e.target.value)}
                />
              </Field>
              <Field label="Email Provider">
                <Input
                  value={form.emailProvider}
                  onChange={(e) => update("emailProvider", e.target.value)}
                />
              </Field>
              <Field label="Hosting Provider">
                <Input
                  value={form.hostingProvider}
                  onChange={(e) => update("hostingProvider", e.target.value)}
                />
              </Field>
              <Field label="CMS Provider">
                <Input
                  value={form.cmsProvider}
                  onChange={(e) => update("cmsProvider", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Domain Notes">
              <Textarea
                value={form.domainNotes}
                onChange={(e) => update("domainNotes", e.target.value)}
                rows={2}
              />
            </Field>
            <Field label="Infrastructure Notes">
              <Textarea
                value={form.infrastructureNotes}
                onChange={(e) => update("infrastructureNotes", e.target.value)}
                rows={2}
              />
            </Field>
          </Section>

          <Separator />

          {/* Relationship Context */}
          <Section title="Relationship Context" defaultOpen={isNew || !!client?.relationshipContext}>
            <Textarea
              value={form.relationshipContext}
              onChange={(e) => update("relationshipContext", e.target.value)}
              rows={4}
              placeholder="Describe the relationship, how it started, key context..."
            />
          </Section>

          <Separator />

          {/* Notes */}
          <Section title="Notes" defaultOpen={isNew || !!client?.notes}>
            <Textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={4}
              placeholder="General notes..."
            />
          </Section>

          {/* Metadata (read-only) */}
          {!isNew && client && (
            <>
              <Separator />
              <Section title="Metadata" defaultOpen={false}>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div>
                    <span className="font-medium">Created:</span>{" "}
                    {formatTimestamp(client.createdAt)}
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span>{" "}
                    {formatTimestamp(client.updatedAt)}
                  </div>
                </div>
              </Section>
            </>
          )}

          {/* Save */}
          <div className="sticky bottom-0 flex gap-2 border-t bg-background/95 pt-4 pb-4 backdrop-blur-sm">
            <Button
              onClick={handleSave}
              disabled={isPending || !form.name.trim()}
              className="flex-1 h-11"
            >
              {isPending ? "Saving..." : isNew ? "Create Project" : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className="h-11"
            >
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
