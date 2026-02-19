from fastapi import APIRouter
from database import patients_collection, opd_collection, ipd_collection

router = APIRouter(prefix="/clinical", tags=["Clinical"])


# 🔹 Get Active OPD Patients
@router.get("/opd")
def get_clinical_opd():
    opd_records = opd_collection.find({"status": "Active"})
    result = []

    for record in opd_records:
        patient = patients_collection.find_one({"uhid": record["uhid"]})
        if patient:
            result.append({
                "uhid": patient["uhid"],
                "name": patient["full_name"],
                "age": patient["age"],
                "gender": patient["gender"],
                "doctor": record["doctor"]
            })

    return result


# 🔹 Get Active IPD Patients
@router.get("/ipd")
def get_clinical_ipd():
    ipd_records = ipd_collection.find({"status": "Active"})
    result = []

    for record in ipd_records:
        patient = patients_collection.find_one({"uhid": record["uhid"]})
        if patient:
            result.append({
                "uhid": patient["uhid"],
                "name": patient["full_name"],
                "age": patient["age"],
                "gender": patient["gender"],
                "doctor": record["doctor"],
                "ward": record["ward"],
                "bed": record["bed"]
            })

    return result
