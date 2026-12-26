import { useTranslations } from "next-intl";

import { cn } from "@/features/forms/ui";

import type { FileServiceStatus } from "./types";

const TONE: Record<FileServiceStatus, string> = {
  NEW: "bg-brand-soft text-brand",
  OPEN: "bg-brand-soft text-brand",
  PROGRESS: "bg-warning-soft text-warning",
  COMPLETED: "bg-success-soft text-success",
  CLOSED: "bg-surface-2 text-fg-muted",
  REFUNDED: "bg-surface-2 text-fg-muted",
};

export function StatusBadge({ status }: { status: FileServiceStatus }) {
  const t = useTranslations("Portal.fileServices.status");
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", TONE[status])}>
      {t(status)}
    </span>
  );
}
