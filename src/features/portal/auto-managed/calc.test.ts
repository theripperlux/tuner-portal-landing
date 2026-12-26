import { describe, expect, it } from "vitest";

import { compareJob } from "./calc";
import type { AccountPricing } from "./types";

const pricing: AccountPricing = {
  autoManagedEnabled: true,
  currency: "EUR",
  baseFileCredits: 1,
  creditPrice: 5,
  dtcFee: 2,
  cvnFee: 3,
  managedPrices: [
    { makeType: "CAR", category: "TUNING", credits: 10 },
    { makeType: "CAR", category: "DEACTIVATION", credits: 6 },
    { makeType: "TRUCK-BUS", category: "TUNING", credits: 20 },
  ],
  bundles: [
    {
      id: "b1",
      makeType: "CAR",
      note: "Stage + off",
      items: [
        { category: "TUNING", solutionName: null, platformService: null, credits: 8 },
        { category: "DEACTIVATION", solutionName: null, platformService: null, credits: 4 },
      ],
    },
  ],
};

const job = { makeType: "CAR", dtcOnly: false, categories: [] as string[], dtc: false, cvn: false };

describe("compareJob", () => {
  it("prices each category once at its vehicle-type rate", () => {
    const r = compareJob(pricing, { ...job, categories: ["TUNING", "TUNING"] });
    expect(r.managed.total).toBe(10);
    expect(r.own.total).toBe(1);
  });

  it("applies a bundle deal only when the job covers every item", () => {
    const both = compareJob(pricing, { ...job, categories: ["TUNING", "DEACTIVATION"] });
    expect(both.managed.workBase).toBe(16);
    expect(both.managed.work).toBe(12);
    const truck = compareJob(pricing, { ...job, makeType: "TRUCK-BUS", categories: ["TUNING"] });
    expect(truck.managed.total).toBe(20);
  });

  it("adds the DTC / CVN service fees with and without Auto-Managed", () => {
    const r = compareJob(pricing, { ...job, categories: ["TUNING"], dtc: true, cvn: true });
    expect(r.managed.total).toBe(15);
    expect(r.own.total).toBe(6);
  });

  it("charges a DTC-only Auto-Managed job the DTC fee plus the DTC service", () => {
    const r = compareJob(pricing, { ...job, dtcOnly: true });
    expect(r.managed.work).toBe(2);
    expect(r.managed.total).toBe(4);
    expect(r.own.total).toBe(3);
  });
});
