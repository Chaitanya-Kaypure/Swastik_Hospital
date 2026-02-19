from fastapi import APIRouter
from database import doctors_collection

router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)

@router.get("/")
def get_doctors():
    doctors = []
    for doc in doctors_collection.find():
        doctors.append({
            "name": doc["name"],
            "qualification": doc["qualification"]
        })
    return doctors
