# Example definition

The app loads one definition, **C — Prediabetes without type 2 diabetes**, because the SMART sandbox has patients who fit it.

- Inclusion: SNOMED `714628002`
- Exclusion: SNOMED `44054006`

| File | Use |
| --- | --- |
| `catalog.json` | The list the app loads |
| `fixtures/C_broad_prediabetes/phenotype.md` | The definition shown in Authoring |
| `cql/C_broad_prediabetes/Case.py` | The decision, shown as Python. The app applies the same rule in `js/app.js`. |
