library DTemporalOvernightInpatient version '0.1.0'

/*
  Step 5 ladder D — overnight inpatient hospital stay.
  Encounter.class = IMP (inpatient) and period spans two calendar days.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

context Patient

define "Overnight Inpatient Encounters":
  [Encounter] E
    where E.class.code = 'IMP'
      and E.period.start is not null
      and E.period.end is not null
      and date from E.period.start != date from E.period.end

define "Case":
  exists "Overnight Inpatient Encounters"
