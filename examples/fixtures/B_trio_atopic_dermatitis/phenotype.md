# FenotyperQuery — Atopic dermatitis

**Status:** example — locked

> Human and AI edit this Case template. Inclusion, exclusion, and the Case sketch stay here.

---

## Case (required)

| Field | Cardinality | Value |
|-------|-------------|--------|
| `id` | 1..1 | `B_trio_atopic_dermatitis` |
| `name` | 1..1 | Atopic dermatitis |
| `narrative` | 1..1 | Patients with at least one Condition coded as atopic dermatitis (eczema). |
| `population_context` | 1..1 | Patient |
| `entry_definition` | 1..1 | `Case` |
| `boolean_meaning` | 1..1 | All `inclusion` and none of `exclusion` |

### `Case.inclusion` (1..*)

| id | criterion | status |
|----|-----------|--------|
| I1 | ≥1 US Core Condition with SNOMED `24079001` (Atopic dermatitis (disorder) — eczema) | locked |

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
