library CBroadPrediabetes version '0.2.0'

/*
  Step 5 ladder C — prediabetes without type 2 diabetes.
  Inclusion: SNOMED 714628002 Prediabetes (finding)
  Exclusion: SNOMED 44054006 Diabetes mellitus type 2 (disorder)
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

codesystem "SNOMED": 'http://snomed.info/sct'

code "Prediabetes": '714628002' from "SNOMED" display 'Prediabetes (finding)'
code "Type 2 Diabetes": '44054006' from "SNOMED" display 'Diabetes mellitus type 2 (disorder)'

context Patient

define "Prediabetes Conditions":
  [Condition: "Prediabetes"]

define "Type 2 Diabetes Conditions":
  [Condition: "Type 2 Diabetes"]

define "Case":
  exists "Prediabetes Conditions"
    and not exists "Type 2 Diabetes Conditions"
