# FenotyperQuery — VSAC Prediabetes without type 2 diabetes

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `F_vsac_prediabetes_not_t2dm` |
| `name` | 1..1 | VSAC Prediabetes without type 2 diabetes |
| `narrative` | 1..1 | Patients with a Prediabetes ValueSet Condition and no Type 2 Diabetes ValueSet Condition. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition in VSAC Prediabetes `2.16.840.1.113762.1.4.1221.113` (includes SNOMED `714628002` — Prediabetes) | locked |

### `Case.exclusion` (0..*)

| id | criterion | status |
|----|-----------|--------|
| E1 | Any US Core Condition in VSAC Type II Diabetes `2.16.840.1.113883.3.464.1003.103.12.1021` (includes SNOMED `44054006` — Diabetes mellitus type 2 (disorder)) | locked |

### Case sketch

```
Case := all(inclusion) AND NOT any(exclusion)
```

## HumanReviewer

Criteria for this example are locked.
