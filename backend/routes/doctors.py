from fastapi import APIRouter
from database import doctors_collection

router = APIRouter(prefix="/doctors", tags=["Doctors"])


# Auto-seed doctors if not exists
def seed_doctors():
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {
                "name": "Dr. P. M. Chougule",
                "qualification": "M.D. Psychological Med., D.P.M. (Mumbai)"
            },
            {
                "name": "Dr. Nikhil Chougule",
                "qualification": "M.D. Psychiatry (Mumbai), M.D. Medicine (Russia)"
            }
        ])


@router.get("/")
def get_doctors():
    seed_doctors()
    doctors = list(doctors_collection.find({}, {"_id": 0}))
    return doctors
