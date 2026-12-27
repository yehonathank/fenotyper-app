# Expected outcome — Atopic dermatitis

Case is true when the patient has at least one Condition with SNOMED `24079001`.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (3)

| Synthea Patient id | Why |
|--------------------|-----|
| `3236b1f8-2bc1-3e38-c539-a29407c6a206` | Has SNOMED 24079001 (Atopic dermatitis (disorder) — eczema); one of three matching patients in the cohort |
| `b27ee48d-2590-6e78-ee68-28a31a2b37e1` | Has SNOMED 24079001 (Atopic dermatitis (disorder) — eczema); one of three matching patients in the cohort |
| `dd9da64b-7b38-4f91-e75d-b1268dde60d4` | Has SNOMED 24079001 (Atopic dermatitis (disorder) — eczema); one of three matching patients in the cohort |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `9255b577-57ec-5114-269d-ae0e5e12f290` | Has perennial allergic rhinitis (year-round hay fever / nasal allergy) and acute allergic reaction, but not SNOMED 24079001 (Atopic dermatitis (disorder) — eczema) — related allergy spectrum near-miss |
| `17cb5ccc-4c1f-9747-f535-e57cd464679d` | Has perennial allergic rhinitis with seasonal variation and acute allergic reaction, but not SNOMED 24079001 (Atopic dermatitis (disorder) — eczema) — related allergy spectrum near-miss |
| `5ba0a3f3-32f7-02b1-ec6a-8f568923954c` | Has seasonal allergic rhinitis (seasonal hay fever), but not SNOMED 24079001 (Atopic dermatitis (disorder) — eczema) — related allergy spectrum near-miss |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Child/teen with knee ligament injuries; no eczema or allergy-rhinitis coding used as the near-miss set — obvious out-of-cohort control |

## Notes

Synthea Patient.id UUIDs; re-resolve via identifier if HAPI rewrites ids on load.
