/* Existing CQL helper files from the fenotyper-backend lab. */
window.FENOTYPER_HELPERS = [
  {
    key: "FHIRHelpers-4.0.1",
    label: "FHIRHelpers-4.0.1.cql",
    library: "FHIRHelpers",
    version: "4.0.1",
    inclusion: [],
    exclusion: []
  },
  {
    key: "FHIRCommon-2.0.0",
    label: "FHIRCommon-2.0.0.cql",
    library: "FHIRCommon",
    version: "2.0.0",
    inclusion: [
      { id: "I1", concept_id: "", name: "Clinically active Condition", status: "locked" },
      { id: "I2", concept_id: "", name: "Problem list Condition", status: "locked" }
    ],
    exclusion: []
  },
  {
    key: "AgeHelpers-0.1.0",
    label: "AgeHelpers.cql",
    library: "AgeHelpers",
    version: "0.1.0",
    inclusion: [
      { id: "I1", concept_id: "", name: "Current age is 40 years or older", status: "locked" }
    ],
    exclusion: []
  }
];
