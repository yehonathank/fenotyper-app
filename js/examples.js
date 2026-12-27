/* Code systems follow the signed-in FHIR server.
   Sandbox / Pages uses the SNOMED codes from example C.
   Local HAPI uses the VSAC FHIR API and committed ValueSet snapshots. */
window.FENOTYPER_EXAMPLES = {
  sandboxCodesystems: [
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
  ],
  localCodesystems: [
    {
      key: "vsac",
      label: "VSAC",
      name: "VSAC",
      title: "Value Set Authority Center",
      fhir: "https://cts.nlm.nih.gov/fhir",
      canonical: "http://cts.nlm.nih.gov/fhir/ValueSet/{OID}",
      valuesets: [
        {
          name: "Asthma",
          oid: "2.16.840.1.113762.1.4.1200.49",
          url: "http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1200.49",
          path: "terminology/vsac/ValueSet-asthma.json"
        },
        {
          name: "Prediabetes",
          oid: "2.16.840.1.113762.1.4.1221.113",
          url: "http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113762.1.4.1221.113",
          path: "terminology/vsac/ValueSet-prediabetes.json"
        },
        {
          name: "Type 2 diabetes",
          oid: "2.16.840.1.113883.3.464.1003.103.12.1021",
          url: "http://cts.nlm.nih.gov/fhir/ValueSet/2.16.840.1.113883.3.464.1003.103.12.1021",
          path: "terminology/vsac/ValueSet-t2dm.json"
        }
      ]
    }
  ]
};
