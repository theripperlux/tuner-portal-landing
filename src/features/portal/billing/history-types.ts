export const ORDER_STATUSES = ["pending", "completed", "failed", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface PortalOrder {
  id: string;
  createdAt: string | null;
  packageName: string;
  credits: number;
  net: number;
  vat: number;
  total: number;
  currency: string;
  paymentType: string;
  status: OrderStatus;
}

export interface PortalInvoice {
  id: string;
  number: string;
  creditNote: boolean;
  /** Number of the invoice a credit note cancels. */
  relatedNumber: string | null;
  issuedAt: string | null;
  packageName: string;
  credits: number;
  total: number;
  currency: string;
}

export interface PortalJournalEntry {
  id: string;
  createdAt: string | null;
  action: string;
  description: string;
  amount: number;
  balanceAfter: number;
  /** Set when the row belongs to a file service (fees). */
  fileServiceId: string | null;
}

export interface Paged<T> {
  rows: T[];
  page: number;
  totalPages: number;
  total: number;
}

export const HISTORY_PAGE_SIZE = 20;
