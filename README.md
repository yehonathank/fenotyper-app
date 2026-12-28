# Fenotyper

Fenotyper is a SMART on FHIR app for writing a phenotype definition and checking it against synthetic FHIR patient records.

**Starter credit:** [yehonathank/breakthecode_p1](https://github.com/yehonathank/breakthecode_p1) (instructor Will L). See [PROVENANCE.md](PROVENANCE.md).

## Launch instructions

1. Open https://yehonathank.github.io/fenotyper-app/launch.html
2. Use the **SMART Health IT R4 sandbox** in **provider standalone** launch. The public settings below are already in the app. Enter nothing extra.
3. Click **Sign in as clinician**.
4. On **Practitioner Login**, keep or choose a practitioner, then click **Login**.
5. If **Authorize App Launch** appears, click **Approve**.
6. After the sandbox returns to `index.html`, open **Authoring** and select **C — Prediabetes without type 2 diabetes**.
7. Click **Apply definition**.
8. Open **Patients**. Wait until the list finishes loading. The sandbox can take several seconds because it returns more than 150 Patient resources.
9. Confirm the list is split into **Match** and **Non-match**.
10. Expand Match **Candelaria Suzie Kerluke**. The chart should show Condition Prediabetes (finding).
11. Expand type 2 diabetes Non-match **Leonor Trujillo**. The Case line should mention SNOMED `44054006`, and the chart should show Condition Diabetes.

A successful launch shows the signed-in workspace on **About**, sandbox FHIR patients, example C, and after Apply the Match / Non-match split. If the named patients are missing after a sandbox reset, open another Match with Prediabetes and another Non-match with type 2 diabetes.

| Setting | Value |
| --- | --- |
| Launch mode | Provider standalone |
| Sandbox | SMART Health IT R4 (`https://launch.smarthealthit.org`) |
| `iss` | SMART Health IT R4 FHIR base under `/v/r4/sim/.../fhir` |
| Client ID | `my_web_app` |
| Redirect URI | `index.html` |
| Library | `fhirclient` 3.0.1 |
| Scopes | `openid fhirUser user/Patient.read user/Condition.read user/Observation.read user/Encounter.read user/MedicationRequest.read user/AllergyIntolerance.read` |

These scopes replace the starter patient-launch scopes (`launch/patient` and `patient/*.read`).

## Requirement 1: Working app and clear purpose

Intended user: a clinician or researcher who needs to write a phenotype definition and inspect the FHIR records that definition would use.

This `main` branch is the class submission and works only with the public sandbox. A separate `hapi-main` branch holds later work on a local FHIR server.

The starter showed one patient's observations after a patient launch. Fenotyper keeps the starter SMART files and `fhirclient`, and adds provider launch, phenotype authoring, live multi-resource charts, Match / Non-match after Apply, a FHIR connection check, and session logs. On GitHub Pages the demo reads the signed-in sandbox and checks example C with FHIR Condition searches.

## Requirement 2: FHIR data retrieval and use

After `FHIR.oauth2.ready()`, every FHIR read uses `client.state.serverUrl` on the SMART Health IT R4 sandbox.

| Request | Use |
| --- | --- |
| `GET metadata` | FHIR Server **Check FHIR Connection** |
| `GET Patient?_count=150` and later pages | Patients list |
| `GET Patient/{id}` | Chart identity |
| `GET Condition?patient={id}` | Problems on the chart |
| `GET Observation?patient={id}` | Labs and findings |
| `GET Encounter?patient={id}` | Visits |
| `GET MedicationRequest?patient={id}` | Medication orders |
| `GET AllergyIntolerance?patient={id}` | Allergies |
| `GET {fhirUser}` | Signed-in clinician label |
| `GET Condition?code=714628002` and `GET Condition?code=44054006` | Example C Apply, then Match / Non-match |

Patient is the hub. The other clinical resources are searched with `patient={id}`. Request code is in `js/app.js`: `proveFhirConnection()`, `loadPatients()`, `loadPatientChart()`, `evaluatePrediabetesOnSandbox()`, and `fhirClient.request(...)`.

## Requirement 3: SMART workflow and settings

Launch starts on `launch.html`. This is provider standalone: encounter is `NONE`, so there is no patient in context. The clinician picks a patient after sign-in.

`FHIR.oauth2.authorize({ clientId, scope, redirectUri, iss })` uses `iss` to discover the authorization endpoint, then sends the browser to the sandbox login. `index.html` calls `FHIR.oauth2.ready()`. The library exchanges the authorization code for an access token and later sends `Authorization: Bearer …` on FHIR reads. `my_web_app` is a public client ID.

## Requirement 4: Accurate and understandable information

The Patients page lists names from live Patient resources. An expanded chart shows identity fields, resource tables, the request path, and Patient JSON. After Apply, Match evidence is highlighted in light purple and exclusion evidence in light red.

A missing field prints `Not recorded`. An empty search says no resources were returned and that this does not establish that the patient has none. An empty allergy search is not treated as no known allergies. A failed evaluation is not treated as a match.

On GitHub Pages, Apply checks example C from FHIR Condition searches.

## Requirement 5: Responsible development

GitHub Pages uses SMART Health IT sandbox synthetic patients.

There is no client secret. Access tokens stay in the browser SMART session. UMLS keys and LLM keys are not in the Pages JavaScript.

The app reads FHIR and does not write to the EHR. Pages Apply is limited to example C.

## Requirement 6

Not applicable.
