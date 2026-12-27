# Expected outcome — VSAC Prediabetes without type 2 diabetes

Case is true when the patient has a Prediabetes ValueSet Condition and no Type 2 Diabetes ValueSet Condition.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (3)

| Synthea Patient id | Why |
|--------------------|-----|
| `080b069b-5108-46b6-ecef-6aacd3b9ef3f` | Has SNOMED 714628002 (Prediabetes) in inclusion ValueSet; no Type 2 Diabetes ValueSet coding |
| `20526ee7-17ba-b863-b5f1-776defcde2e6` | Has SNOMED 714628002 (Prediabetes) in inclusion ValueSet; no Type 2 Diabetes ValueSet coding |
| `2bbd76b7-e9a4-0597-7752-c228b9ffe6c1` | Has SNOMED 714628002 (Prediabetes) in inclusion ValueSet; no Type 2 Diabetes ValueSet coding |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `55133401-cd51-32bc-3046-82cb0a11d3da` | Has both Prediabetes and Type 2 Diabetes ValueSet members — inclusion alone would match; exclusion must make Case false |
| `7af5c7dd-377b-fca9-cd14-1bb0ed77c06e` | Has both Prediabetes and Type 2 Diabetes ValueSet members — exclusion must fire |
| `13bbd9ac-5c42-f173-5411-4e30e7da9e8d` | Has Type 2 Diabetes ValueSet coding (SNOMED 44054006) without Prediabetes — does not meet inclusion |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Knee ligament injuries; no diabetes/prediabetes coding — obvious out-of-cohort control |

## ValueSet snapshots

- [`ValueSet-prediabetes.json`](../../terminology/vsac/ValueSet-prediabetes.json)
- [`ValueSet-t2dm.json`](../../terminology/vsac/ValueSet-t2dm.json)

## Notes

VSAC version of ladder-C clinical story; assert via --library-id EVsacPrediabetesNotT2dm.
