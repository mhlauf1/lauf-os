import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const typeConfig: Record<string, { label: string; className: string }> = {
  portfolio: {
    label: "Portfolio",
    className: "border-violet-200/60 bg-violet-50/50 text-violet-600 dark:border-violet-800/40 dark:bg-violet-950/30 dark:text-violet-400",
  },
  website: {
    label: "Website",
    className: "border-blue-200/60 bg-blue-50/50 text-blue-600 dark:border-blue-800/40 dark:bg-blue-950/30 dark:text-blue-400",
  },
  maintenance: {
    label: "Maintenance",
    className: "border-amber-200/60 bg-amber-50/50 text-amber-600 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-400",
  },
  prospect: {
    label: "Prospect",
    className: "border-cyan-200/60 bg-cyan-50/50 text-cyan-600 dark:border-cyan-800/40 dark:bg-cyan-950/30 dark:text-cyan-400",
  },
  internal: {
    label: "Internal",
    className: "border-slate-200/60 bg-slate-50/50 text-slate-600 dark:border-slate-800/40 dark:bg-slate-950/30 dark:text-slate-400",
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
