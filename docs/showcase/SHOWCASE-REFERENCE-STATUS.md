# SHOWCASE-REFERENCE-STATUS.md — Administrative Reference Overview

> Updated: 2026-12-26 · Strictly contains public customer-facing URLs only (zero admin domains, emails, phone numbers, or account credentials).

## Summary Counts
| Metric | Count |
| --- | ---: |
| Total records | 34 |
| Approved references | 10 |
| Live Published (HTTP 200 & Verified HTTPS) | 8 |
| Approved but Temporarily Unavailable (SSL/DNS check failed) | 2 |
| Featured on Homepage | 8 |
| Pending Review (`UNCLASSIFIED`) | 24 |
| Full White Label (`FULL_WHITE_LABEL`) | 10 (8 live + 2 pending SSL/DNS) |
| API Only (`API_ONLY`) | 0 |
| Hybrid (`HYBRID`) | 0 |
| Flagged Internal Projects (`isInternalProject`) | 1 (`Tuner Portal`) |
| Flagged Test Environments (`isTestEnvironment`) | 1 (`AK` — `test.aktuning.com`) |

## Live Published References (8)
| # | Company | Public Customer URL | Integration Type | Country | Domain Status | Featured |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | ECUFILE.EU | `https://portal.ecufile.eu` | FULL_WHITE_LABEL | LU | VERIFIED (HTTP 200) | Yes |
| 2 | VI TRONIC car-software | `https://portal.vitronic.software` | FULL_WHITE_LABEL | DE | VERIFIED (HTTP 200) | Yes |
| 3 | Deepflash | `https://fileservice.deepflash.de` | FULL_WHITE_LABEL | DE | VERIFIED (HTTP 200) | Yes |
| 4 | Chipfiles24.de | `https://portal.chipfiles24.de` | FULL_WHITE_LABEL | DE | VERIFIED (HTTP 200) | Yes |
| 5 | CHIPupdate Tuning GmbH | `https://portal.chiptuning24.at` | FULL_WHITE_LABEL | AT | VERIFIED (HTTP 200) | Yes |
| 6 | ASCONET | `https://portal.asconet.pl` | FULL_WHITE_LABEL | PL | VERIFIED (HTTP 200) | Yes |
| 7 | TuneX Automotive | `https://portal.tunex.uk` | FULL_WHITE_LABEL | GB | VERIFIED (HTTP 200) | Yes |
| 8 | ecubit | `https://portal.ecubit.net` | FULL_WHITE_LABEL | — | VERIFIED (HTTP 200) | Yes |

## Approved — Held Back Due to Domain Check (2)
| Company | Public Customer URL | Domain Status | Technical Finding |
| --- | --- | --- | --- |
| MDH Performance | `https://portal.mdhperformance.com` | TEMPORARILY_UNAVAILABLE | SSL certificate expired — re-verify in `/admin/showcase` once renewed |
| OBD Anywhere | `https://files.obdanywhere.com` | TEMPORARILY_UNAVAILABLE | DNS record does not resolve — re-verify in `/admin/showcase` once active |

## Remaining Pending Candidates (24)
All remaining 24 records from the initial 32-record import remain strictly `UNCLASSIFIED` and unpublished pending explicit approval, classification, and domain verification.
