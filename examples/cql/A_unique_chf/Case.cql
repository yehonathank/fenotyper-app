library AUniqueChf version '0.1.0'

/*
  Step 5 ladder A — unique CHF (SNOMED 88805009).
  Single Case library; inline code (no ValueSet, no Helpers).
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

codesystem "SNOMED": 'http://snomed.info/sct'

code "Chronic CHF": '88805009' from "SNOMED" display 'Chronic congestive heart failure (disorder)'

context Patient

define "CHF Conditions":
  [Condition: "Chronic CHF"]

define "Case":
  exists "CHF Conditions"
