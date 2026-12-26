export const TICKET_STATUSES = ["open", "pending", "answered", "closed"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export interface PortalTicketRow {
  id: string;
  subject: string;
  status: TicketStatus;
  unread: boolean;
  updatedAt: string | null;
  createdAt: string | null;
}

export interface PortalTicketMessage {
  id: string;
  from: "you" | "platform" | "system";
  text: string;
  attachment: { storedName: string; name: string } | null;
  createdAt: string | null;
}

export interface PortalTicket extends PortalTicketRow {
  messages: PortalTicketMessage[];
}

export const MAX_SUBJECT_LENGTH = 120;
export const MAX_TICKET_TEXT_LENGTH = 4000;
/** Uploads pass through the website server (server-action body limit). */
export const MAX_TICKET_ATTACHMENT_BYTES = 4 * 1024 * 1024;
