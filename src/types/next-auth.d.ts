import "next-auth";
import "next-auth/jwt";

/** The portal admits only the admin of an API-only tenant. */
type PortalSessionType = "admin";

declare module "next-auth" {
  interface User {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    tenantId: string;
    companyName: string;
    type: PortalSessionType;
    origin: string;
  }

  interface Session {
    accessToken?: string;
    tenantId: string;
    companyName?: string;
    type: PortalSessionType;
    error?: string;
    user: {
      id: string;
      name: string;
      email: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpires?: number;
    tenantId?: string;
    backendUserId?: string;
    companyName?: string;
    type?: PortalSessionType;
    origin?: string;
    error?: string;
  }
}
