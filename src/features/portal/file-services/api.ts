import "server-only";

import { portalFetch } from "../api";
import { toDetail, toMessage, toRow } from "./mappers";
import type { FileServiceStatus, PortalFileServiceDetail, PortalFileServicePage, PortalMessage } from "./types";

const FILE_SERVICE_PAGE_SIZE = 20;

interface ListResponse {
  data: unknown[];
  total: number;
  page: number;
  totalPages: number;
}

export async function listFileServices(options: {
  page: number;
  status: FileServiceStatus | null;
  search: string;
}): Promise<PortalFileServicePage> {
  const query = new URLSearchParams({
    page: String(options.page),
    limit: String(FILE_SERVICE_PAGE_SIZE),
  });
  if (options.status) query.set("status", options.status);
  if (options.search) query.set("search", options.search);
  const res = await portalFetch<ListResponse>(`/admin/file-service?${query.toString()}`);
  return {
    rows: res.data.map(toRow),
    total: res.total,
    page: res.page,
    totalPages: Math.max(1, res.totalPages),
  };
}

export async function getFileService(id: string): Promise<PortalFileServiceDetail> {
  return toDetail(await portalFetch<unknown>(`/admin/file-service/${encodeURIComponent(id)}`));
}

export async function getFileServiceMessages(id: string): Promise<PortalMessage[]> {
  const list = await portalFetch<unknown[]>(`/admin/file-service/${encodeURIComponent(id)}/messages`);
  return list.map(toMessage);
}
