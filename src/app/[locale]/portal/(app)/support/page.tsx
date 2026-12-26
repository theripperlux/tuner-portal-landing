import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { ButtonLink } from "@/features/app-ui/button-link";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { pageParam } from "@/features/portal/billing/history-shell";
import { Pager } from "@/features/portal/billing/pager";
import { portalMetadata } from "@/features/portal/metadata";
import { listTickets } from "@/features/portal/support/api";
import { TicketStatusBadge } from "@/features/portal/support/ticket-status";
import { TICKET_STATUSES, type TicketStatus } from "@/features/portal/support/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/support">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaSupportTitle");
}

export default async function PortalSupportPage({ params, searchParams }: PageProps<"/[locale]/portal/support">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const rawStatus = Array.isArray(query.status) ? query.status[0] : query.status;
  const status = (TICKET_STATUSES as readonly string[]).includes(rawStatus ?? "") ? (rawStatus as TicketStatus) : null;
  const pageNumber = pageParam(query.page);
  const t = await getTranslations("Portal.support");
  const format = await getFormatter();

  let result: Awaited<ReturnType<typeof listTickets>> | null = null;
  try {
    result = await listTickets({ page: pageNumber, status });
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
        </div>
        <ButtonLink href={PORTAL_PATHS.supportNew}>
          <Plus className="size-4" aria-hidden />
          {t("new")}
        </ButtonLink>
      </div>

      <nav className="flex flex-wrap gap-1.5" aria-label={t("filterLabel")}>
        {[null, ...TICKET_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            href={{ pathname: PORTAL_PATHS.support, query: value ? { status: value } : {} }}
            aria-current={value === status ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              value === status ? "border-brand-line bg-brand-soft text-fg" : "border-line text-fg-muted hover:text-fg",
            )}
          >
            {value ? t(`status.${value}`) : t("all")}
          </Link>
        ))}
      </nav>

      {!result && (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}
      {result && result.rows.length === 0 && (
        <Card className="p-10 text-center">
          <p className="font-semibold">{t("emptyTitle")}</p>
          <p className="mt-1 text-sm text-fg-muted">{t("emptyBody")}</p>
        </Card>
      )}
      {result && result.rows.length > 0 && (
        <>
          <Card className="divide-y divide-line p-0">
            {result.rows.map((row) => (
              <Link
                key={row.id}
                href={`${PORTAL_PATHS.support}/${row.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-surface"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {row.unread && <span className="size-2 shrink-0 rounded-full bg-brand" aria-label={t("unread")} />}
                  <span className={cn("truncate", row.unread ? "font-semibold" : "font-medium")}>{row.subject}</span>
                </span>
                <span className="flex items-center gap-3 text-xs text-fg-muted">
                  {row.updatedAt &&
                    format.dateTime(new Date(row.updatedAt), { dateStyle: "medium", timeStyle: "short" })}
                  <TicketStatusBadge status={row.status} />
                </span>
              </Link>
            ))}
          </Card>
          <Pager pathname={PORTAL_PATHS.support} page={result.page} totalPages={result.totalPages} />
        </>
      )}
    </div>
  );
}
