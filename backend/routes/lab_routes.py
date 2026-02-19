from fastapi import APIRouter
from datetime import datetime
from database import db

lab_collection = db["lab_requests"]
patients_collection = db["patients"]

router = APIRouter(prefix="/lab", tags=["Lab"])

@router.post("/request")
def create_lab_request(data: dict):
    # data: { uhid, doctor, tests, opd_id (optional), ... }
    uhid = data.get("uhid")
    
    # Get patient details for convenience (or join later)
    patient = patients_collection.find_one({"uhid": uhid})
    patient_name = patient.get("full_name") if patient else "Unknown"

    lab_request = {
        "uhid": uhid,
        "patient_name": patient_name,
        "doctor": data.get("doctor"),
        "tests": data.get("tests"),
        "status": "ORDERED",
        "priority": data.get("priority", "Normal"),
        "order_date": datetime.utcnow(),
        "created_at": datetime.utcnow()
    }
    
    result = lab_collection.insert_one(lab_request)
    
    return {
        "message": "Lab request sent successfully",
        "order_id": str(result.inserted_id)
    }

@router.get("/requests")
def get_lab_requests():
    requests = list(lab_collection.find({}, {"_id": 0, "order_id": {"$toString": "$_id"}}))
    # Transform _id to orderId for frontend compatibility if needed
    for req in requests:
        if "order_id" not in req: # fallback if somehow missing
             pass
        req["orderId"] = str(req.get("_id", "")) # MongoDB returns _id normally, but we formatted it? 
        # Actually list(find({}, {"_id":0 ...})) excludes _id. 
        # Let's simple fetch all and convert _id.
    
    # Simpler approach:
    results = []
    for doc in lab_collection.find():
        doc["orderId"] = str(doc["_id"])
        del doc["_id"]
        # Ensure status matches frontend constants if possible, or frontend adapts.
        # Frontend uses: ORDERED, SAMPLE_COLLECTED, IN_TEST, VERIFIED, REPORTED, CRITICAL
        results.append(doc)
        
    return results
