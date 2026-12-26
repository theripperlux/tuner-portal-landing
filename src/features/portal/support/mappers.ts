import {
  TICKET_STATUSES,
  type PortalTicket,
  type PortalTicketMessage,
  type PortalTicketRow,
  type TicketStatus,
} from "./types";

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return typeof value === "object" && value !== null ? (value as Raw) : {};
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function idOf(value: unknown): string {
  if (typeof value === "string") return value;
  const record = asRecord(value);
  return "_id" in record ? idOf(record._id) : "";
}

function statusOf(value: unknown): TicketStatus {
  const s = str(value);
  return (TICKET_STATUSES as readonly string[]).includes(s) ? (s as TicketStatus) : "open";
}

export function toTicketRow(input: unknown): PortalTicketRow {
  const r = asRecord(input);
  return {
    id: idOf(r._id),
    subject: str(r.subject),
    status: statusOf(r.status),
    unread: r.unread === true || r.buyerRead === false,
    updatedAt: str(r.updatedAt) || null,
    createdAt: str(r.createdAt) || null,
  };
}

function toTicketMessage(input: unknown): PortalTicketMessage {
  const m = asRecord(input);
  const side = str(m.senderSide);
  const file = asRecord(m.file);
  const storedName = str(file.storedName);
  return {
    id: idOf(m._id),
    from: side === "buyer" ? "you" : side === "platform" ? "platform" : "system",
    text: str(m.text),
    attachment: storedName ? { storedName, name: str(file.originalName) || storedName } : null,
    createdAt: str(m.createdAt) || null,
  };
}

/** `GET /admin/marketplace/tickets/:id` → `{ ticket, messages, … }`; purchases and tenant info are dropped. */
export function toTicket(input: unknown): PortalTicket {
  const r = asRecord(input);
  const messages = Array.isArray(r.messages) ? r.messages.map(toTicketMessage) : [];
  return { ...toTicketRow(r.ticket), unread: false, messages };
}
