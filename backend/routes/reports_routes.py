from fastapi import APIRouter
from datetime import datetime, timedelta
from database import (
    patients_collection,
    opd_collection,
    ipd_collection,
    db,
    appointments_collection,
    doctors_collection
)
from bson import ObjectId

lab_requests_collection = db["lab_requests"]

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/daily")
def get_daily_summary():
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # OPD Counts
    opd_visits = list(opd_collection.find({"created_at": {"$gte": today}}, {"_id": 0}))
    
    # IPD Admissions
    ipd_admissions = list(ipd_collection.find({"created_at": {"$gte": today}}, {"_id": 0}))
    
    # Lab Requests
    lab_requests = list(lab_requests_collection.find({"created_at": {"$gte": today}}, {"_id": 0}))
    
    # Revenue (Mock calculation based on visits and admissions)
    # Generic billing: OPD = 500, IPD = 5000
    revenue = (len(opd_visits) * 500) + (len(ipd_admissions) * 5000)
    
    return {
        "summary": {
            "opdVisits": len(opd_visits),
            "ipdAdmissions": len(ipd_admissions),
            "discharges": 0,  # Status change not yet tracked fully
            "bedOccupancyPercent": 65, # Mock
            "dailyRevenue": f"₹{revenue:,}"
        },
        "details": {
            "opd": opd_visits,
            "ipd": ipd_admissions
        }
    }

@router.get("/patient-stats")
def get_patient_stats():
    total_patients = patients_collection.count_documents({})
    
    # Gender distribution
    pipeline = [{"$group": {"_id": "$gender", "count": {"$sum": 1}}}]
    gender_counts = list(patients_collection.aggregate(pipeline))
    
    # Age distribution
    # Rough age groups
    age_groups = {
        "0-18": patients_collection.count_documents({"age": {"$lt": 18}}),
        "19-45": patients_collection.count_documents({"age": {"$gte": 18, "$lte": 45}}),
        "46-60": patients_collection.count_documents({"age": {"$gt": 45, "$lte": 60}}),
        "60+": patients_collection.count_documents({"age": {"$gt": 60}})
    }
    
    return {
        "total": total_patients,
        "gender": {item["_id"]: item["count"] for item in gender_counts if item["_id"]},
        "age": age_groups
    }

@router.get("/financial")
def get_financial_summary():
    # Placeholder for actual billing integration
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    opd_revenue = opd_collection.count_documents({"created_at": {"$gte": today}}) * 500
    ipd_revenue = ipd_collection.count_documents({"created_at": {"$gte": today}}) * 5000
    
    return {
        "today_revenue": opd_revenue + ipd_revenue,
        "opd_contribution": opd_revenue,
        "ipd_contribution": ipd_revenue
    }

@router.get("/monthly")
def get_monthly_analytics():
    last_30_days = datetime.utcnow() - timedelta(days=30)
    
    # OPD by department
    opd_pipeline = [
        {"$match": {"created_at": {"$gte": last_30_days}}},
        {"$group": {"_id": "$department", "count": {"$sum": 1}}}
    ]
    opd_by_dept = list(opd_collection.aggregate(opd_pipeline))
    
    # IPD Occupancy by ward
    ipd_pipeline = [
        {"$match": {"status": "Active"}},
        {"$group": {"_id": "$ward", "occupied": {"$sum": 1}}}
    ]
    occupancy_by_ward = list(ipd_collection.aggregate(ipd_pipeline))
    
    # Doctor-wise consults
    doc_pipeline = [
        {"$match": {"created_at": {"$gte": last_30_days}}},
        {"$group": {"_id": "$doctor", "consultations": {"$sum": 1}}}
    ]
    doctor_consults = list(opd_collection.aggregate(doc_pipeline))
    
    return {
        "opdByDept": [{"department": item["_id"] or "General", "count": item["count"]} for item in opd_by_dept],
        "ipdOccupancy": [{"ward": item["_id"] or "General Ward", "occupied": item["occupied"], "total": 20, "percent": f"{(item['occupied']/20)*100:.1f}%"} for item in occupancy_by_ward],
        "doctorConsults": [{"doctor": item["_id"] or "Unknown", "consultations": item["consultations"]} for item in doctor_consults]
    }

@router.get("/operational")
def get_opd_operational():
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Visits by department
    pipeline = [
        {"$match": {"created_at": {"$gte": today}}},
        {"$group": {"_id": "$department", "visits": {"$sum": 1}}}
    ]
    dept_visits = list(opd_collection.aggregate(pipeline))
    
    # Simple peak hour slotting (mocked based on actual hours)
    slots = {f"{h:02d}:00-{(h+1):02d}:00": 0 for h in range(8, 20)}
    for visit in opd_collection.find({"created_at": {"$gte": today}}):
        hour = visit["created_at"].hour
        slot_key = f"{hour:02d}:00-{(hour+1):02d}:00"
        if slot_key in slots:
            slots[slot_key] += 1
            
    return {
        "stats": {
            "totalVisits": len(list(opd_collection.find({"created_at": {"$gte": today}}))),
            "avgWaitMins": 15, # Mock for now
            "peakHour": max(slots, key=slots.get) if any(slots.values()) else "N/A",
            "consultationsCompleted": opd_collection.count_documents({"created_at": {"$gte": today}, "status": "Completed"})
        },
        "byDept": [{"department": item["_id"] or "General", "visits": item["visits"], "avgWait": "15 min"} for item in dept_visits],
        "byHour": [{"slot": k, "visits": v} for k, v in slots.items()]
    }

@router.get("/occupancy")
def get_ipd_occupancy():
    # Current status
    wards = ["General Ward", "ICU", "Private"]
    stats = {}
    details = []
    
    overall_total = 0
    overall_occupied = 0
    
    for ward in wards:
        total = 25 if ward == "General Ward" else 10
        occupied = ipd_collection.count_documents({"ward": ward, "status": "Active"})
        details.append({
            "ward": ward,
            "total": total,
            "occupied": occupied,
            "vacant": total - occupied,
            "percent": f"{(occupied/total)*100 if total > 0 else 0:.1f}%"
        })
        overall_total += total
        overall_occupied += occupied
        
    return {
        "stats": {
            "overallPercent": round((overall_occupied/overall_total)*100) if overall_total > 0 else 0,
            "totalBeds": overall_total,
            "occupiedBeds": overall_occupied,
            "vacantBeds": overall_total - overall_occupied
        },
        "byWard": details
    }

@router.get("/performance")
def get_staff_performance():
    # Individual stats
    docs = list(doctors_collection.find({}, {"_id": 0, "name": 1, "department": 1, "role": 1}))
    perf = []
    
    for doc in docs:
        consults = opd_collection.count_documents({"doctor": doc["name"]})
        # procedures = db["procedures"].count_documents({"doctor": doc["name"]}) # Placeholder
        perf.append({
            "staff": doc["name"],
            "role": doc.get("role", "Consultant"),
            "department": doc.get("department", "General"),
            "consultations": consults,
            "procedures": 0
        })
        
    return {
        "stats": {
            "totalConsultations": opd_collection.count_documents({}),
            "totalProcedures": 0,
            "avgPerDoctor": round(opd_collection.count_documents({}) / len(docs)) if docs else 0,
            "topPerformer": max(perf, key=lambda x: x["consultations"])["staff"] if perf else "N/A"
        },
        "doctors": perf
    }
