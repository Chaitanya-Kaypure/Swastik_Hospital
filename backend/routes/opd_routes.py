
from fastapi import APIRouter
from datetime import datetime
from database import opd_collection

router = APIRouter(
    prefix="/opd",
    tags=["OPD Registration"]
)

@router.post("/")
def register_opd(data: dict):
    opd_record = {
        "uhid": data.get("uhid"),
        "doctor": data.get("doctor"),
        "status": "Active",
        "created_at": datetime.utcnow()
    }
    
    opd_collection.insert_one(opd_record)
    
    return {"message": "OPD Registered"}
