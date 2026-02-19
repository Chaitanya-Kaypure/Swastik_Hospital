
from fastapi import APIRouter
from datetime import datetime, timedelta
from database import (
    patients_collection,
    opd_registrations_collection,
    ipd_admissions_collection,
    lab_orders_collection
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("/stats")
def get_dashboard_stats():
    # 1. Total Patients
    total_patients = patients_collection.count_documents({})
    
    # 2. Active OPD (Waiting or In Consultation)
    active_opd = opd_registrations_collection.count_documents({
        "status": {"$in": ["Waiting", "In Consultation"]}
    })
    
    # 3. Admitted IPD
    admitted_ipd = ipd_admissions_collection.count_documents({
        "status": "Admitted"
    })
    
    # 4. Today's Registrations (Patients created today)
    # Get start and end of today
    today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    
    today_registrations = patients_collection.count_documents({
        "created_at": {"$gte": today_start, "$lt": today_end}
    })
    
    # 5. Pending Lab Tests
    pending_lab_tests = lab_orders_collection.count_documents({
        "status": "Pending"
    })
    
    return {
        "total_patients": total_patients,
        "active_opd": active_opd,
        "admitted_ipd": admitted_ipd,
        "today_registrations": today_registrations,
        "pending_lab_tests": pending_lab_tests
    }
