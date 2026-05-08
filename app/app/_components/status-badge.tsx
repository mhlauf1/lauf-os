import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; className: string }> = {
  prospect: {
    label: "Prospect",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
  active: {
    label: "Active",
    className: "border-emerald-200/60 bg-emerald-50/50 text-emerald-600 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-400",
  },
  in_progress: {
    label: "In Progress",
    className: "border-amber-200/60 bg-amber-50/50 text-amber-600 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-400",
  },
  waiting: {
    label: "Waiting",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
  live: {
    label: "Live",
    className: "border-emerald-200/60 bg-emerald-50/50 text-emerald-600 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-400",
  },
  maintenance: {
    label: "Maintenance",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
  paused: {
    label: "Paused",
    className: "border-border bg-muted/50 text-muted-foreground",
  },
  archived: {
    label: "Archived",
    className: "border-border bg-muted/50 text-muted-foreground/60",
  },
};

export function StatusBadge({ status }: { status: string | null }) {
  if (!status) return null;
  const config = statusConfig[status] ?? {
    label: status,
    className: "border-border bg-muted/50 text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={cn(config.className)}>
      {config.label}
    </Badge>
  );
}
