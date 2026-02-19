from fastapi import APIRouter
from datetime import datetime
from database import ipd_collection, patients_collection

router = APIRouter(prefix="/ipd", tags=["IPD"])


@router.post("/")
def admit_ipd(data: dict):
    uhid = data.get("uhid")
    doctor = data.get("doctor")
    ward = data.get("ward")
    bed = data.get("bed")

    # Check patient exists
    patient = patients_collection.find_one({"uhid": uhid})
    if not patient:
        return {"error": "Patient not found"}

    ipd_data = {
        "uhid": uhid,
        "doctor": doctor,
        "ward": ward,
        "bed": bed,
        "status": "Active",
        "created_at": datetime.utcnow()
    }

    ipd_collection.insert_one(ipd_data)

    return {"message": "IPD admitted successfully"}
