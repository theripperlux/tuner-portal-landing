import {
  ORDER_STATUSES,
  type OrderStatus,
  type PortalInvoice,
  type PortalJournalEntry,
  type PortalOrder,
} from "./history-types";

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

/** Plain numbers or Decimal128 (`{ $numberDecimal }`). */
function num(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const record = asRecord(value);
  if (typeof record.$numberDecimal === "string") {
    const parsed = Number(record.$numberDecimal);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function toOrder(input: unknown): PortalOrder {
  const r = asRecord(input);
  const status = str(r.status);
  return {
    id: idOf(r._id),
    createdAt: str(r.createdAt) || null,
    packageName: str(r.packageName),
    credits: num(r.credits),
    net: num(r.price),
    vat: num(r.vatAmount),
    total: num(r.totalPrice),
    currency: str(r.currency) || "EUR",
    paymentType: str(r.paymentType),
    status: isOrderStatus(status) ? status : "pending",
  };
}

export function toInvoice(input: unknown): PortalInvoice {
  const r = asRecord(input);
  const related = asRecord(r.relatedInvoice);
  return {
    id: idOf(r._id),
    number: str(r.number),
    creditNote: r.type === "credit-note",
    relatedNumber: str(related.number) || null,
    issuedAt: str(r.issuedAt) || str(r.createdAt) || null,
    packageName: str(r.packageName),
    credits: num(r.credits),
    total: num(r.totalPrice),
    currency: str(r.currency) || "EUR",
  };
}

export function toJournalEntry(input: unknown): PortalJournalEntry {
  const r = asRecord(input);
  const refType = str(r.referenceType);
  const refId = idOf(r.referenceId);
  return {
    id: idOf(r._id),
    createdAt: str(r.createdAt) || null,
    action: str(r.action),
    description: str(r.description),
    amount: num(r.amount),
    balanceAfter: num(r.balanceAfter),
    fileServiceId: refType === "file_service" && refId ? refId : null,
  };
}
