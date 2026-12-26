import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { portalMetadata } from "@/features/portal/metadata";
import { AuthCard } from "@/features/portal/components/auth-card";
import { RegisterForm } from "@/features/portal/components/register-form";
import { countryOptions } from "@/features/portal/auth/countries";

export async function generateMetadata({ params }: PageProps<"/[locale]/portal/auth/register">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaRegisterTitle");
}

export default async function PortalRegisterPage({ params }: PageProps<"/[locale]/portal/auth/register">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal");

  return (
    <AuthCard
      wide
      badge={t("badge")}
      title={t("register.title")}
      lead={t("register.lead")}
      footer={
        <>
          <p>
            {t("register.haveAccount")}{" "}
            <Link href={PORTAL_PATHS.login} className="font-semibold text-fg hover:text-brand">
              {t("register.signIn")}
            </Link>
          </p>
          <p>
            {t("register.wantPortal")}{" "}
            <Link href="/register" className="font-semibold text-fg hover:text-brand">
              {t("register.wantPortalAction")}
            </Link>
          </p>
        </>
      }
    >
      <RegisterForm countries={countryOptions(locale)} />
    </AuthCard>
  );
}
