/* The SNOMED CT codes that example C uses. */
window.FENOTYPER_EXAMPLES = {
  codesystems: [
    {
      key: "snomed",
      label: "SNOMED CT",
      name: "SNOMED CT",
      title: "SNOMED Clinical Terms",
      fhir: "http://snomed.info/sct",
      canonical: "http://snomed.info/sct",
      codes: [
        {
          system: "http://snomed.info/sct",
          code: "714628002",
          display: "Prediabetes (finding)"
        },
        {
          system: "http://snomed.info/sct",
          code: "44054006",
          display: "Diabetes mellitus type 2 (disorder)"
        }
      ]
    }
  ]
};
