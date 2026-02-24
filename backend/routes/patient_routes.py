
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
        "chief_complaint": data.get("chief_complaint"),
        "past_history": data.get("past_history"),
        "created_at": datetime.utcnow()
    }
    
    patients_collection.insert_one(patient_data)
    
    return {"uhid": uhid}
@router.get("/")
def get_patients():
    patients = []
    for p in patients_collection.find({}):
        p["_id"] = str(p["_id"])
        patients.append(p)
    return patients

@router.get("/search")
def search_patients(query: str):
    # Search by UHID or Name (case-insensitive regex)
    results = []
    cursor = patients_collection.find({
        "$or": [
            {"uhid": {"$regex": query, "$options": "i"}},
            {"full_name": {"$regex": query, "$options": "i"}}
        ]
    }).limit(10)
    
    for p in cursor:
        p["_id"] = str(p["_id"])
        results.append(p)
    return results

@router.get("/{uhid}")
def get_patient_by_uhid(uhid: str):
    patient = patients_collection.find_one({"uhid": uhid})
    if patient:
        patient["_id"] = str(patient["_id"])
        return patient
    return {"error": "Patient not found"}
