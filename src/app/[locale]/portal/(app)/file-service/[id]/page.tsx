import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { Card } from "@/features/app-ui/card";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { getFileService, getFileServiceMessages } from "@/features/portal/file-services/api";
import { FileServiceChat } from "@/features/portal/file-services/file-service-chat";
import { ForwardingButton } from "@/features/portal/file-services/forwarding-button";
import { StatusBadge } from "@/features/portal/file-services/status-badge";
import { portalMetadata } from "@/features/portal/metadata";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/file-service/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaFileServicesTitle");
}

export default async function PortalFileServicePage({ params }: PageProps<"/[locale]/portal/file-service/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);
  if (!OBJECT_ID.test(id)) notFound();

  let detail: Awaited<ReturnType<typeof getFileService>>;
  let messages: Awaited<ReturnType<typeof getFileServiceMessages>>;
  try {
    [detail, messages] = await Promise.all([getFileService(id), getFileServiceMessages(id)]);
  } catch (err) {
    if (err instanceof PortalApiError && (err.status === 404 || err.status === 403)) notFound();
    throw err;
  }

  const t = await getTranslations("Portal.fileServices");
  const format = await getFormatter();
  const canForward =
    !detail.managed &&
    !detail.test &&
    detail.paymentStatus !== "PAID" &&
    !["COMPLETED", "CLOSED", "REFUNDED"].includes(detail.status);
  const canTakeBack =
    detail.managed &&
    detail.paymentStatus === "UNPAID" &&
    !detail.hasResult &&
    (detail.status === "NEW" || detail.status === "OPEN");
  const solutions = [...detail.solutions, ...(detail.dtc ? [t("dtcOff")] : [])];

  const facts: { label: string; value: string }[] = [
    { label: t("colVehicle"), value: detail.car || "—" },
    { label: t("ecu"), value: detail.controller || "—" },
    { label: t("colSolutions"), value: solutions.join(", ") || "—" },
    { label: t("handledBy"), value: detail.managed ? t("handledByPlatform") : t("handledByYou") },
    {
      label: t("fee"),
      value: detail.test ? t("testJob") : detail.fee === null ? "—" : t("credits", { amount: detail.fee }),
    },
    { label: t("payment"), value: detail.paymentStatus ? t(`paymentStatus.${detail.paymentStatus}`) : "—" },
    {
      label: t("colCreated"),
      value: detail.createdAt
        ? format.dateTime(new Date(detail.createdAt), { dateStyle: "medium", timeStyle: "short" })
        : "—",
    },
  ];

  return (
    <div className="space-y-6">
      <Link href={PORTAL_PATHS.fileServices} className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
        <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t("back")}
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-semibold tracking-tight">{detail.requestId}</h1>
        <StatusBadge status={detail.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit p-5">
          <dl className="space-y-4 text-sm">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs font-medium tracking-wide text-fg-subtle uppercase">{fact.label}</dt>
                <dd className="mt-0.5 break-words">{fact.value}</dd>
              </div>
            ))}
          </dl>
          {(canForward || canTakeBack) && (
            <div className="mt-5 border-t border-line pt-5">
              <ForwardingButton fileServiceId={detail.id} forward={canForward} />
            </div>
          )}
        </Card>
        <FileServiceChat fileServiceId={detail.id} initialMessages={messages} />
      </div>
    </div>
  );
}
