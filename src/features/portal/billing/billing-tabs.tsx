"use client";

import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/features/portal/navigation";
import { cn } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";

const TABS = [
  { href: PORTAL_PATHS.billing, key: "shop" },
  { href: PORTAL_PATHS.billingOrders, key: "orders" },
  { href: PORTAL_PATHS.billingInvoices, key: "invoices" },
  { href: PORTAL_PATHS.billingJournal, key: "journal" },
] as const;

/** Sub-navigation of the Credits section. */
export function BillingTabs() {
  const t = useTranslations("Portal.billing.tabs");
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-1.5" aria-label={t("label")}>
      {TABS.map(({ href, key }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              active ? "border-brand-line bg-brand-soft text-fg" : "border-line text-fg-muted hover:text-fg",
            )}
          >
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
