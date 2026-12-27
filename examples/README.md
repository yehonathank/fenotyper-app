# Existing phenotype examples

These files are the lab A–H phenotype definitions, copied as-is into this app so GitHub Pages and the frontend can show the same examples.

Each case has:

- `fixtures/<case>/phenotype.md` — the human + AI Case template
- `fixtures/<case>/expected.md` — the expected Match and Non-match outcome for that example; each Synthea Patient id in the frontend opens that patient on the Patients page in a new tab
- `cql/<case>/Case.cql` — the Case library that definition uses
- `fixtures/<case>/expectedPatientIds.json` — gold Patient ids from the lab

Shared helper libraries live in `cql/_shared/`. Case G also uses `cql/G_vsac_asthma_age40/AgeHelpers.cql`. ValueSet snapshots used by E–H stay in `terminology/vsac/` so the relative links in those markdown files still resolve.

`catalog.json` is the list the frontend loads.
