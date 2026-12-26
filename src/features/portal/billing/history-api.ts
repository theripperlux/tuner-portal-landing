import "server-only";

import { portalFetch } from "../api";
import { toInvoice, toJournalEntry, toOrder } from "./history-mappers";
import {
  HISTORY_PAGE_SIZE,
  type Paged,
  type PortalInvoice,
  type PortalJournalEntry,
  type PortalOrder,
} from "./history-types";

interface RawPage {
  data: unknown[];
  total: number;
  page: number;
  totalPages: number;
}

async function page<T>(path: string, pageNumber: number, map: (row: unknown) => T): Promise<Paged<T>> {
  const query = new URLSearchParams({ page: String(pageNumber), limit: String(HISTORY_PAGE_SIZE) });
  const res = await portalFetch<RawPage>(`${path}?${query.toString()}`);
  return {
    rows: res.data.map(map),
    page: res.page,
    totalPages: Math.max(1, res.totalPages),
    total: res.total,
  };
}

export function listOrders(pageNumber: number): Promise<Paged<PortalOrder>> {
  return page("/admin/billing/orders", pageNumber, toOrder);
}

export function listInvoices(pageNumber: number): Promise<Paged<PortalInvoice>> {
  return page("/admin/billing/invoices", pageNumber, toInvoice);
}

export function listJournal(pageNumber: number): Promise<Paged<PortalJournalEntry>> {
  return page("/admin/credit-journal", pageNumber, toJournalEntry);
}
