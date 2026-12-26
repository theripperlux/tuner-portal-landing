import { createNavigation } from "next-intl/navigation";

import { routing as siteRouting } from "@/i18n/routing";

/**
 * Locale-aware navigation for the portal. The marketing site's routing has a
 * fixed `pathnames` table (localized slugs); portal URLs carry ids
 * (`/portal/file-service/<id>`), so the portal navigates without that table —
 * same locales and `/<locale>/` prefix, any path.
 */
export const routing = {
  locales: siteRouting.locales,
  defaultLocale: siteRouting.defaultLocale,
};

export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
