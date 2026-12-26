export type ApiKeyMode = "live" | "test";

export interface PortalApiKey {
  id: string;
  label: string;
  key: string;
  mode: ApiKeyMode;
  active: boolean;
  webhookUrl: string | null;
  createdAt: string | null;
}

/** Credentials the backend returns only once (create / new secret). */
export interface RevealedSecrets {
  label: string;
  key: string | null;
  secret: string | null;
  webhookSecret: string | null;
}

export interface PortalApiCall {
  id: string;
  credentialId: string;
  method: string;
  endpoint: string;
  status: number;
  ip: string;
  createdAt: string | null;
}

export interface PortalApiCallPage {
  rows: PortalApiCall[];
  page: number;
  totalPages: number;
  total: number;
}

export interface PortalWebhookFailure {
  id: string;
  credentialId: string;
  event: string;
  targetUrl: string;
  attempts: number;
  responseStatus: number | null;
  errorMessage: string;
  failedAt: string | null;
  lastRetryAt: string | null;
}
