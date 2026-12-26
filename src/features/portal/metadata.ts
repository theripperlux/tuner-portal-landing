import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

type TitleKey =
  | "metaLoginTitle"
  | "metaForgotTitle"
  | "metaDashboardTitle"
  | "metaFileServicesTitle"
  | "metaAutoManagedTitle"
  | "metaApiKeysTitle"
  | "metaBillingTitle"
  | "metaBillingProfileTitle"
  | "metaOrdersTitle"
  | "metaInvoicesTitle"
  | "metaJournalTitle"
  | "metaSettingsTitle"
  | "metaSupportTitle";

/** Portal pages are account pages: never indexed, never in the sitemap. */
export async function portalMetadata(locale: string, key: TitleKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Portal" });
  return { title: t(key), robots: { index: false, follow: false } };
}
