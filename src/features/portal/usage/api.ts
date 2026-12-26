import "server-only";

import { portalFetch } from "../api";

export interface UsageMonth {
  /** `YYYY-MM` (UTC). */
  month: string;
  jobs: number;
  forwarded: number;
  completed: number;
  spent: number;
  avgTurnaroundMinutes: number | null;
}

function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Last six months of the account's live jobs (oldest first). */
export async function getUsage(): Promise<UsageMonth[]> {
  const rows = await portalFetch<unknown[]>("/admin/usage?months=6");
  return rows.map((input) => {
    const r = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
    return {
      month: typeof r.month === "string" ? r.month : "",
      jobs: num(r.jobs),
      forwarded: num(r.forwarded),
      completed: num(r.completed),
      spent: num(r.spent),
      avgTurnaroundMinutes: typeof r.avgTurnaroundMinutes === "number" ? r.avgTurnaroundMinutes : null,
    };
  });
}
