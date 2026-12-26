# Showcase Reference Governance — Aggregate Status Summary

> **Confidentiality Policy:** This document contains **aggregate governance statistics only**. Independent customer names, domains, portal URLs, and contact details are strictly excluded from public or repository documentation.

## Current Store Summary (Post Privacy-First Migration)

| Governance Dimension | Aggregate Count |
| --- | ---: |
| Total Internal Governance Records | 34 |
| Records in `PRIVATE` Mode (Default) | 25 |
| Live `ANONYMOUS` Implementations Published | 7 (anonymized size brackets only, zero customer names/domains) |
| Live `PUBLIC_PARTNER` References Published | 0 (explicit written authorization required) |
| Live `OWN_PROJECT` Company Platforms Published | 2 (verified company-owned platforms with official active user counts) |
| Records Flagged as Test Environment | 1 (permanently excluded from public display & stats) |
| Minimum Aggregation Threshold (`settings.json`) | 5 independent businesses per segment |

## Migration & Data Preservation Verification

- **Reversible Backup:** `data/showcase/references.pre-privacy-migration.json` created automatically before migration.
- **Zero Data Loss:** All internal records, prior integration classifications, and domain verification timestamps were preserved server-side in `data/showcase/references.json`.
- **Zero Public Exposure of Independent Customers:** Named publication is disabled (`namedPublicationApproved = false`), logos and customer screenshots are disabled, and all independent customers default to `PRIVATE`.
