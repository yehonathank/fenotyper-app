# Existing phenotype examples

These files are the lab phenotype definitions copied into this app.

GitHub Pages and the SMART sandbox load one FHIR-fit example:

- **C — Prediabetes without type 2 diabetes**
- Inclusion SNOMED `714628002`
- Exclusion SNOMED `44054006`

The local HAPI project on this computer loads the full A–H catalog, helper libraries, and the committed VSAC snapshots used by E–H.

Each case has:

- `fixtures/<case>/phenotype.md` — the human + AI Case template
- `cql/<case>/Case.cql` — the Case library that definition uses
- `fixtures/<case>/expected.md` and `fixtures/<case>/expectedPatientIds.json` — lab gold files kept on disk; the frontend does not load or show them

Shared helper libraries live in `cql/_shared/`. Case G also uses `cql/G_vsac_asthma_age40/AgeHelpers.cql`. ValueSet snapshots used by E–H stay in `terminology/vsac/` so the relative links in those markdown files still resolve.

`catalog.json` is the list the frontend can load. The signed-in FHIR server decides which entries appear.
