# Expected outcome — VSAC Asthma, age 40+

Case is true when the patient has a VSAC Asthma Condition and current age is at least 40 years.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (3)

| Synthea Patient id | Why |
|--------------------|-----|
| `7811dc30-8c86-8164-6c33-6b6f464745ef` | Condition SNOMED 195967001 (Asthma (disorder)) in VSAC Asthma; birthDate 1970-05-28 → age ~56 (>= 40) |
| `9661a432-4630-2cd9-142c-386845fae837` | Condition SNOMED 195967001 (Asthma (disorder)) in VSAC Asthma; birthDate 1978-03-24 → age ~48 (>= 40) |
| `f95a6723-14a5-c4b6-78df-fa97f7ab361c` | Condition SNOMED 195967001 (Asthma (disorder)) in VSAC Asthma; birthDate 1986-09-29 → age ~40 (boundary inclusive) |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `46ee9d82-b52c-856d-069b-5064ff052225` | Has VSAC Asthma (SNOMED 195967001) but birthDate 1996-07-26 → age ~30 (< 40) — valueset match alone must not pass |
| `922fb35e-148d-9e82-7e65-bfa05e3b3515` | Has VSAC Asthma (SNOMED 195967001) but birthDate 1987-01-25 → age ~39 (< 40) — one year under threshold |
| `9255b577-57ec-5114-269d-ae0e5e12f290` | Has VSAC Asthma (SNOMED 195967001) but birthDate 2007-06-04 → age ~19 (< 40) — young adult with asthma |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Knee ligament injuries; no asthma ValueSet coding; age ~8 — obvious out-of-cohort control |

## ValueSet snapshot

[`ValueSet-asthma.json`](../../terminology/vsac/ValueSet-asthma.json)

## Notes

Synthea UUIDs; assert via --library-id GVsacAsthmaAge40 after uploading AgeHelpers + Case + Asthma ValueSet.
