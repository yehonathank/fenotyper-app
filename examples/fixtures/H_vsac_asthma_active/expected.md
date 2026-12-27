# Expected outcome — Active problem-list asthma

Case is true when the patient has a VSAC Asthma Condition that is active and on the problem list.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (3)

| Synthea Patient id | Why |
|--------------------|-----|
| `46ee9d82-b52c-856d-069b-5064ff052225` | VSAC Asthma (SNOMED 195967001); clinicalStatus active; dual-emitted problem-list-item Condition after promote |
| `7811dc30-8c86-8164-6c33-6b6f464745ef` | VSAC Asthma (SNOMED 195967001); clinicalStatus active; dual-emitted problem-list-item Condition after promote |
| `922fb35e-148d-9e82-7e65-bfa05e3b3515` | VSAC Asthma (SNOMED 195967001); clinicalStatus active; dual-emitted problem-list-item Condition after promote |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `17cb5ccc-4c1f-9747-f535-e57cd464679d` | Childhood asthma SNOMED 233678006 (not in this VSAC expansion) — near-miss; FHIRCommon fluents must not widen membership |
| `79021b82-f370-50bb-c5a1-7333816d683f` | Childhood asthma SNOMED 233678006 without 195967001 — outside Asthma ValueSet |
| `080b069b-5108-46b6-ecef-6aacd3b9ef3f` | Acute bronchitis / viral sinusitis without asthma ValueSet membership — respiratory near-miss |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Knee ligament injuries; no asthma ValueSet coding |

## ValueSet snapshot

[`ValueSet-asthma.json`](../../terminology/vsac/ValueSet-asthma.json)

## Notes

Requires promote_problem_list.py on the SYSDEV cohort. Assert via --library-id HVsacAsthmaActive after uploading FHIRHelpers + FHIRCommon + Case + Asthma ValueSet.
