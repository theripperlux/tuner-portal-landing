/** One Auto-Managed price: credits per (vehicle type, solution category). */
export interface ManagedPrice {
  makeType: string;
  category: string;
  credits: number;
}

export interface BundleItem {
  /** A solution category (e.g. TUNING), or null for a platform service. */
  category: string | null;
  solutionName: string | null;
  /** Set when the item lowers the DTC / CVN service fee instead. */
  platformService: "DTC" | "CVN" | null;
  credits: number;
}

/** A super-admin bundle deal: when a job covers every item, each is charged at the bundle price. */
export interface BundleDeal {
  id: string;
  makeType: string;
  note: string;
  items: BundleItem[];
}

/** What the account pays per finished job (`GET /admin/tenant/my-pricing`). */
export interface AccountPricing {
  autoManagedEnabled: boolean;
  currency: string;
  /** Flat fee per job your own team completes. */
  baseFileCredits: number;
  /** Price of one credit in `currency` (0 = not set). */
  creditPrice: number;
  /** DTC service fee; also the Auto-Managed fee of a DTC-only job. */
  dtcFee: number;
  /** CVN service fee. */
  cvnFee: number;
  managedPrices: ManagedPrice[];
  bundles: BundleDeal[];
}
