# Expected outcome — Unique CHF

Case is true when the patient has at least one Condition with SNOMED `88805009`.

Gold ids are Synthea Patient UUIDs. The app resolves them to HAPI Patient ids through the Patient identifier.

Full gold file: [`expectedPatientIds.json`](expectedPatientIds.json)

## Match (1)

| Synthea Patient id | Why |
|--------------------|-----|
| `20526ee7-17ba-b863-b5f1-776defcde2e6` | Only development-cohort patient with Condition SNOMED 88805009 (Chronic congestive heart failure (disorder)) — unique positive for ladder A |

## Non-match gold subjects (4)

### Hard negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `4760e5e7-fa82-b084-95cb-bb4564d42496` | Has ischemic heart disease (narrowed heart arteries) and blood-pressure medicines, but not SNOMED 88805009 (Chronic congestive heart failure (disorder)) — near-miss who could falsely match a loose heart query |
| `35b353dd-402b-571a-d67a-af0a104d0854` | History of a heart attack without ST elevation on ECG (non–ST-elevation myocardial infarction), but not SNOMED 88805009 (Chronic congestive heart failure (disorder)) — near-miss cardiac false-positive risk |
| `0487650d-8583-bcc3-72d4-401c91ed69f0` | Has ischemic heart disease plus history of coronary artery bypass surgery, but not SNOMED 88805009 (Chronic congestive heart failure (disorder)) — near-miss cardiac false-positive risk |

### Easy negatives

| Synthea Patient id | Why |
|--------------------|-----|
| `06eb6dda-a918-928f-76cf-6bf370cf2014` | Child/teen with knee ligament injuries (anterior cruciate and medial collateral); no heart-failure coding — obvious out-of-cohort control |

## Notes

Synthea Patient.id UUIDs; re-resolve via identifier if HAPI rewrites ids on load.
