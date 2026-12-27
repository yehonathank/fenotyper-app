library EVsacAsthma version '0.1.0'

/*
  Ladder E — VSAC Asthma ValueSet (raw Library path, Test 1).
  VSAC OID 2.16.840.1.113762.1.4.1200.49 includes SNOMED 195967001
  (Asthma (disorder)), which matches Synthea Conditions.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

valueset "Asthma": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1200.49'

context Patient

define "Asthma Conditions":
  [Condition: "Asthma"]

define "Case":
  exists "Asthma Conditions"
