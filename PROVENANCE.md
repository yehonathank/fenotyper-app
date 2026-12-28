# Provenance

Where each piece of this repo came from.

## Starter (HL7 Break the Code)

Seeded from [yehonathank/breakthecode_p1](https://github.com/yehonathank/breakthecode_p1) branch `Yona` (commit `3a22a21`). Git history is kept so instructor starter commits remain visible.

| Path | Origin |
|------|--------|
| `launch.html` | Starter (`main` / `Yona`) `FHIR.oauth2.authorize`. Fenotyper keeps that SMART launch and starts it from **Sign in as clinician**. |
| `launch/launch.html` | Starter. Patient-browser picker. |
| `index.html` | Starter plus `Yona` observations page; now the Fenotyper authoring frontend. `FHIR.oauth2.ready` stays. |
| `health.html` | Starter hosting smoke check. |
| `.nojekyll` | Starter GitHub Pages marker. |
| `README.md` | Starter README, with submission credit added. |
| `css/app.css`, `js/app.js`, `js/templates.js` | New Fenotyper frontend. Blank authoring starts from a hand-written template. |
| `examples/` | Example C, copied from the `fenotyper-backend` lab fixtures. `Case.py` was written for this app to show the decision. |

Instructor starter commits are by Will L (and related class commits). Do not rewrite that history.

## Fenotyper backend

Copied or planned from the local `fenotyper-backend` workspace. Nothing from that backend is linked; pieces will be copied in as the app is built.

| Piece | Source in fenotyper-backend | Status in this repo |
|-------|------------------------|---------------------|
| Starter-code rule | `.cursor/rules/btc-starter-code.mdc` | Copied |
| App architecture | `docs/plans/fenotyper-app-architecture.md` | Not copied yet (lives in the backend) |
| Example C definition | `lab/fixtures/C_broad_prediabetes/phenotype.md` | Copied into `examples/fixtures/` |
| CQL, value sets and examples A–H | `lab/` | On the `hapi-main` branch only |
| SyntaxGate setup | `demo/syntax_gate/run_syntax_gate.mjs` | Not copied yet |
| PhEMA contract | `lab/phema/` | Not copied yet |

Secrets (UMLS API key), Synthea output, and the local Docker lab stay in `fenotyper-backend`. They do not ship here.

## Training repo

Class exercises stay on `breakthecode_p1`. The `main` branch of this repo is the submission, and `hapi-main` is the product version.
