import "server-only";

import { portalFetch } from "../api";
import { toTicket, toTicketRow } from "./mappers";
import type { PortalTicket, PortalTicketRow, TicketStatus } from "./types";

const TICKET_PAGE_SIZE = 20;

interface RawPage {
  data: unknown[];
  total: number;
  page: number;
  totalPages: number;
}

export async function listTickets(options: {
  page: number;
  status: TicketStatus | null;
}): Promise<{ rows: PortalTicketRow[]; page: number; totalPages: number; total: number }> {
  const query = new URLSearchParams({ page: String(options.page), limit: String(TICKET_PAGE_SIZE) });
  if (options.status) query.set("status", options.status);
  const res = await portalFetch<RawPage>(`/admin/marketplace/tickets?${query.toString()}`);
  return { rows: res.data.map(toTicketRow), page: res.page, totalPages: Math.max(1, res.totalPages), total: res.total };
}

/** Opening the thread also marks it read for the account. */
export async function getTicket(id: string): Promise<PortalTicket> {
  return toTicket(await portalFetch<unknown>(`/admin/marketplace/tickets/${encodeURIComponent(id)}`));
}
