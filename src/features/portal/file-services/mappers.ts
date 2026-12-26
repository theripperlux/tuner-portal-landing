import {
  isFileServiceStatus,
  type PortalFileServiceDetail,
  type PortalFileServiceRow,
  type PortalMessage,
  type PortalMessageAuthor,
} from "./types";

/*
 * Backend admin documents → the slim shapes the portal renders. Only these
 * fields ever reach the browser (no tenant ids, file paths or work logs).
 */

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw | null {
  return typeof value === "object" && value !== null ? (value as Raw) : null;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function idOf(value: unknown): string {
  if (typeof value === "string") return value;
  const record = asRecord(value);
  if (record && "_id" in record) return idOf(record._id);
  return "";
}

function nameOf(value: unknown): string {
  const record = asRecord(value);
  return record ? str(record.name) : "";
}

function solutionNames(value: unknown): string[] {
  const record = asRecord(value);
  if (!record) return [];
  const names: string[] = [];
  for (const key of ["automatic", "requested"]) {
    const list = record[key];
    if (Array.isArray(list)) {
      for (const item of list) {
        const name = nameOf(item);
        if (name) names.push(name);
      }
    }
  }
  return names;
}

export function toRow(input: unknown): PortalFileServiceRow {
  const r = asRecord(input) ?? {};
  const id = idOf(r._id);
  const status = str(r.status);
  return {
    id,
    requestId: str(r.requestId) || id.slice(-10).toUpperCase(),
    status: isFileServiceStatus(status) ? status : "NEW",
    paymentStatus: str(r.paymentStatus),
    createdAt: str(r.createdAt) || null,
    car: nameOf(r.car),
    controller: nameOf(r.controller),
    solutions: solutionNames(r.solutions),
    dtc: Array.isArray(r.dtcOffList) && r.dtcOffList.length > 0,
    managed: r.isAutoManaged === true,
  };
}

function feeOf(value: unknown): number | null {
  const fee = asRecord(value);
  if (!fee) return null;
  const amount = typeof fee.amount === "number" ? fee.amount : 0;
  const dtcFee = typeof fee.dtcFee === "number" ? fee.dtcFee : 0;
  return Math.round((amount + dtcFee) * 100) / 100;
}

export function toDetail(input: unknown): PortalFileServiceDetail {
  const r = asRecord(input) ?? {};
  const test = r.mode === "test";
  return {
    ...toRow(r),
    test,
    fee: test ? null : feeOf(r.managedFee ?? r.tenantFee),
    ecuId: str(r.ecuId) || null,
    hasResult: Boolean(r.modFile),
  };
}

function authorOf(m: Raw): PortalMessageAuthor {
  if (m.messageType === "note" && m.system === true) return "system";
  if (m.sender === "customer") return "customer";
  const poster = idOf(m.senderTenant);
  const owner = idOf(m.tenant);
  if (poster && owner && poster !== owner) return "platform";
  return "tenant";
}

export function toMessage(input: unknown): PortalMessage {
  const m = asRecord(input) ?? {};
  const from = authorOf(m);
  const file = str(m.file);
  const sender = asRecord(m.senderTenant);
  let authorName: string | null = null;
  if (from === "customer") authorName = str(m.externalAuthor) || null;
  else if (from === "platform" && sender) authorName = str(sender.companyName) || null;
  return {
    id: idOf(m._id),
    from,
    authorName,
    text: str(m.text),
    internal: m.messageType === "note" && m.system !== true,
    attachmentName: file ? str(m.fileName) || file.split("/").pop() || "file" : null,
    createdAt: str(m.createdAt),
  };
}
