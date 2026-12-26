import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import type { Locale } from "@/features/portal/navigation";
import { Link } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { portalMetadata } from "@/features/portal/metadata";
import { NewTicketForm } from "@/features/portal/support/new-ticket-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/support/new">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaSupportTitle");
}

export default async function PortalNewTicketPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/support/new">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal.support");
  // `?topic=admin-panel` (dashboard card): a ready-made request for the hosted admin panel.
  const adminPanel = (await searchParams).topic === "admin-panel";
  const tp = await getTranslations("Portal.app.adminPanel");
  return (
    <div className="space-y-6">
      <Link href={PORTAL_PATHS.support} className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
        <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t("back")}
      </Link>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("newTitle")}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fg-muted">{t("newLead")}</p>
      </div>
      <NewTicketForm
        initialSubject={adminPanel ? tp("ticketSubject") : ""}
        initialText={adminPanel ? tp("ticketText") : ""}
      />
    </div>
  );
}
