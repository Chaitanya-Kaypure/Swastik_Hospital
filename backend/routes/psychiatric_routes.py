from fastapi import APIRouter, HTTPException
from datetime import datetime
from database import psychiatric_consultations_collection, rehab_collection
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/psychiatric", tags=["Psychiatric"])

class ConsultationRecord(BaseModel):
    uhid: str
    patient_name: str
    doctor_name: str
    
    # OPD Fields
    chief_complaint: Optional[str] = ""
    duration_of_symptoms: Optional[str] = ""
    sleep_pattern: Optional[str] = "Normal"
    appetite_changes: Optional[str] = "Normal"
    substance_use_history: Optional[str] = ""
    past_psychiatric_history: Optional[str] = ""
    family_psychiatric_history: Optional[str] = ""
    social_occupational_background: Optional[str] = ""

    # MSE Fields
    appearance: Optional[str] = ""
    behavior: Optional[str] = ""
    speech: Optional[str] = ""
    mood: Optional[str] = ""
    affect: Optional[str] = ""
    thought_process: Optional[str] = ""
    thought_content: Optional[str] = ""
    perception: Optional[str] = ""
    insight: Optional[str] = "Good"
    judgment: Optional[str] = "Intact"

    # Scoring
    phq9_scores: Optional[List[int]] = []
    gad7_scores: Optional[List[int]] = []
    suicide_risk: Optional[str] = "Low"

    # Diagnosis & Plan
    dsm5_diagnosis: Optional[str] = ""
    icd10_code: Optional[str] = ""
    medication_plan: Optional[str] = ""
    therapy_plan: Optional[str] = ""
    follow_up_date: Optional[str] = ""
    admission_required: Optional[bool] = False
    
    # Old fields for compatibility
    score: Optional[int] = 0
    therapy_duration: Optional[str] = ""
    treatment_duration: Optional[str] = ""
    medicines: Optional[str] = ""
    next_appointment: Optional[str] = ""
    notes: Optional[str] = ""

@router.post("/consultation")
async def save_consultation(record: ConsultationRecord):
    try:
        data = record.dict()
        data["created_at"] = datetime.utcnow()
        result = psychiatric_consultations_collection.insert_one(data)
        return {"message": "Consultation saved successfully", "id": str(result.inserted_id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/consultation/{uhid}")
async def get_consultations(uhid: str):
    cursor = psychiatric_consultations_collection.find({"uhid": uhid}).sort("created_at", -1)
    results = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)
    return results

# REHAB ROUTES
class RehabSession(BaseModel):
    uhid: str
    type: str
    date: str
    outcome: int
    notes: str

class RehabRecovery(BaseModel):
    uhid: str
    sobriety_days: int
    warning_signs: str
    addiction_type: str
    detox_status: str

@router.post("/rehab/session")
async def save_rehab_session(session: RehabSession):
    try:
        data = session.dict()
        data["created_at"] = datetime.utcnow()
        result = rehab_collection.insert_one({"type": "session", **data})
        return {"message": "Rehab session saved", "id": str(result.inserted_id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/rehab/recovery")
async def update_recovery(recovery: RehabRecovery):
    try:
        data = recovery.dict()
        rehab_collection.update_one(
            {"uhid": data["uhid"], "type": "recovery"},
            {"$set": {**data, "updated_at": datetime.utcnow()}},
            upsert=True
        )
        return {"message": "Recovery status updated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/rehab/{uhid}")
async def get_rehab_status(uhid: str):
    sessions = list(rehab_collection.find({"uhid": uhid, "type": "session"}).sort("created_at", -1))
    recovery = rehab_collection.find_one({"uhid": uhid, "type": "recovery"})
    
    for s in sessions: s["_id"] = str(s["_id"])
    if recovery: recovery["_id"] = str(recovery["_id"])
    
    return {
        "sessions": sessions,
        "recovery": recovery
    }
