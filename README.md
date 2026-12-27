# Fenotyper

A phenotype-authoring SMART on FHIR app for the Break the Code class. This repository is seeded from the class starter so the SMART launch history stays visible.

**Starter credit:** HL7 Break the Code starter from [yehonathank/breakthecode_p1](https://github.com/yehonathank/breakthecode_p1) (instructor Will L). See [PROVENANCE.md](PROVENANCE.md).

Fenotyper is for a clinician or researcher who needs to write a phenotype definition and inspect synthetic FHIR patient records. The main feature is opening the committed A–H phenotype examples, or writing a definition by hand, and reading live Patient, Condition, Observation, Encounter, MedicationRequest, and AllergyIntolerance resources from the signed-in FHIR R4 server.

Requirement 6: Not applicable. This app is provider-facing. It does not include an IPS, SMART Health Link, or QR sharing workflow.

## Launch instructions

Reviewers should use Path A. Path B is the local HAPI demo with the gold Synthea cohort and A–H CQL evaluation.

### Path A — GitHub Pages and the SMART Health IT sandbox (required)

1. Open `https://yehonathank.github.io/fenotyper-app/launch.html`.
2. Click **Sign in as clinician**. The app calls `FHIR.oauth2.authorize()` against the SMART Health IT R4 sandbox.
3. Complete the sandbox login and approve the SMART authorization screen if it appears. The sandbox uses synthetic patients.
4. The sandbox returns to `index.html`. The app calls `FHIR.oauth2.ready()`, then reads FHIR data with the access token.
5. Open **Authoring** and choose **C — Prediabetes without type 2 diabetes**.
6. Click **Apply definition**.
7. Open **Patients**. Confirm the list splits into Match and Non-match. A Pages run after this launch showed 2 Match patients and the remaining sandbox patients as Non-match. Patient loading can take several seconds because the sandbox returns more than 150 Patient resources. The sandbox counts can change if the public server is reset.
8. Expand one Match chart and one type 2 diabetes Non-match chart. A tested Match is **Candelaria Suzie Kerluke**, whose chart shows Condition Prediabetes (finding) for SNOMED `714628002`. A tested type 2 diabetes Non-match is **Leonor Trujillo**, whose Case line says the patient has SNOMED `44054006` (Diabetes mellitus type 2 (disorder)) and whose chart shows Condition Diabetes.

A successful Path A launch shows the signed-in workspace, sandbox FHIR patients, and the Prediabetes Match / Non-match split. About is the first page after sign-in. On **FHIR Server**, **Check FHIR Connection** reads the live CapabilityStatement. **Logs** shows a table of FHIR requests from this browser session.

On Path A, Apply evaluates example C from authorized FHIR Condition reads. Examples A, B, and D–H stay readable. Applying those examples needs Path B. Gold Synthea Patient ids in expected-outcome markdown open only on Path B, because the public sandbox is a different Synthea set. Live VSAC checks also need Path B.

| Page | URL |
| --- | --- |
| Sign in | https://yehonathank.github.io/fenotyper-app/launch.html |
| Workspace, after SMART sign-in | https://yehonathank.github.io/fenotyper-app/index.html |
| Health check | https://yehonathank.github.io/fenotyper-app/health.html |

To try Path A from this folder on your own machine, serve the files and open the same `launch.html` without `?fhir=local`:

```bash
python3 -m http.server 8765
```

Then open `http://localhost:8765/launch.html`.

### Path B — local HAPI demo (optional extra)

The gold cohort lives on local HAPI. GitHub Pages cannot open that localhost stack. HAPI is in-memory: after `docker compose down`, load Synthea and promote the problem list again. Serve this app on port **8765**, because the local proxies allow that origin.

Start the backend first:

```bash
cd ../fenotyper-backend/lab
docker compose up -d
python3 scripts/load_synthea.py
python3 scripts/promote_problem_list.py
```

Then serve this folder:

```bash
python3 -m http.server 8765
```

1. Open `http://localhost:8765/launch.html?fhir=local`.
2. Click **Sign in as clinician**. The app calls `FHIR.oauth2.authorize()` against `http://localhost:8090`.
3. On the SMART launcher Practitioner Login, pick a practitioner and click **Login**. Any password is accepted; that screen is the launcher demo login.
4. Approve the SMART authorization screen if it appears.
5. The launcher returns to `index.html`. The app calls `FHIR.oauth2.ready()`, then reads FHIR data with the access token.

A successful Path B launch shows the authoring workspace, the signed-in clinician, and six pages: Authoring, Patients, Code Systems, FHIR Server, Logs, and About. Authoring loads the existing A–H Case templates and expected-outcome markdown from the `examples/` files in this repository. Each Synthea Patient id in that expected-outcome markdown opens the matching HAPI Patient on the Patients page in a new browser tab. Open **Patients** to see the HAPI Patient resources. Expand a banner to read that patient's related resources. After a definition is applied, an expanded Match chart highlights the matching parts in light purple, and an expanded Non-match chart highlights the excluding parts in light red. After **Apply definition**, a purple dot appears next to **Patients** and **Logs** until those pages are opened.

| Page | URL |
| --- | --- |
| Sign in | http://localhost:8765/launch.html?fhir=local |
| Workspace, after SMART sign-in | http://localhost:8765/index.html |
| Health check | http://localhost:8765/health.html |

To prove a live VSAC connection from **Code Systems**, start the backend proxy first:

```bash
cd ../fenotyper-backend/lab
python3 scripts/vsac_proxy.py
```

That proxy listens on `http://127.0.0.1:8091`. Leave the UMLS key field blank to use the lab key stored on the backend, or enter your own UMLS API key. The browser never receives the lab key.

To evaluate a Case library on HAPI, start the phenotype proxy too:

```bash
cd ../fenotyper-backend/lab
python3 scripts/phenotype_proxy.py
```

That proxy listens on `http://127.0.0.1:8092`. Apply posts the definition's CQL libraries to `/evaluate`. The browser never writes to HAPI. The LogicAgent `/cql` step is deferred.

Public SMART settings:

| Setting | Path A (Pages / sandbox) | Path B (local HAPI) |
| --- | --- | --- |
| Launch type | Provider standalone | Provider standalone |
| `iss` | `https://launch.smarthealthit.org/v/r4/sim/.../fhir` | `http://localhost:8090/v/r4/sim/.../fhir` |
| Client ID | `my_web_app` | `my_web_app` |
| Redirect URI | `index.html` (resolved to the app origin) | `index.html` (resolved to the app origin) |
| Library | `fhirclient` 3.0.1 | `fhirclient` 3.0.1 |

Scopes:

```text
openid fhirUser user/Patient.read user/Condition.read user/Observation.read user/Encounter.read user/MedicationRequest.read user/AllergyIntolerance.read
```

These replace the starter patient scopes (`launch/patient` and `patient/*.read`). Sign out and sign in again after a scope change.

## Requirement 1: Working app and clear purpose

Intended user: a clinician or researcher authoring a phenotype.

Problem: phenotype logic is often buried in code or spreadsheets. Fenotyper shows existing A–H definitions and lets a human write a new markdown definition and CQL Case by hand, then inspect the patient records those criteria would use.

The user can sign in with SMART, open the committed A–H examples, read each definition as a human + AI Case template, read the example expected-outcome markdown under that template, edit markdown and CQL by hand, list patients from the signed-in FHIR server, apply example C on the public sandbox, apply A–H CQL on local HAPI, see those patients split into Match and Non-match, and watch the session Logs page as servers are pinged. After Apply, Patients and Logs show a purple unseen-data dot until each page is opened. Expanding a patient after Apply highlights matching evidence in light purple and exclusion evidence in light red.

Added beyond the starter: provider standalone launch, an About page with phenotype definitions and the usage diagram, committed A–H phenotype examples, markdown authoring with a readable rendered view, hand-written CQL, live multi-resource patient view, a FHIR server connection check that reads the CapabilityStatement, a VSAC connection check, Match / Non-match patient lists after a definition is applied, and a session Logs page of server requests. The starter only showed one patient's observations.

## Requirement 2: FHIR data retrieval and use

Path A FHIR server: SMART Health IT R4 sandbox (`https://launch.smarthealthit.org`). Path B FHIR server: local HAPI R4 through the SMART launcher (`http://localhost:8090`).

After `FHIR.oauth2.ready()`, the app requests:

| Request | Use |
| --- | --- |
| `GET metadata` | FHIR Server page: **Check FHIR Connection** reads the server CapabilityStatement |
| `GET Patient?_count=150` and `next` pages | Patients list |
| `GET Patient/{id}` | Selected chart identity and JSON |
| `GET Condition?patient={id}` | Problems shown on the expanded chart |
| `GET Observation?patient={id}` | Labs and findings on the chart |
| `GET Encounter?patient={id}` | Visit context |
| `GET MedicationRequest?patient={id}` | Medication orders |
| `GET AllergyIntolerance?patient={id}` | Allergy records |
| `GET {fhirUser}` | Signed-in clinician label |

Patient is the hub. Condition, Observation, Encounter, MedicationRequest, and AllergyIntolerance are searched with `patient={id}`. The Patients page shows those responses.

On Path A, Apply for example C also requests `GET Condition?code=714628002` and `GET Condition?code=44054006`, then splits Match and Non-match from those Condition subjects. On Path B, the local phenotype proxy evaluates `Library/$evaluate` on HAPI R4 and the Patients page splits Match and Non-match from those Case results.

The request code is in `js/app.js`: `proveFhirConnection()`, `loadPatients()`, `loadPatientChart()`, `evaluatePrediabetesOnSandbox()`, and `fhirClient.request(...)`.

## Requirement 3: SMART workflow and settings

Launch type: provider standalone. The app starts on `launch.html`. Path A uses the public SMART Health IT sandbox `iss`. Path B uses `launch.html?fhir=local` and the local launcher `iss`. This launch sets encounter `NONE`, so there is no patient in context. The clinician picks a patient after sign-in.

FHIR server base URL (`iss`): `fhirclient` reads `{iss}/.well-known/smart-configuration` or the CapabilityStatement OAuth URIs, then sends the browser to the authorization endpoint.

Client ID: `my_web_app` identifies this public app to the SMART server. It is not a client secret and not an access token.

Scopes: `openid` and `fhirUser` identify the user. Each `user/*.read` scope allows reading that resource type for patients the clinician can access. Granted scopes shown on the FHIR Server page may be narrower than the requested list.

Redirect URI: `index.html`. It must match the URI registered with the SMART launch so the authorization code returns to this app.

Starting authorization: `launch.html` calls `FHIR.oauth2.authorize({ clientId, scope, redirectUri, iss })`.

Completing authorization: `index.html` calls `FHIR.oauth2.ready()`. The library exchanges the returned code for an access token, stores the SMART session, and returns a client that sends `Authorization: Bearer …` on later FHIR reads.

## Requirement 4: Accurate and understandable information

The Patients page lists names from live Patient resources. An expanded chart shows identity fields, resource tables, the request path, and Patient JSON. After Apply, Match charts mark the rows that satisfied the Case in light purple. Non-match charts mark the rows that failed or excluded the Case in light red.

If a field is absent, the app prints `Not recorded`. If a search returns no resources, the app says none were returned and that this does not establish that the patient has none. If evaluation fails, that chart is not treated as a match. Allergy text never becomes “no known allergies” from an empty search.

Limitations: LogicAgent CQL writing is deferred. Existing examples ship with their lab CQL, and a human can write CQL by hand. Path A evaluates example C from FHIR Condition reads. Path B evaluates the FHIR R4 CQL Case on HAPI.

## Requirement 5: Responsible development

Synthetic data: Path A uses the SMART Health IT sandbox synthetic patients. Path B uses Synthea synthetic patients on local HAPI. No real patient records are used.

Secret protection: there is no client secret. The public client ID is meant to be public. Access tokens stay in the browser SMART session and are not written to the repository. Clinician sign-in uses the SMART login screens. The lab UMLS key stays in `fenotyper-backend/lab/secrets` or `UMLS_API_KEY`. The Code Systems **Check VSAC Connection** button talks to a localhost proxy; the proxy response does not include the key. A caller may supply their own UMLS key for that check. LLM keys are not in this app.

Limitations: GitHub Pages cannot read localhost HAPI, the VSAC proxy, or the phenotype proxy. The app does not write to the EHR. Live VSAC expand and A–H CQL evaluate are local backend steps. Path A Apply is limited to example C. The public sandbox patients are not the local gold cohort. PhEMA packing is not in this submission build.

## Requirement 6

Not applicable.

## Local files

| File | Purpose |
| --- | --- |
| `launch.html` | **Sign in as clinician**, then `FHIR.oauth2.authorize()` |
| `index.html` | `FHIR.oauth2.ready()` and the signed-in workspace |
| `health.html` | Static hosting smoke check |
| `js/app.js` | SMART session, FHIR reads, A–H example loading, markdown authoring, sandbox example C apply, local CQL apply, session logs |
| `js/markdown.js` | Renders definition markdown as headings, tables, links, and code |
| `examples/` | Committed A–H Case templates, expected-outcome markdown, Case CQL, helper libraries, and gold Patient ids |
| `img/logo.webp` | Temporary Fenotyper logo |
| `img/flame.webp` | Flame cropped from the logo, used as the AI mark on About |
| `.nojekyll` | GitHub Pages serves the files as-is |

This repository still keeps the starter files `launch.html`, `index.html`, `health.html`, and `.nojekyll`, and it still uses `fhirclient` 3.0.1 with `FHIR.oauth2.authorize()` and `FHIR.oauth2.ready()`. The starter launched a patient summary against the public SMART sandbox. Fenotyper launches a clinician against that same sandbox by default, and against local HAPI with `launch.html?fhir=local`.
