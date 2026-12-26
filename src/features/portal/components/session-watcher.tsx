"use client";

import { useEffect, type ReactNode } from "react";
import { SessionProvider, signOut, useSession } from "next-auth/react";
import { useLocale } from "next-intl";

import { PORTAL_PATHS } from "../auth/constants";

function ExpiryWatcher() {
  const { data } = useSession();
  const locale = useLocale();
  const error = data ? data.error : undefined;
  useEffect(() => {
    if (error) void signOut({ callbackUrl: `/${locale}${PORTAL_PATHS.login}?session=expired` });
  }, [error, locale]);
  return null;
}

/**
 * Polls the session (every 3 min + on focus) so a rotated backend token
 * reaches the cookie and a dead session signs the visitor out.
 */
export function SessionWatcher({ children }: { children: ReactNode }) {
  return (
    <SessionProvider refetchInterval={180} refetchOnWindowFocus>
      <ExpiryWatcher />
      {children}
    </SessionProvider>
  );
}
