import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { Input } from "@/features/forms/ui";
import { buttonClass } from "@/features/forms/ui";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { PortalApiError } from "@/features/portal/api";
import { listFileServices } from "@/features/portal/file-services/api";
import { StatusBadge } from "@/features/portal/file-services/status-badge";
import { FILE_SERVICE_STATUSES, isFileServiceStatus } from "@/features/portal/file-services/types";
import { portalMetadata } from "@/features/portal/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/file-service">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaFileServicesTitle");
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PortalFileServicesPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/file-service">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const statusParam = first(query.status);
  const status = isFileServiceStatus(statusParam) ? statusParam : null;
  const search = first(query.q).trim().slice(0, 100);
  const pageNumber = Math.max(1, Number.parseInt(first(query.page), 10) || 1);

  const t = await getTranslations("Portal.fileServices");
  const format = await getFormatter();

  const hrefFor = (next: { status?: string | null; page?: number }) => {
    const q: Record<string, string> = {};
    const s = next.status === undefined ? status : next.status;
    if (s) q.status = s;
    if (search) q.q = search;
    if (next.page && next.page > 1) q.page = String(next.page);
    return { pathname: PORTAL_PATHS.fileServices, query: q };
  };

  let result: Awaited<ReturnType<typeof listFileServices>> | null = null;
  let loadError = false;
  try {
    result = await listFileServices({ page: pageNumber, status, search });
  } catch (err) {
    if (!(err instanceof PortalApiError)) throw err;
    loadError = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <nav className="flex flex-wrap gap-1.5" aria-label={t("filterLabel")}>
          {[null, ...FILE_SERVICE_STATUSES].map((value) => (
            <Link
              key={value ?? "all"}
              href={hrefFor({ status: value, page: 1 })}
              aria-current={value === status ? "page" : undefined}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                value === status
                  ? "border-brand-line bg-brand-soft text-fg"
                  : "border-line text-fg-muted hover:text-fg",
              )}
            >
              {value ? t(`status.${value}`) : t("all")}
            </Link>
          ))}
        </nav>
        <form className="ms-auto flex w-full gap-2 sm:w-72" action="" method="get">
          {status && <input type="hidden" name="status" value={status} />}
          <Input name="q" defaultValue={search} placeholder={t("searchPlaceholder")} aria-label={t("searchPlaceholder")} />
          <button type="submit" className={buttonClass("secondary", "md", "px-3")} aria-label={t("search")}>
            <Search className="size-4" aria-hidden />
          </button>
        </form>
      </div>

      {loadError && (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}

      {result && result.rows.length === 0 && (
        <Card className="p-10 text-center">
          <p className="font-semibold">{status || search ? t("noMatchTitle") : t("emptyTitle")}</p>
          <p className="mx-auto mt-1 max-w-lg text-sm leading-relaxed text-fg-muted">
            {status || search ? t("noMatchBody") : t("emptyBody")}
          </p>
          {!status && !search && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link href={PORTAL_PATHS.apiKeys} className={buttonClass("primary", "md")}>
                {t("emptyKeys")}
              </Link>
              {/* A file download from a route handler, not a page. */}
              <a href="/api/portal/api-guide" download className={buttonClass("secondary", "md")}>
                {t("emptyGuide")}
              </a>
            </div>
          )}
        </Card>
      )}

      {result && result.rows.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-start text-xs tracking-wide text-fg-subtle uppercase">
                <th className="px-4 py-3 text-start font-medium">{t("colRequest")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colVehicle")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colSolutions")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colStatus")}</th>
                <th className="px-4 py-3 text-start font-medium">{t("colCreated")}</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0 hover:bg-surface">
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link href={`${PORTAL_PATHS.fileServices}/${row.id}`} className="font-semibold text-fg hover:text-brand">
                      {row.requestId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{row.car || "—"}</p>
                    <p className="text-xs text-fg-muted">{row.controller || "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {[...row.solutions, ...(row.dtc ? [t("dtcOff")] : [])].join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-fg-muted">
                    {row.createdAt ? format.dateTime(new Date(row.createdAt), { dateStyle: "medium" }) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {result && result.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-fg-muted">
          <span>{t("pageOf", { page: result.page, pages: result.totalPages, total: result.total })}</span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link href={hrefFor({ page: result.page - 1 })} className={buttonClass("secondary")}>
                <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                {t("previous")}
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link href={hrefFor({ page: result.page + 1 })} className={buttonClass("secondary")}>
                {t("next")}
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
