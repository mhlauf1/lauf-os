"use client";

import { useEffect, useState, useTransition } from "react";
import type { Client } from "@/lib/db/schema";
import { createClient, updateClient } from "../actions";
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
import { ChevronDown } from "lucide-react";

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
  primaryContactName: string;
  primaryContactRole: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  primaryContactNotes: string;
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
    primaryContactName: client?.primaryContactName ?? "",
    primaryContactRole: client?.primaryContactRole ?? "",
    primaryContactEmail: client?.primaryContactEmail ?? "",
    primaryContactPhone: client?.primaryContactPhone ?? "",
    primaryContactNotes: client?.primaryContactNotes ?? "",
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
  title: string;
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

function hasContactData(c: Client | null) {
  return !!(c?.primaryContactName || c?.primaryContactRole || c?.primaryContactEmail || c?.primaryContactPhone || c?.primaryContactNotes);
}

function hasLinksData(c: Client | null) {
  return !!(c?.websiteUrl || c?.liveUrl || c?.stagingUrl || c?.githubUrl || c?.vercelUrl || c?.cmsUrl || c?.figmaUrl || c?.driveUrl || c?.otherUrl);
}

function hasInfraData(c: Client | null) {
  return !!(c?.dnsProvider || c?.domainRegistrar || c?.emailProvider || c?.hostingProvider || c?.cmsProvider || c?.domainNotes || c?.infrastructureNotes);
}

interface ClientSheetProps {
  client: Client | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (client: Client) => void;
}

export function ClientSheet({
  client,
  open,
  onOpenChange,
  onSaved,
}: ClientSheetProps) {
  const [form, setForm] = useState<FormData>(() => clientToForm(client));
  const [isPending, startTransition] = useTransition();
  const isNew = !client;

  useEffect(() => {
    setForm(clientToForm(client));
  }, [client]);

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    if (!form.name.trim()) return;

    startTransition(async () => {
      const data = {
        ...form,
        type: form.type as "portfolio" | "website" | "maintenance" | "prospect" | "internal" | "other",
        status: form.status as "prospect" | "active" | "in_progress" | "waiting" | "live" | "maintenance" | "paused" | "archived",
        dateStarted: form.dateStarted || null,
        ownership: form.ownership,
        nextBillDate: form.nextBillDate || null,
        relationshipContext: form.relationshipContext || null,
        notes: form.notes || null,
        primaryContactName: form.primaryContactName || null,
        primaryContactRole: form.primaryContactRole || null,
        primaryContactEmail: form.primaryContactEmail || null,
        primaryContactPhone: form.primaryContactPhone || null,
        primaryContactNotes: form.primaryContactNotes || null,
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
            {isNew ? "New Client" : form.name || "Untitled"}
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
                placeholder="Client or project name"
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

          {/* Contact */}
          <Section title="Contact" defaultOpen={isNew || hasContactData(client)}>
            <Field label="Name">
              <Input
                value={form.primaryContactName}
                onChange={(e) => update("primaryContactName", e.target.value)}
              />
            </Field>
            <Field label="Role">
              <Input
                value={form.primaryContactRole}
                onChange={(e) => update("primaryContactRole", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={form.primaryContactEmail}
                onChange={(e) => update("primaryContactEmail", e.target.value)}
              />
            </Field>
            <Field label="Phone">
              <Input
                value={form.primaryContactPhone}
                onChange={(e) => update("primaryContactPhone", e.target.value)}
              />
            </Field>
            <Field label="Contact Notes">
              <Textarea
                value={form.primaryContactNotes}
                onChange={(e) => update("primaryContactNotes", e.target.value)}
                rows={2}
              />
            </Field>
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
          <Section title="Infrastructure" defaultOpen={isNew || hasInfraData(client)}>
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
              className="flex-1"
            >
              {isPending ? "Saving..." : isNew ? "Create Client" : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
