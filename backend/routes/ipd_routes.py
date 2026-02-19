
from fastapi import APIRouter
from datetime import datetime
from database import ipd_collection

router = APIRouter(
    prefix="/ipd",
    tags=["IPD Management"]
)

@router.post("/")
def admit_patient(data: dict):
    ipd_record = {
        "uhid": data.get("uhid"),
        "doctor": data.get("doctor"),
        "ward": data.get("ward"),
        "bed": data.get("bed"),
        "status": "Active",
        "created_at": datetime.utcnow()
    }
    
    ipd_collection.insert_one(ipd_record)
    
    return {"message": "IPD Admitted"}
