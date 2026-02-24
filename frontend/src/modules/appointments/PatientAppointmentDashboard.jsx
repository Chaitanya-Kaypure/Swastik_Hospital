import React, { useState, useEffect } from "react";
import { FaCalendarAlt, FaCheckCircle, FaClock, FaTimesCircle } from "react-icons/fa";
import { API_BASE_URL } from "../../apiConfig";

const PatientAppointmentDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [consultations, setConsultations] = useState([]);

    // Mock patient UHID
    const patientUhid = "P123";

    const fetchData = async () => {
        try {
            // In a real app, we'd filter appointments by patientUhid
            const apptRes = await fetch(`${API_BASE_URL}/appointments`);
            const allAppts = await apptRes.json();
            setAppointments(allAppts.filter(a => a.patientId === patientUhid || a.uhid === patientUhid));

            const consultRes = await fetch(`${API_BASE_URL}/psychiatric/consultation/${patientUhid}`);
            const consultData = await consultRes.json();
            setConsultations(consultData);
        } catch (err) {
            console.error("Error fetching patient data:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCancel = async (id) => {
        if (window.confirm("Are you sure you want to cancel this appointment?")) {
            await fetch(`${API_BASE_URL}/appointments/${id}/status?status=Cancelled`, { method: "PATCH" });
            fetchData();
        }
    };

    return (
        <div className="patient-appt-dashboard">
            <div className="header">
                <h2><FaCalendarAlt /> My Psychiatric Care Dashboard</h2>
                <p>Patient ID: {patientUhid}</p>
            </div>

            <div className="dashboard-grid">
                <div className="section upcoming">
                    <h3>Upcoming Appointments</h3>
                    <div className="appt-list">
                        {appointments.filter(a => a.status === "Scheduled").length > 0 ?
                            appointments.filter(a => a.status === "Scheduled").map(appt => (
                                <div key={appt.id} className="appt-item">
                                    <div className="item-main">
                                        <span className="date-time"><FaClock /> {appt.date} at {appt.timeSlot}</span>
                                        <span className="type">{appt.appointmentType}</span>
                                    </div>
                                    <div className="item-actions">
                                        <button className="cancel-btn" onClick={() => handleCancel(appt.id)} title="Cancel">
                                            <FaTimesCircle />
                                        </button>
                                    </div>
                                </div>
                            )) : <p className="empty">No upcoming appointments.</p>
                        }
                    </div>
                </div>

                <div className="section history">
                    <h3>Consultation History</h3>
                    <div className="history-list">
                        {consultations.length > 0 ? consultations.map(consult => (
                            <div key={consult._id} className="history-item">
                                <div className="history-header">
                                    <span className="date">{new Date(consult.created_at).toLocaleDateString()}</span>
                                    <span className="doctor">Dr. {consult.doctor_name}</span>
                                </div>
                                <div className="history-details">
                                    <p><strong>Score:</strong> {consult.score}/10</p>
                                    <p><strong>Meds:</strong> {consult.medicines}</p>
                                </div>
                            </div>
                        )) : <p className="empty">No past consultations found.</p>}
                    </div>
                </div>
            </div>

            <style jsx>{`
        .patient-appt-dashboard { padding: 30px; background: #f9fbfc; min-height: 100vh; }
        .header { margin-bottom: 30px; }
        .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
        .section { background: white; padding: 20px; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
        .section h3 { border-bottom: 2px solid #3498db; padding-bottom: 10px; margin-bottom: 20px; }
        .appt-item, .history-item { padding: 15px; border-bottom: 1px solid #eee; }
        .appt-item:last-child, .history-item:last-child { border-bottom: none; }
        .date-time { font-weight: bold; color: #2c3e50; display: flex; align-items: center; gap: 8px; }
        .type { display: block; font-size: 0.85rem; color: #3498db; margin-top: 5px; }
        .history-header { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 10px; }
        .history-details p { margin: 5px 0; font-size: 0.9rem; }
        .cancel-btn { background: none; border: none; color: #e74c3c; cursor: pointer; font-size: 1.2rem; }
        .empty { color: #95a5a6; font-style: italic; }
      `}</style>
        </div>
    );
};

export default PatientAppointmentDashboard;
