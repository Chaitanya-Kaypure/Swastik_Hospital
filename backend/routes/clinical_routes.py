from fastapi import APIRouter
from database import patients_collection, opd_collection, ipd_collection

router = APIRouter(
    prefix="/clinical",
    tags=["Clinical"]
)

@router.get("/opd")
def get_clinical_opd():
    results = []
    # Find all opd records where status="Active"
    for opd in opd_collection.find({"status": "Active"}):
        patient = patients_collection.find_one({"uhid": opd["uhid"]})
        if patient:
            results.append({
                "uhid": opd["uhid"],
                "name": patient.get("full_name"),
                "age": patient.get("age"),
                "gender": patient.get("gender"),
                "doctor": opd.get("doctor"),
                "chief_complaint": patient.get("chief_complaint", ""),
                "past_history": patient.get("past_history", "")
            })
    return results

@router.get("/ipd")
def get_clinical_ipd():
    results = []
    # Find all ipd records where status="Active"
    for ipd in ipd_collection.find({"status": "Active"}):
        patient = patients_collection.find_one({"uhid": ipd["uhid"]})
        if patient:
            results.append({
                "uhid": ipd["uhid"],
                "name": patient.get("full_name"),
                "age": patient.get("age"),
                "gender": patient.get("gender"),
                "doctor": ipd.get("doctor"),
                "ward": ipd.get("ward"),
                "bed": ipd.get("bed"),
                "chief_complaint": patient.get("chief_complaint", ""),
                "past_history": patient.get("past_history", "")
            })
    return results
