# Expected outcome — VSAC Asthma

Case is true when the patient has at least one Condition in VSAC Asthma `2.16.840.1.113762.1.4.1200.49`.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (3)

| Synthea Patient id | Why |
|--------------------|-----|
| `46ee9d82-b52c-856d-069b-5064ff052225` | Condition SNOMED 195967001 (Asthma (disorder)) — member of VSAC Asthma ValueSet |
| `7811dc30-8c86-8164-6c33-6b6f464745ef` | Condition SNOMED 195967001 (Asthma (disorder)) — member of VSAC Asthma ValueSet |
| `922fb35e-148d-9e82-7e65-bfa05e3b3515` | Condition SNOMED 195967001 (Asthma (disorder)) — member of VSAC Asthma ValueSet |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `17cb5ccc-4c1f-9747-f535-e57cd464679d` | Has SNOMED 233678006 (Childhood asthma (disorder)) and sinus/bronchitis codes, but not SNOMED 195967001 — Childhood asthma is outside this VSAC expansion (near-miss respiratory) |
| `79021b82-f370-50bb-c5a1-7333816d683f` | Has SNOMED 233678006 (Childhood asthma (disorder)) without SNOMED 195967001 — near-miss who would match a loose 'asthma' word search but not this ValueSet |
| `080b069b-5108-46b6-ecef-6aacd3b9ef3f` | Acute bronchitis and viral sinusitis without asthma ValueSet membership — respiratory near-miss |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Knee ligament injuries; no asthma / respiratory ValueSet coding — obvious out-of-cohort control |

## ValueSet snapshot

[`ValueSet-asthma.json`](../../terminology/vsac/ValueSet-asthma.json)

## Notes

Synthea Patient.id UUIDs; assert via --library-id EVsacAsthma (valueset requires Library/$evaluate, not system $cql expression).
