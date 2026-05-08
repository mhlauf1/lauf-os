import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const typeConfig: Record<string, { label: string; className: string }> = {
  portfolio: {
    label: "Portfolio",
    className:
      "border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  },
  website: {
    label: "Website",
    className:
      "border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300",
  },
  maintenance: {
    label: "Maintenance",
    className:
      "border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300",
  },
  prospect: {
    label: "Prospect",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
  internal: {
    label: "Internal",
    className:
      "border-purple-200 bg-purple-50 text-purple-600 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300",
  },
  other: {
    label: "Other",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
};

export function TypeBadge({ type }: { type: string | null }) {
  if (!type) return null;
  const config = typeConfig[type] ?? {
    label: type,
    className: "border-border bg-muted/50 text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={cn(config.className)}>
      {config.label}
    </Badge>
  );
}
