import { redirect } from "@/features/portal/navigation";
import type { Locale } from "@/features/portal/navigation";
import { PORTAL_PATHS } from "@/features/portal/auth/constants";

/** Old sign-in address (emails, bookmarks): the site-wide `/login` page replaced it. */
export default async function OldPortalLoginPage({
  params,
  searchParams,
}: PageProps<"/[locale]/portal/auth/login">) {
  const { locale } = await params;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  const qs = query.toString();
  return redirect({ href: qs ? `${PORTAL_PATHS.login}?${qs}` : PORTAL_PATHS.login, locale: locale as Locale });
}
