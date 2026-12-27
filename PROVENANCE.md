# Provenance

Where each piece of this repo came from.

## Starter (HL7 Break the Code)

Seeded from [yehonathank/breakthecode_p1](https://github.com/yehonathank/breakthecode_p1) branch `Yona` (commit `3a22a21`). Git history is kept so instructor starter commits remain visible.

| Path | Origin |
|------|--------|
| `launch.html` | Starter (`main` / `Yona`). Patient standalone `FHIR.oauth2.authorize`. |
| `launch/launch.html` | Starter. Patient-browser picker. |
| `index.html` | Starter plus `Yona` commit that shows height, blood pressure, HDL, and LDL. |
| `health.html` | Starter hosting smoke check. |
| `.nojekyll` | Starter GitHub Pages marker. |
| `prompts/observations-and-ui.md` | Starter student prompt. |
| `README.md` | Starter README, with submission credit added. |

Instructor starter commits are by Will L (and related class commits). Do not rewrite that history.

## Fenotyper (exploratory workspace)

Copied or planned from the local `fenotyper_v3` workspace. Nothing from that lab is linked; pieces will be copied in as the app is built.

| Piece | Source in fenotyper_v3 | Status in this repo |
|-------|------------------------|---------------------|
| Starter-code rule | `.cursor/rules/btc-starter-code.mdc` | Copied |
| App architecture | `docs/plans/fenotyper-app-architecture.md` | Not copied yet (lives in the arena) |
| VSAC ValueSet snapshots | `lab/terminology/vsac/` | Not copied yet |
| Gold CQL E / G / H | `lab/cql/` | Not copied yet |
| Shared helpers | `lab/cql/_shared/` | Not copied yet |
| SyntaxGate setup | `demo/syntax_gate/run_syntax_gate.mjs` | Not copied yet |
| PhEMA contract | `lab/phema/` | Not copied yet |

Secrets (UMLS API key), Synthea output, and the HAPI Docker lab stay in `fenotyper_v3`. They do not ship here.

## Training repo

Class exercises stay on `breakthecode_p1`. This repo is the submission.
