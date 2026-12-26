import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { PortalApiError } from "@/features/portal/api";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { portalMetadata } from "@/features/portal/metadata";
import { getTicket } from "@/features/portal/support/api";
import { TicketThread } from "@/features/portal/support/ticket-thread";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/support/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaSupportTitle");
}

export default async function PortalTicketPage({ params }: PageProps<"/[locale]/portal/support/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);
  if (!OBJECT_ID.test(id)) notFound();
  let ticket: Awaited<ReturnType<typeof getTicket>>;
  try {
    ticket = await getTicket(id);
  } catch (err) {
    if (err instanceof PortalApiError && (err.status === 404 || err.status === 403)) notFound();
    throw err;
  }
  const t = await getTranslations("Portal.support");
  return (
    <div className="space-y-6">
      <Link href={PORTAL_PATHS.support} className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
        <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t("back")}
      </Link>
      <TicketThread initial={ticket} />
    </div>
  );
}
