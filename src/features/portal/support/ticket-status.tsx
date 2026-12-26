import { useTranslations } from "next-intl";

import { cn } from "@/features/forms/ui";

import type { TicketStatus } from "./types";

const TONE: Record<TicketStatus, string> = {
  open: "bg-warning-soft text-warning",
  pending: "bg-warning-soft text-warning",
  answered: "bg-success-soft text-success",
  closed: "bg-surface-2 text-fg-muted",
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const t = useTranslations("Portal.support.status");
  return (
    <span
      className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", TONE[status])}
    >
      {t(status)}
    </span>
  );
}
