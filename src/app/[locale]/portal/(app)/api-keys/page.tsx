import type { Metadata } from "next";
import { BookOpen, Braces, ChevronLeft, ChevronRight, FileDown } from "lucide-react";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { buttonClass } from "@/features/forms/ui";
import { Card } from "@/features/app-ui/card";
import { cn } from "@/features/forms/ui";
import { CopyButton } from "@/features/app-ui/copy-button";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { listApiCalls, listApiKeys, listWebhookFailures } from "@/features/portal/api-keys/api";
import { ApiKeysManager } from "@/features/portal/api-keys/api-keys-manager";
import { WebhookFailures } from "@/features/portal/api-keys/webhook-failures";
import { portalMetadata } from "@/features/portal/metadata";

// Public base URL integrators call (shown with a link to the API reference); hidden when unset.
const PUBLIC_API_URL = (process.env.PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/api-keys">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaApiKeysTitle");
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** Each section loads on its own, so one failing call doesn't blank the page. */
async function settle<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (err) {
    if (err instanceof PortalApiError) return null;
    throw err;
  }
}

export default async function PortalApiKeysPage({ params, searchParams }: PageProps<"/[locale]/portal/api-keys">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const query = await searchParams;
  const callsPage = Math.max(1, Number.parseInt(first(query.calls), 10) || 1);

  const [keys, calls, failures] = await Promise.all([
    settle(listApiKeys),
    settle(() => listApiCalls(callsPage)),
    settle(listWebhookFailures),
  ]);

  const t = await getTranslations("Portal.apiKeys");
  // A request that only needs a key: proves the key pair works.
  const firstCall = `curl ${PUBLIC_API_URL}/api/v1/tenant/balance \\\n  -H "x-api-key: YOUR_KEY" -H "x-api-secret: YOUR_SECRET"`;
  const format = await getFormatter();
  const keyLabels: Record<string, string> = {};
  for (const key of keys ?? []) keyLabels[key.id] = key.label || key.key.slice(0, 12);
  const callsHref = (page: number) => ({
    pathname: PORTAL_PATHS.apiKeys,
    query: page > 1 ? { calls: String(page) } : {},
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("lead")}</p>
      </div>

      <Card className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5 text-sm">
        {PUBLIC_API_URL ? (
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{t("baseUrl")}</p>
            <div className="mt-1 flex items-center gap-2">
              <code className="min-w-0 truncate rounded-md bg-surface px-2 py-1 font-mono text-xs">
                {PUBLIC_API_URL}/api/v1
              </code>
              <CopyButton value={`${PUBLIC_API_URL}/api/v1`} label={t("copy")} />
            </div>
          </div>
        ) : (
          <p className="min-w-0 text-fg-muted">{t("guideLead")}</p>
        )}
        <div className="ms-auto flex flex-wrap gap-2">
          {/* A file download from a route handler, not a page. */}
          <a href="/api/portal/api-guide" download className={buttonClass("primary", "md")}>
            <FileDown className="size-4" aria-hidden />
            {t("guidePdf")}
          </a>
          {PUBLIC_API_URL && (
            <a
              href={`${PUBLIC_API_URL}/api/docs`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("secondary", "md")}
            >
              <BookOpen className="size-4" aria-hidden />
              {t("docs")}
            </a>
          )}
          {PUBLIC_API_URL && (
            <a
              href={`${PUBLIC_API_URL}/api/docs/openapi.json`}
              target="_blank"
              rel="noopener noreferrer"
              title={t("openApiHint")}
              className={buttonClass("secondary", "md")}
            >
              <Braces className="size-4" aria-hidden />
              {t("openApi")}
            </a>
          )}
        </div>
      </Card>

      {PUBLIC_API_URL && (
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">{t("firstCallTitle")}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-muted">{t("firstCallBody")}</p>
            </div>
            <CopyButton value={firstCall} label={t("copy")} />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-surface-2 p-4 font-mono text-xs leading-relaxed text-fg" dir="ltr">
            {firstCall}
          </pre>
        </Card>
      )}

      {keys ? (
        <ApiKeysManager keys={keys} />
      ) : (
        <Card className="p-6 text-sm text-fg-muted" role="alert">
          {t("loadError")}
        </Card>
      )}

      {failures && <WebhookFailures failures={failures} keyLabels={keyLabels} />}

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">{t("calls.title")}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-fg-muted">{t("calls.lead")}</p>
        </div>
        {!calls && (
          <Card className="p-6 text-sm text-fg-muted" role="alert">
            {t("loadError")}
          </Card>
        )}
        {calls && calls.rows.length === 0 && <Card className="p-6 text-sm text-fg-muted">{t("calls.empty")}</Card>}
        {calls && calls.rows.length > 0 && (
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-line text-xs tracking-wide text-fg-subtle uppercase">
                  <th className="px-4 py-3 text-start font-medium">{t("calls.colTime")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("calls.colRequest")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("calls.colStatus")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("calls.colKey")}</th>
                  <th className="px-4 py-3 text-start font-medium">{t("calls.colIp")}</th>
                </tr>
              </thead>
              <tbody>
                {calls.rows.map((row) => (
                  <tr key={row.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 whitespace-nowrap text-fg-muted">
                      {row.createdAt
                        ? format.dateTime(new Date(row.createdAt), {
                            dateStyle: "medium",
                            timeStyle: "medium",
                          })
                        : "—"}
                    </td>
                    <td className="max-w-[360px] px-4 py-2.5 font-mono text-xs">
                      <span className="font-semibold">{row.method}</span>{" "}
                      <span className="break-all text-fg-muted">{row.endpoint}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono text-xs font-semibold",
                          row.status >= 500
                            ? "bg-brand-soft text-brand"
                            : row.status >= 400
                              ? "bg-warning-soft text-warning"
                              : "bg-success-soft text-success",
                        )}
                      >
                        {row.status || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-fg-muted">
                      {keyLabels[row.credentialId] ?? t("calls.deletedKey")}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-fg-muted">{row.ip || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {calls && calls.totalPages > 1 && (
          <div className="flex items-center justify-between text-sm text-fg-muted">
            <span>{t("calls.pageOf", { page: calls.page, pages: calls.totalPages })}</span>
            <div className="flex gap-2">
              {calls.page > 1 && (
                <Link href={callsHref(calls.page - 1)} scroll={false} className={buttonClass("secondary")}>
                  <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                  {t("calls.previous")}
                </Link>
              )}
              {calls.page < calls.totalPages && (
                <Link href={callsHref(calls.page + 1)} scroll={false} className={buttonClass("secondary")}>
                  {t("calls.next")}
                  <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
