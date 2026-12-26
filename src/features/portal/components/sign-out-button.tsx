"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/features/forms/ui";

import { PORTAL_PATHS } from "../auth/constants";

export function SignOutButton() {
  const t = useTranslations("Portal.app");
  const locale = useLocale();
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant="secondary"
      loading={pending}
      onClick={() => {
        setPending(true);
        void signOut({ callbackUrl: `/${locale}${PORTAL_PATHS.login}` });
      }}
    >
      {!pending && <LogOut className="size-4" aria-hidden />}
      {t("signOut")}
    </Button>
  );
}
