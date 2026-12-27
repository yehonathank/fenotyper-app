library GVsacAsthmaAge40 version '0.1.0'

/*
  Ladder G — VSAC Asthma + age helper (Case + Helper libraries).
  Inclusion: Condition in VSAC Asthma 2.16.840.1.113762.1.4.1200.49
    (includes SNOMED 195967001 — Asthma (disorder))
    AND current age >= 40 years via AgeHelpers.IsAgeAtLeast(40).
  Age uses Patient.birthDate — no age CodeSystem/ValueSet.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers
include AgeHelpers version '0.1.0' called Age

valueset "Asthma": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1200.49'

context Patient

define "Asthma Conditions":
  [Condition: "Asthma"]

define "Case":
  exists "Asthma Conditions"
    and Age."IsAgeAtLeast"(40)
