import "server-only";

import { cache } from "react";
import { getServerSession } from "next-auth/next";

import { PORTAL_USER_TYPE } from "./constants";
import { authOptions } from "./next-auth-options";

/** The signed-in admin of one API-only tenant. */
interface PortalSession {
  userId: string;
  email: string;
  name: string;
  tenantId: string;
  companyName: string;
}

/** One session decode per request, however many loaders ask. */
export const getRawPortalSession = cache(() => getServerSession(authOptions));

/** Null for anything but a healthy portal admin session. */
export async function getPortalSession(): Promise<PortalSession | null> {
  const session = await getRawPortalSession();
  if (!session || session.error) return null;
  if (session.type !== PORTAL_USER_TYPE || !session.tenantId) return null;
  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    tenantId: session.tenantId,
    companyName: session.companyName ?? "",
  };
}
