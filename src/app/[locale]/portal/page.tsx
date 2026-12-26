import { redirect } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";

export default async function PortalIndex({ params }: PageProps<"/[locale]/portal">) {
  const { locale } = await params;
  return redirect({ href: PORTAL_PATHS.dashboard, locale: locale as Locale });
}
