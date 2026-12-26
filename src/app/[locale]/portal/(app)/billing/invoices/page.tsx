import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { listInvoices } from "@/features/portal/billing/history-api";
import { HistoryShell, pageParam } from "@/features/portal/billing/history-shell";
import { Pager } from "@/features/portal/billing/pager";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/billing/invoices">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaInvoicesTitle");
}

export default async function PortalInvoicesPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/billing/invoices">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const pageNumber = pageParam((await searchParams).page);
  const t = await getTranslations("Portal.billing.history");
  const format = await getFormatter();

  let result: Awaited<ReturnType<typeof listInvoices>> | null = null;
  try {
    result = await listInvoices(pageNumber);
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
  }

  return (
    <HistoryShell section="invoices" loadError={!result} empty={!!result && result.rows.length === 0}>
      {result && (
        <>
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-line text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-4 py-3 text-start font-medium">{t("colNumber")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colDate")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("colPackages")}</th>
                  <th className="px-4 py-3 text-end font-medium">{t("colTotal")}</th>
                  <th className="px-4 py-3 text-end font-medium">
                    <span className="sr-only">{t("download")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((inv) => (
                  <tr key={inv.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold">{inv.number}</p>
                      {inv.creditNote && (
                        <p className="text-xs text-fg-muted">
                          {inv.relatedNumber ? t("creditNoteFor", { number: inv.relatedNumber }) : t("creditNote")}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                      {inv.issuedAt ? format.dateTime(new Date(inv.issuedAt), { dateStyle: "medium" }) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {inv.packageName || "—"}
                      {inv.credits !== 0 && (
                        <span className="text-fg-muted">
                          {" "}
                          · {t("creditsAmount", { amount: format.number(inv.credits) })}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      {format.number(inv.total, { style: "currency", currency: inv.currency })}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <a
                        href={`/api/portal/billing/invoices/${inv.id}/pdf`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-line-strong px-2.5 py-1 text-xs font-medium hover:border-fg-subtle"
                      >
                        <Download className="size-3.5" aria-hidden />
                        PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Pager pathname={PORTAL_PATHS.billingInvoices} page={result.page} totalPages={result.totalPages} />
        </>
      )}
    </HistoryShell>
  );
}
