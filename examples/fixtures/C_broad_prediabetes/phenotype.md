# FenotyperQuery — Prediabetes without type 2 diabetes

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `C_broad_prediabetes` |
| `name` | 1..1 | Prediabetes without type 2 diabetes |
| `narrative` | 1..1 | Patients with prediabetes and no type 2 diabetes Condition. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition with SNOMED `714628002` (Prediabetes (finding)) | locked |

### `Case.exclusion` (0..*)

| id | criterion | status |
|----|-----------|--------|
| E1 | Any US Core Condition with SNOMED `44054006` (Diabetes mellitus type 2 (disorder)) | locked |

### Case sketch

```
Case := all(inclusion) AND NOT any(exclusion)
```

## HumanReviewer

Criteria for this example are locked.
