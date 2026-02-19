
from fastapi import APIRouter
from datetime import datetime
from database import patients_collection

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)

@router.post("/")
def register_patient(data: dict):
    # UHID Generation: SWA-YYYY-XXX
    year = datetime.now().year
    count = patients_collection.count_documents({})
    uhid = f"SWA-{year}-{count+1:03d}"
    
    patient_data = {
        "uhid": uhid,
        "full_name": data.get("full_name"),
        "age": data.get("age"),
        "gender": data.get("gender"),
        "phone": data.get("phone"),
        "created_at": datetime.utcnow()
    }
    
    patients_collection.insert_one(patient_data)
    
    return {"uhid": uhid}
