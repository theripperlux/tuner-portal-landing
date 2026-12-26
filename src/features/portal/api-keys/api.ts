import "server-only";

import { portalFetch } from "../api";
import { toApiCall, toApiKey, toWebhookFailure } from "./mappers";
import type { PortalApiCallPage, PortalApiKey, PortalWebhookFailure } from "./types";

const API_CALLS_PAGE_SIZE = 20;
const WEBHOOK_FAILURES_SHOWN = 50;

interface Paged {
  data: unknown[];
  total: number;
  page: number;
  totalPages: number;
}

export async function listApiKeys(): Promise<PortalApiKey[]> {
  const list = await portalFetch<unknown[]>("/api/api-credentials");
  return list.map(toApiKey);
}

export async function listApiCalls(page: number): Promise<PortalApiCallPage> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(API_CALLS_PAGE_SIZE),
  });
  const res = await portalFetch<Paged>(`/api/api-credentials/activity?${query.toString()}`);
  return {
    rows: res.data.map(toApiCall),
    page: res.page,
    totalPages: Math.max(1, res.totalPages),
    total: res.total,
  };
}

/** Deliveries that used up every retry and still need attention. */
export async function listWebhookFailures(): Promise<PortalWebhookFailure[]> {
  const query = new URLSearchParams({
    resolved: "false",
    page: "1",
    limit: String(WEBHOOK_FAILURES_SHOWN),
  });
  const res = await portalFetch<Paged>(`/admin/webhook-deliveries?${query.toString()}`);
  return res.data.map(toWebhookFailure);
}
