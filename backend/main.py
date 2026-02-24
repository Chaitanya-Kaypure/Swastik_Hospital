
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.doctor_routes import router as doctor_router
from routes.patient_routes import router as patient_router
from routes.opd_routes import router as opd_router
from routes.ipd_routes import router as ipd_router
from routes.clinical_routes import router as clinical_router
from routes.lab_routes import router as lab_router
from routes.appointment_routes import router as appointment_router
from routes.dashboard_routes import router as dashboard_router
from routes.reports_routes import router as reports_router
from routes.psychiatric_routes import router as psychiatric_router
from routes.document_routes import router as document_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(doctor_router)
app.include_router(patient_router)
app.include_router(opd_router)
app.include_router(ipd_router)
app.include_router(clinical_router)
app.include_router(lab_router)
app.include_router(appointment_router)
app.include_router(dashboard_router)
app.include_router(reports_router)
app.include_router(psychiatric_router)
app.include_router(document_router)
