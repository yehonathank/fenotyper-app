library EVsacPrediabetesNotT2dm version '0.1.0'

/*
  Ladder F — VSAC include + exclude (raw Library path, Test 1).
  Inclusion: Prediabetes ValueSet 2.16.840.1.113762.1.4.1221.113
    (includes SNOMED 714628002 — Prediabetes).
  Exclusion: Type II Diabetes ValueSet 2.16.840.1.113883.3.464.1003.103.12.1021
    (includes SNOMED 44054006 — Diabetes mellitus type 2).
  Case = has prediabetes ValueSet member AND NOT type 2 diabetes ValueSet member.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

valueset "Prediabetes": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1221.113'
valueset "Type 2 Diabetes": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.103.12.1021'

context Patient

define "Prediabetes Conditions":
  [Condition: "Prediabetes"]

define "Type 2 Diabetes Conditions":
  [Condition: "Type 2 Diabetes"]

define "Case":
  exists "Prediabetes Conditions"
    and not exists "Type 2 Diabetes Conditions"
