"use client";

import { Coins, FileCog, KeyRound, LayoutDashboard, LifeBuoy, Settings, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/features/portal/navigation";
import { cn } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";

// Add a section here (and to APP_SECTIONS in auth/post-login.ts) once its page exists.
const ITEMS = [
  { href: PORTAL_PATHS.dashboard, key: "dashboard", icon: LayoutDashboard },
  { href: PORTAL_PATHS.fileServices, key: "fileServices", icon: FileCog },
  { href: PORTAL_PATHS.autoManaged, key: "autoManaged", icon: Sparkles },
  { href: PORTAL_PATHS.billing, key: "billing", icon: Coins },
  { href: PORTAL_PATHS.apiKeys, key: "apiKeys", icon: KeyRound },
  { href: PORTAL_PATHS.support, key: "support", icon: LifeBuoy },
  { href: PORTAL_PATHS.settings, key: "settings", icon: Settings },
] as const;

export function PortalNav() {
  const t = useTranslations("Portal.app.nav");
  const pathname = usePathname();
  return (
    <nav className="-mb-px flex gap-1 overflow-x-auto">
      {ITEMS.map(({ href, key, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors",
              active ? "border-brand text-fg" : "border-transparent text-fg-muted hover:text-fg",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
