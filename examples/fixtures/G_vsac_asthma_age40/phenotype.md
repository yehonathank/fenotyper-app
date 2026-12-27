# FenotyperQuery — VSAC Asthma, age 40+

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `G_vsac_asthma_age40` |
| `name` | 1..1 | VSAC Asthma, age 40+ |
| `narrative` | 1..1 | Patients with a VSAC Asthma Condition and current age at least 40 years from Patient.birthDate. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition in VSAC Asthma `2.16.840.1.113762.1.4.1200.49` (includes SNOMED `195967001` — Asthma (disorder)) | locked |
| I2 | Current age ≥ 40 years from `Patient.birthDate` via AgeHelpers `IsAgeAtLeast(40)` | locked |

### `Case.exclusion` (0..*)

| id | criterion | status |
|----|-----------|--------|
| — | none | locked |

### Case sketch

```
Case := all(inclusion) AND NOT any(exclusion)
```

### Helper libraries

| Helper | Role | status |
|--------|------|--------|
| AgeHelpers | `IsAgeAtLeast(40)` from Patient.birthDate | locked |

## HumanReviewer

Criteria for this example are locked.
