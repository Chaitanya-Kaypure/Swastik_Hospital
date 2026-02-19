from fastapi import APIRouter
from datetime import datetime
from database import opd_collection, patients_collection

router = APIRouter(prefix="/opd", tags=["OPD"])


@router.post("/")
def register_opd(data: dict):
    uhid = data.get("uhid")
    doctor = data.get("doctor")

    # Check patient exists
    patient = patients_collection.find_one({"uhid": uhid})
    if not patient:
        return {"error": "Patient not found"}

    opd_data = {
        "uhid": uhid,
        "doctor": doctor,
        "status": "Active",
        "created_at": datetime.utcnow()
    }

    opd_collection.insert_one(opd_data)

    return {"message": "OPD registered successfully"}
