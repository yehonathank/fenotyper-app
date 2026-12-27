library HVsacAsthmaActive version '0.1.0'

/*
  Ladder H — VSAC Asthma + FHIRCommon fluents (optional shared Helpers).
  Inclusion: Condition in VSAC Asthma 2.16.840.1.113762.1.4.1200.49
    (includes SNOMED 195967001 — Asthma (disorder))
    AND clinicalStatus is active/recurrence/relapse (FHIRCommon.isActive)
    AND category problem-list-item (FHIRCommon.isProblemListItem).
  Fits lab data: Synthea asthma is clinicalStatus=active; promote_problem_list.py
  dual-emits US Core Problems (problem-list-item) alongside encounter-diagnosis.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers
include FHIRCommon version '2.0.0' called FHIRCommon

valueset "Asthma": 'http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1200.49'

context Patient

define "Active Problem List Asthma":
  [Condition: "Asthma"] C
    where C.isActive()
      and C.isProblemListItem()

define "Case":
  exists "Active Problem List Asthma"
