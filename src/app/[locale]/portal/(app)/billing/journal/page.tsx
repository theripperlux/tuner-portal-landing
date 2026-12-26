import type { Metadata } from "next";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { listJournal } from "@/features/portal/billing/history-api";
import { HistoryShell, pageParam } from "@/features/portal/billing/history-shell";
import { Pager } from "@/features/portal/billing/pager";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing/journal">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaJournalTitle");
}

export default async function PortalJournalPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/billing/journal">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const pageNumber = pageParam((await searchParams).page);
  const t = await getTranslations("Portal.billing.history");
  const format = await getFormatter();
  // Unknown values (a new backend enum) fall back to the raw value.
  const labelOr = (key: string, raw: string): string =>
    t.has(key as Parameters<typeof t>[0]) ? t(key as Parameters<typeof t>[0]) : raw;

  let result: Awaited<ReturnType<typeof listJournal>> | null = null;
  try {
    result = await listJournal(pageNumber);
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <HistoryShell section="journal" loadError={!result} empty={!!result && result.rows.length === 0}>
      {result && (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-4 py-3 text-start font-medium">{t("colDate")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colEntry")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("colChange")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("colBalance")}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {row.createdAt
                        ? format.dateTime(new Date(row.createdAt), { dateStyle: "medium", timeStyle: "short" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{labelOr(`action.${row.action}`, row.action)}</p>
                      {row.description && <p className="text-xs text-fg-muted">{row.description}</p>}
                      {row.fileServiceId && (
                        <Link
                          href={`${PORTAL_PATHS.fileServices}/${row.fileServiceId}`}
                          className="text-xs font-medium text-brand hover:underline"
                        >
                          {t("openFile")}
                        </Link>
                      )}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-end font-semibold whitespace-nowrap",
                        row.amount < 0 ? "text-brand" : "text-success",
                      )}
                    >
                      {row.amount > 0 ? "+" : ""}
                      {format.number(row.amount)}
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">{format.number(row.balanceAfter)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pager pathname={PORTAL_PATHS.billingJournal} page={result.page} totalPages={result.totalPages} />
        </>
      )}
    </HistoryShell>
  );
}
