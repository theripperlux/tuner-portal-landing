export const FILE_SERVICE_STATUSES = ["NEW", "OPEN", "PROGRESS", "COMPLETED", "CLOSED", "REFUNDED"] as const;
export type FileServiceStatus = (typeof FILE_SERVICE_STATUSES)[number];

export function isFileServiceStatus(value: string): value is FileServiceStatus {
  return (FILE_SERVICE_STATUSES as readonly string[]).includes(value);
}

export interface PortalFileServiceRow {
  id: string;
  requestId: string;
  status: FileServiceStatus;
  paymentStatus: string;
  createdAt: string | null;
  car: string;
  controller: string;
  solutions: string[];
  dtc: boolean;
  /** true = our tuning team handles the job; false = the account's own team (through the API). */
  managed: boolean;
}

export interface PortalFileServiceDetail extends PortalFileServiceRow {
  test: boolean;
  /** What the account is charged at completion; null when not priced (test). */
  fee: number | null;
  ecuId: string | null;
  /** A result file has been uploaded (a forwarded job can no longer be taken back). */
  hasResult: boolean;
}

export interface PortalFileServicePage {
  rows: PortalFileServiceRow[];
  total: number;
  page: number;
  totalPages: number;
}

/**
 * Who wrote a chat message: the account's own customer (relayed by its
 * app), the account's team, the platform team, or the system.
 */
export type PortalMessageAuthor = "customer" | "tenant" | "platform" | "system";

export interface PortalMessage {
  id: string;
  from: PortalMessageAuthor;
  authorName: string | null;
  text: string;
  /** Internal note between the account and the platform — not shown to the customer. */
  internal: boolean;
  attachmentName: string | null;
  createdAt: string;
}
