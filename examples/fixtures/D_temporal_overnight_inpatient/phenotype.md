# FenotyperQuery — Overnight inpatient stay

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `D_temporal_overnight_inpatient` |
| `name` | 1..1 | Overnight inpatient stay |
| `narrative` | 1..1 | Patients with at least one inpatient hospital Encounter whose start and end fall on different calendar days. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Encounter with class `IMP` | locked |
| I2 | That Encounter has `period.start` and `period.end` | locked |
| I3 | Start and end fall on different calendar days (overnight) | locked |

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
