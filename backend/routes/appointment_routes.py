from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from database import appointments_collection

router = APIRouter()

class Appointment(BaseModel):
    id: Optional[str] = None
    patientName: str
    phone: str
    date: str
    timeSlot: str
    doctorId: int
    departmentId: int
    status: str = "Scheduled"

@router.post("/appointments", response_model=Appointment)
def create_appointment(appointment: Appointment):
    # Check for double booking
    existing = appointments_collection.find_one({
        "date": appointment.date,
        "doctorId": appointment.doctorId,
        "timeSlot": appointment.timeSlot,
        "status": {"$ne": "Cancelled"}
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Time slot already booked")

    appointment_dict = appointment.dict()
    result = appointments_collection.insert_one(appointment_dict)
    # _id is added to appointment_dict by insert_one, but we don't need to return it
    if "_id" in appointment_dict:
        del appointment_dict["_id"]
    return appointment

@router.get("/appointments", response_model=List[Appointment])
def get_appointments():
    appointments = []
    cursor = appointments_collection.find({})
    for document in cursor:
        if "_id" in document:
            del document["_id"]
        appointments.append(Appointment(**document))
    return appointments
