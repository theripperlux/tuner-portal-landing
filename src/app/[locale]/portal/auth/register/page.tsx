import { redirect } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";

/** Old sign-up address: every account now applies through `/register` (reviewed). */
export default async function OldPortalRegisterPage({ params }: PageProps<"/[locale]/portal/auth/register">) {
  const { locale } = await params;
  return redirect({ href: "/register", locale: locale as Locale });
}
