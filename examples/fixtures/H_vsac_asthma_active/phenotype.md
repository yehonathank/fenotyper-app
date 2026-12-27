# FenotyperQuery — Active problem-list asthma

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `H_vsac_asthma_active` |
| `name` | 1..1 | Active problem-list asthma |
| `narrative` | 1..1 | Patients with a VSAC Asthma Condition that is active and on the problem list. |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition in VSAC Asthma `2.16.840.1.113762.1.4.1200.49` (includes SNOMED `195967001` — Asthma (disorder)) | locked |
| I2 | That Condition is active (`clinicalStatus` active, recurrence, or relapse) | locked |
| I3 | That Condition is a problem-list item (`category` `problem-list-item`) | locked |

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
| FHIRCommon | `isActive()` and `isProblemListItem()` | locked |

## HumanReviewer

Criteria for this example are locked.
