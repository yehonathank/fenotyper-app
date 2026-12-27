library AgeHelpers version '0.1.0'

/*
  Reusable age predicates for phenotype authorship.
  Age is derived from Patient.birthDate (FHIR demography) — not a CodeSystem
  or ValueSet. Engines evaluate AgeInYears() at Now() / $evaluate time.
*/

using FHIR version '4.0.1'

include FHIRHelpers version '4.0.1' called FHIRHelpers

context Patient

define function "CurrentAgeInYears"():
  AgeInYears()

/* True when current age is at least minAge years (inclusive). */
define function "IsAgeAtLeast"(minAge Integer):
  AgeInYears() >= minAge

/* True when current age is in [minAge, maxAge] inclusive. */
define function "IsInAgeRange"(minAge Integer, maxAge Integer):
  AgeInYears() >= minAge and AgeInYears() <= maxAge
