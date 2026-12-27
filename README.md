# Fenotyper

A phenotype-authoring SMART on FHIR app for the Break the Code class. This repository is seeded from the class starter so the SMART launch history stays visible.

**Starter credit:** HL7 Break the Code starter from [yehonathank/breakthecode_p1](https://github.com/yehonathank/breakthecode_p1) (instructor Will L). See [PROVENANCE.md](PROVENANCE.md).

Fenotyper is for a clinician or researcher who needs to write a phenotype definition and inspect synthetic FHIR patient records. The class demo on GitHub Pages signs in with SMART, reads FHIR R4 from the public sandbox, and checks one definition that can be evaluated with FHIR searches.

Requirement 6: Not applicable. This app is provider-facing. It does not include an IPS, SMART Health Link, or QR sharing workflow.

## Launch instructions

Reviewers should use the GitHub Pages demo and the SMART Health IT R4 sandbox. Pages is a FHIR-reads demo of Fenotyper.

### GitHub Pages and the SMART Health IT sandbox (required)

1. Open `https://yehonathank.github.io/fenotyper-app/launch.html`.
2. Click **Sign in as clinician**. The app calls `FHIR.oauth2.authorize()` against the SMART Health IT R4 sandbox.
3. Complete the sandbox login and approve the SMART authorization screen if it appears. The sandbox uses synthetic patients.
4. The sandbox returns to `index.html`. The app calls `FHIR.oauth2.ready()`, then reads FHIR data with the access token from `client.state.serverUrl`.
5. Open **Authoring** and choose **C — Prediabetes without type 2 diabetes**.
6. Click **Apply definition**.
7. Open **Patients**. Confirm the list splits into Match and Non-match from live Condition searches. Patient loading can take several seconds because the sandbox returns more than 150 Patient resources. The sandbox counts can change if the public server is reset.
8. Expand one Match chart and one type 2 diabetes Non-match chart. A tested Match is **Candelaria Suzie Kerluke**, whose chart shows Condition Prediabetes (finding) for SNOMED `714628002`. A tested type 2 diabetes Non-match is **Leonor Trujillo**, whose Case line says the patient has SNOMED `44054006` (Diabetes mellitus type 2 (disorder)) and whose chart shows Condition Diabetes.

A successful Pages launch shows the signed-in workspace, sandbox FHIR patients, example C, SNOMED code systems for that example, and the Prediabetes Match / Non-match split. About is the first page after sign-in. On **FHIR Server**, **Check FHIR Connection** reads the live CapabilityStatement from the signed-in sandbox URL. **Logs** shows a table of FHIR requests from this browser session, labeled with that sandbox FHIR base URL.

On Pages, Apply evaluates example C from authorized FHIR Condition reads. The sandbox path loads only that definition.

| Page | URL |
| --- | --- |
| Sign in | https://yehonathank.github.io/fenotyper-app/launch.html |
| Workspace, after SMART sign-in | https://yehonathank.github.io/fenotyper-app/index.html |
| Health check | https://yehonathank.github.io/fenotyper-app/health.html |

To try the same Pages/sandbox path from this folder on your own machine, serve the files and open `launch.html` on `localhost`:

```bash
python3 -m http.server 8765
```

Then open `http://localhost:8765/launch.html`.

### Local HAPI project on this computer (optional)

CQL evaluation stays on local HAPI on this project machine. GitHub Pages cannot open that localhost stack. This local path is separate from the class Pages demo and can run at the same time.

SMART sessions are stored per browser origin. Keep the two local demos on different hosts:

- Pages/sandbox path: `http://localhost:8765/launch.html`
- Local HAPI path: `http://127.0.0.1:8765/launch.html?fhir=local`

The local HAPI stack needs the lab backend in `fenotyper-backend`. HAPI is in-memory: after `docker compose down`, load Synthea and promote the problem list again. Serve this app on port **8765**, because the local proxies allow that origin.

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

1. Open `http://127.0.0.1:8765/launch.html?fhir=local`.
2. Click **Sign in as clinician**. The app calls `FHIR.oauth2.authorize()` against `http://localhost:8090`.
3. On the SMART launcher Practitioner Login, pick a practitioner and click **Login**. Any password is accepted; that screen is the launcher demo login.
4. Approve the SMART authorization screen if it appears.
5. The launcher returns to `index.html`. The app calls `FHIR.oauth2.ready()`, then reads FHIR data with the access token from the signed-in launcher URL.

A successful local HAPI launch loads the A–H definitions, VSAC code systems, and HAPI Patient resources from the launcher session. Apply evaluates the selected Case with CQL through the local phenotype proxy.

To prove a live VSAC connection from **Code Systems** on this local path, start the backend proxy first:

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

| Setting | Pages / sandbox | Local HAPI |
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

Problem: phenotype logic is often buried in code or spreadsheets. Fenotyper shows the example definition for the signed-in FHIR server, lets a human inspect or edit the markdown and CQL by hand, then inspect the patient records those criteria would use.

On Pages, the user can sign in with SMART, open example C, edit markdown and CQL by hand, list patients from the signed-in sandbox, apply example C from FHIR Condition searches, see those patients split into Match and Non-match, and watch the session Logs page as the sandbox is read. After Apply, Patients and Logs show a purple unseen-data dot until each page is opened. Expanding a patient after Apply highlights matching evidence in light purple and exclusion evidence in light red.

Added beyond the starter: provider standalone launch, an About page with phenotype definitions and the usage diagram, the committed example C Case template, markdown authoring with a readable rendered view, hand-written CQL, live multi-resource patient view, a FHIR server connection check that reads the CapabilityStatement, Match / Non-match patient lists after a definition is applied, and a session Logs page of server requests. The starter only showed one patient's observations.

## Requirement 2: FHIR data retrieval and use

Pages FHIR server: SMART Health IT R4 sandbox (`https://launch.smarthealthit.org`). After `FHIR.oauth2.ready()`, every later FHIR read uses `client.state.serverUrl`.

After sign-in, the app requests:

| Request | Use |
| --- | --- |
| `GET metadata` | FHIR Server page: **Check FHIR Connection** reads the server CapabilityStatement |
| `GET Patient?_count=150` and `next` pages | Patients list, followed only when the next URL belongs to the session FHIR server |
| `GET Patient/{id}` | Selected chart identity and JSON |
| `GET Condition?patient={id}` | Problems shown on the expanded chart |
| `GET Observation?patient={id}` | Labs and findings on the chart |
| `GET Encounter?patient={id}` | Visit context |
| `GET MedicationRequest?patient={id}` | Medication orders |
| `GET AllergyIntolerance?patient={id}` | Allergy records |
| `GET {fhirUser}` | Signed-in clinician label |

Patient is the hub. Condition, Observation, Encounter, MedicationRequest, and AllergyIntolerance are searched with `patient={id}`. The Patients page shows those responses.

On Pages, Apply for example C also requests `GET Condition?code=714628002` and `GET Condition?code=44054006`, then splits Match and Non-match from those Condition subjects.

The request code is in `js/app.js`: `proveFhirConnection()`, `loadPatients()`, `loadPatientChart()`, `evaluatePrediabetesOnSandbox()`, and `fhirClient.request(...)`.

## Requirement 3: SMART workflow and settings

Launch type: provider standalone. The app starts on `launch.html`. Pages uses the public SMART Health IT sandbox `iss`. This launch sets encounter `NONE`, so there is no patient in context. The clinician picks a patient after sign-in.

FHIR server base URL (`iss`): `fhirclient` reads `{iss}/.well-known/smart-configuration` or the CapabilityStatement OAuth URIs, then sends the browser to the authorization endpoint.

Client ID: `my_web_app` identifies this public app to the SMART server. It is not a client secret and not an access token.

Scopes: `openid` and `fhirUser` identify the user. Each `user/*.read` scope allows reading that resource type for patients the clinician can access. Granted scopes shown on the FHIR Server page may be narrower than the requested list.

Redirect URI: `index.html`. It must match the URI registered with the SMART launch so the authorization code returns to this app.

Starting authorization: `launch.html` calls `FHIR.oauth2.authorize({ clientId, scope, redirectUri, iss })`.

Completing authorization: `index.html` calls `FHIR.oauth2.ready()`. The library exchanges the returned code for an access token, stores the SMART session, and returns a client that sends `Authorization: Bearer …` on later FHIR reads.

## Requirement 4: Accurate and understandable information

The Patients page lists names from live Patient resources. An expanded chart shows identity fields, resource tables, the request path, and Patient JSON. After Apply, Match charts mark the rows that satisfied the Case in light purple. Non-match charts mark the rows that failed or excluded the Case in light red.

If a field is absent, the app prints `Not recorded`. If a search returns no resources, the app says none were returned and that this does not establish that the patient has none. If evaluation fails, that chart is not treated as a match. Allergy text never becomes “no known allergies” from an empty search.

Limitations: LogicAgent CQL writing is deferred. Example C ships with its lab CQL, and a human can write CQL by hand. Pages evaluates example C from FHIR Condition reads.

## Requirement 5: Responsible development

Synthetic data: Pages uses the SMART Health IT sandbox synthetic patients. No real patient records are used.

Secret protection: there is no client secret. The public client ID is meant to be public. Access tokens stay in the browser SMART session and are not written to the repository. Clinician sign-in uses the SMART login screens. Pages and the sandbox path carry only that public `clientId`. UMLS keys and LLM keys are not in the Pages JavaScript.

Limitations: GitHub Pages cannot read localhost HAPI, the VSAC proxy, or the phenotype proxy. The app does not write to the EHR. Pages Apply is limited to example C. PhEMA packing is not in this submission build.

## Requirement 6

Not applicable.

## Local files

| File | Purpose |
| --- | --- |
| `launch.html` | **Sign in as clinician**, then `FHIR.oauth2.authorize()` |
| `index.html` | `FHIR.oauth2.ready()` and the signed-in workspace |
| `health.html` | Static hosting smoke check |
| `js/app.js` | SMART session, FHIR reads, mode-specific example loading, markdown authoring, sandbox example C apply, local CQL apply, session logs |
| `js/markdown.js` | Renders definition markdown as headings, tables, links, and code |
| `examples/` | Committed Case templates, Case CQL, helper libraries, and VSAC snapshots for the local HAPI path |
| `img/logo.webp` | Temporary Fenotyper logo |
| `img/flame.webp` | Flame cropped from the logo, used as the AI mark on About |
| `.nojekyll` | GitHub Pages serves the files as-is |

This repository still keeps the starter files `launch.html`, `index.html`, `health.html`, and `.nojekyll`, and it still uses `fhirclient` 3.0.1 with `FHIR.oauth2.authorize()` and `FHIR.oauth2.ready()`. The starter launched a patient summary against the public SMART sandbox. Fenotyper launches a clinician against that same sandbox by default on GitHub Pages and `localhost`. The local HAPI project on this computer uses `127.0.0.1` and `launch.html?fhir=local`.
