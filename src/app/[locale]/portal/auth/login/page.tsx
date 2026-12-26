import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { portalMetadata } from "@/features/portal/metadata";
import { AuthCard } from "@/features/portal/components/auth-card";
import { LoginForm } from "@/features/portal/components/login-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/auth/login">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaLoginTitle");
}

export default async function PortalLoginPage({ params }: PageProps<"/[locale]/portal/auth/login">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal");

  return (
    <AuthCard
      badge={t("badge")}
      title={t("login.title")}
      lead={t("login.lead")}
      footer={
        <>
          <p>
            {t("login.noAccount")}{" "}
            <Link href={PORTAL_PATHS.register} className="font-semibold text-fg hover:text-brand">
              {t("login.register")}
            </Link>
          </p>
          <p>
            {t("login.tenantHint")}{" "}
            <Link href="/login" className="font-semibold text-fg hover:text-brand">
              {t("login.tenantHintAction")}
            </Link>
          </p>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
