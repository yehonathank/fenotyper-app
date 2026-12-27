library BTrioAtopicDermatitis version '0.1.0'

/*
  Step 5 ladder B — atopic dermatitis / eczema (SNOMED 24079001).
  Single Case library; inline code (no value set, no helpers).
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

codesystem "SNOMED": 'http://snomed.info/sct'

code "Atopic dermatitis": '24079001' from "SNOMED" display 'Atopic dermatitis (disorder)'

context Patient

define "Atopic Dermatitis Conditions":
  [Condition: "Atopic dermatitis"]

define "Case":
  exists "Atopic Dermatitis Conditions"
