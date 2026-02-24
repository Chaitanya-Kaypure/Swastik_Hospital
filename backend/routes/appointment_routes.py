from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from database import appointments_collection

router = APIRouter()

from bson import ObjectId

class Appointment(BaseModel):
    id: Optional[str] = None
    patientId: Optional[str] = None
    uhid: Optional[str] = None
    patientName: str
    phone: str
    date: str
    timeSlot: str
    doctorId: int
    departmentId: int
    status: str = "Scheduled"
    consultationId: Optional[str] = None
    appointmentType: Optional[str] = "Psychiatric Consultation"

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
    # Remove id if it's None to let MongoDB generate it
    if "id" in appointment_dict:
        del appointment_dict["id"]
        
    result = appointments_collection.insert_one(appointment_dict)
    appointment.id = str(result.inserted_id)
    return appointment

@router.get("/appointments", response_model=List[Appointment])
def get_appointments():
    appointments = []
    cursor = appointments_collection.find({})
    for document in cursor:
        document["id"] = str(document["_id"])
        del document["_id"]
        appointments.append(Appointment(**document))
    return appointments

@router.get("/appointments/doctor/{doctor_id}", response_model=List[Appointment])
def get_doctor_appointments(doctor_id: int):
    appointments = []
    cursor = appointments_collection.find({"doctorId": doctor_id})
    for document in cursor:
        document["id"] = str(document["_id"])
        del document["_id"]
        appointments.append(Appointment(**document))
    return appointments

@router.patch("/appointments/{appointment_id}/status")
def update_appointment_status(appointment_id: str, status: str):
    result = appointments_collection.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Status updated successfully"}

@router.patch("/appointments/{appointment_id}/consultation")
def link_consultation(appointment_id: str, consultation_id: str):
    result = appointments_collection.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": {"consultationId": consultation_id, "status": "Completed"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Consultation linked successfully"}
