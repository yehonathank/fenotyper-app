/* Code Systems currently lists the VSAC FHIR API.
   Patient records are retrieved live from the signed-in FHIR server. */
window.FENOTYPER_EXAMPLES = {
  patients: [],
  codesystems: [
    {
      key: "vsac",
      label: "VSAC",
      name: "VSAC",
      title: "Value Set Authority Center",
      fhir: "https://cts.nlm.nih.gov/fhir",
      canonical: "http://cts.nlm.nih.gov/fhir/ValueSet/{OID}",
      valuesets: []
    }
  ]
};
