import type { AccountPricing, BundleItem } from "./types";

/** Keys of the DTC / CVN service rows — match the backend's `platformRowKey`. */
const DTC_KEY = "PLATFORM_DTC";
const CVN_KEY = "PLATFORM_CVN";

export interface JobInput {
  makeType: string;
  /** No tuning solutions, only DTC codes removed. */
  dtcOnly: boolean;
  categories: string[];
  /** DTC codes removed (our DTC service). */
  dtc: boolean;
  /** CVN correction (our CVN service). */
  cvn: boolean;
}

export interface JobPrice {
  /** Work fee before bundle deals. */
  workBase: number;
  /** Work fee after bundle deals. */
  work: number;
  dtcFee: number;
  cvnFee: number;
  total: number;
}

export interface JobComparison {
  managed: JobPrice;
  own: JobPrice;
}

function itemKey(item: BundleItem): string {
  if (item.platformService === "DTC") return DTC_KEY;
  if (item.platformService === "CVN") return CVN_KEY;
  return (item.category ?? "").toUpperCase();
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Bundle deals, as the backend applies them (`applyToBreakdown`): a deal
 * counts when the job has every one of its items; each covered row is
 * lowered to the cheapest matching deal price, never raised.
 */
function applyBundles(pricing: AccountPricing, makeType: string, rows: Map<string, number>): Map<string, number> {
  const best = new Map<string, number>();
  for (const deal of pricing.bundles) {
    if (deal.makeType !== makeType) continue;
    const keys = deal.items.map(itemKey);
    if (keys.length === 0 || !keys.every((key) => rows.has(key))) continue;
    deal.items.forEach((item, index) => {
      const key = keys[index];
      const prev = best.get(key);
      if (prev === undefined || item.credits < prev) best.set(key, item.credits);
    });
  }
  const out = new Map<string, number>();
  for (const [key, credits] of rows) {
    const deal = best.get(key);
    out.set(key, deal !== undefined && deal < credits ? Math.max(0, deal) : credits);
  }
  return out;
}

function serviceRows(pricing: AccountPricing, job: JobInput): Map<string, number> {
  const rows = new Map<string, number>();
  if (job.dtc || job.dtcOnly) rows.set(DTC_KEY, pricing.dtcFee || 0);
  if (job.cvn) rows.set(CVN_KEY, pricing.cvnFee || 0);
  return rows;
}

/**
 * What one finished job costs with Auto-Managed (our team) and without it
 * (your team), mirroring the backend's `resolveTenantFee`:
 *  - Auto-Managed: each selected category once, at its price for the
 *    vehicle type, then bundle deals; a DTC-only job costs the DTC fee.
 *  - Your team: the flat per-job fee.
 *  - Either way, using our DTC / CVN service adds its fee (deals may lower it).
 */
export function compareJob(pricing: AccountPricing, job: JobInput): JobComparison {
  const services = serviceRows(pricing, job);

  // Your team: flat fee; only service-only deals can apply.
  const ownServices = applyBundles(pricing, job.makeType, services);
  const ownDtc = ownServices.get(DTC_KEY) ?? 0;
  const ownCvn = ownServices.get(CVN_KEY) ?? 0;
  const ownWork = pricing.baseFileCredits || 0;
  const own: JobPrice = {
    workBase: ownWork,
    work: ownWork,
    dtcFee: ownDtc,
    cvnFee: ownCvn,
    total: round(ownWork + ownDtc + ownCvn),
  };

  let managed: JobPrice;
  if (job.dtcOnly) {
    // The DTC-only work fee itself is never lowered by a deal.
    const work = pricing.dtcFee || 0;
    const dtc = ownServices.get(DTC_KEY) ?? 0;
    const cvn = ownServices.get(CVN_KEY) ?? 0;
    managed = { workBase: work, work, dtcFee: dtc, cvnFee: cvn, total: round(work + dtc + cvn) };
  } else {
    const perCategory = new Map<string, number>();
    for (const category of new Set(job.categories.map((c) => c.toUpperCase()))) {
      const row = pricing.managedPrices.find(
        (p) => p.makeType === job.makeType && p.category.toUpperCase() === category,
      );
      perCategory.set(category, row ? row.credits : 0);
    }
    const workBase = [...perCategory.values()].reduce((sum, n) => sum + n, 0);
    const final = applyBundles(pricing, job.makeType, new Map([...perCategory, ...services]));
    let work = 0;
    for (const category of perCategory.keys()) work += final.get(category) ?? 0;
    const dtc = final.get(DTC_KEY) ?? 0;
    const cvn = final.get(CVN_KEY) ?? 0;
    managed = {
      workBase: round(workBase),
      work: round(work),
      dtcFee: dtc,
      cvnFee: cvn,
      total: round(work + dtc + cvn),
    };
  }
  return { managed, own };
}
