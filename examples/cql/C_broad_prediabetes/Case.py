"""Example C Case decision for the Pages FHIR demo.

Apply searches the signed-in FHIR server:
  GET Condition?code=714628002
  GET Condition?code=44054006

Include when the patient has Prediabetes and no type 2 diabetes.
Exclude otherwise.
"""

PREDIABETES = "714628002"
TYPE_2_DIABETES = "44054006"


def coding_codes(condition):
    codes = []
    concept = (condition or {}).get("code") or {}
    for coding in concept.get("coding") or []:
        if coding and coding.get("code"):
            codes.append(coding["code"])
    return codes


def condition_has_code(condition, code):
    return code in coding_codes(condition)


def condition_patient_id(condition):
    reference = ((condition or {}).get("subject") or {}).get("reference") or ""
    return reference.split("/")[-1] if reference else ""


def patient_ids_from_conditions(conditions, code):
    ids = set()
    for condition in conditions or []:
        if not condition_has_code(condition, code):
            continue
        patient_id = condition_patient_id(condition)
        if patient_id:
            ids.add(patient_id)
    return ids


def decide_case(patient_id, prediabetes_ids, type2_ids):
    included = patient_id in prediabetes_ids
    excluded = patient_id in type2_ids
    return included and not excluded
