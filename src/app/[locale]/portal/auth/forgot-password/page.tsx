import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";
import { portalMetadata } from "@/features/portal/metadata";
import { AuthCard } from "@/features/portal/components/auth-card";
import { ForgotPasswordForm } from "@/features/portal/components/forgot-password-form";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/portal/auth/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  return portalMetadata(locale, "metaForgotTitle");
}

export default async function PortalForgotPasswordPage({
  params,
}: PageProps<"/[locale]/portal/auth/forgot-password">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Portal");

  return (
    <AuthCard
      badge={t("badge")}
      title={t("forgot.title")}
      lead={t("forgot.lead")}
      footer={
        <Link href={PORTAL_PATHS.login} className="font-semibold text-fg hover:text-brand">
          {t("backToLogin")}
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
