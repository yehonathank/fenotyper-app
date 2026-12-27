# FenotyperQuery — VSAC Asthma

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `E_vsac_asthma` |
| `name` | 1..1 | VSAC Asthma |
| `narrative` | 1..1 | Patients with at least one Condition in the VSAC Asthma ValueSet. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition in VSAC Asthma `2.16.840.1.113762.1.4.1200.49` (includes SNOMED `195967001` — Asthma (disorder)) | locked |

### `Case.exclusion` (0..*)

| id | criterion | status |
|----|-----------|--------|
| — | none | locked |

### Case sketch

```
Case := all(inclusion) AND NOT any(exclusion)
```

## HumanReviewer

Criteria for this example are locked.
