from fastapi import APIRouter
from datetime import datetime
from database import patients_collection

router = APIRouter(prefix="/patients", tags=["Patients"])


def generate_uhid():
    year = datetime.now().year
    count = patients_collection.count_documents({})
    return f"SWA-{year}-{count+1:03d}"


@router.post("/")
def register_patient(data: dict):
    uhid = generate_uhid()

    patient = {
        "uhid": uhid,
        "full_name": data.get("full_name"),
        "age": data.get("age"),
        "gender": data.get("gender"),
        "phone": data.get("phone"),
        "created_at": datetime.utcnow()
    }

    patients_collection.insert_one(patient)

    return {
        "message": "Patient registered successfully",
        "uhid": uhid
    }
