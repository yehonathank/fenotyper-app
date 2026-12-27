# Shared CQL Helpers (optional menu)

Industry Helper libraries Cases may `include`. **Nothing here is required** — upload only what a Case includes.

| File | Library | Version | Maturity | Canonical URL |
|------|---------|---------|----------|---------------|
| `FHIRHelpers-4.0.1.cql` | FHIRHelpers | 4.0.1 | baseline | `http://hl7.org/fhir/uv/cql/Library/FHIRHelpers` |
| `FHIRCommon-2.0.0.cql` | FHIRCommon | 2.0.0 | **4** | `http://hl7.org/fhir/uv/cql/Library/FHIRCommon` |

Vendored from `hl7.fhir.uv.cql@2.0.0` (npm / HL7 Using CQL with FHIR IG). Do not live-fetch at runtime.

**Dependency:** FHIRCommon requires FHIRHelpers — if you upload FHIRCommon, upload FHIRHelpers first.

**vs Fenotyper helpers:** e.g. `AgeHelpers` stay beside Cases under `lab/cql/<fixture>/`. Prefer FHIRCommon for status/intervals/categories instead of reinventing those fluents.

**Later:** USCoreCommon / USCoreElements — see [`docs/plans/shared-cql-helpers-uscore.md`](../../../docs/plans/shared-cql-helpers-uscore.md).

## Upload example (ladder H)

```bash
cd lab
python3 scripts/upload_case_library.py \
  --helper cql/_shared/FHIRHelpers-4.0.1.cql \
  --helper cql/_shared/FHIRCommon-2.0.0.cql \
  --cql cql/H_vsac_asthma_active/Case.cql \
  --library-id HVsacAsthmaActive \
  --valueset terminology/vsac/ValueSet-asthma.json
```
