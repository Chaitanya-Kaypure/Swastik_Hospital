import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserMd, FaClock, FaCheckCircle, FaPlay } from "react-icons/fa";
import { API_BASE_URL } from "../../apiConfig";

const DoctorAppointmentDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    // const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Mock login doctor ID
    const loggedInDoctorId = 1;

    const fetchAppointments = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/appointments/doctor/${loggedInDoctorId}`);
            if (response.ok) {
                const data = await response.json();
                setAppointments(data);
            }
        } catch (err) {
            console.error("Error fetching appointments:", err);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleStartConsultation = async (appt) => {
        try {
            // Update status to In Progress
            await fetch(`${API_BASE_URL}/appointments/${appt.id}/status?status=In%20Progress`, {
                method: "PATCH"
            });

            // Navigate to Clinical with appointment context
            navigate("/clinical", {
                state: {
                    appointmentId: appt.id,
                    patientId: appt.patientId,
                    patientName: appt.patientName,
                    activeTab: "psychiatry"
                }
            });
        } catch (err) {
            alert("Error starting consultation");
        }
    };

    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today);

    return (
        <div className="doctor-appt-dashboard">
            <div className="header">
                <h2><FaUserMd /> Psychiatric Doctor Dashboard</h2>
                <p>Appointments for Dr. P. M. Chougule</p>
            </div>

            <div className="appt-section">
                <h3>Today's Schedule ({today})</h3>
                <div className="appt-grid">
                    {todayAppts.length > 0 ? todayAppts.map(appt => (
                        <div key={appt.id} className={`appt-card ${appt.status.toLowerCase().replace(' ', '-')}`}>
                            <div className="appt-time"><FaClock /> {appt.timeSlot}</div>
                            <div className="appt-patient">
                                <strong>{appt.patientName}</strong>
                                <span>{appt.appointmentType || "Psychiatric Consultation"}</span>
                            </div>
                            <div className="appt-status">{appt.status}</div>
                            <div className="appt-actions">
                                {appt.status === "Scheduled" && (
                                    <button onClick={() => handleStartConsultation(appt)} className="start-btn">
                                        <FaPlay /> Start Consultation
                                    </button>
                                )}
                                {appt.status === "In Progress" && (
                                    <button onClick={() => navigate("/clinical", { state: { appointmentId: appt.id } })} className="resume-btn">
                                        Resume
                                    </button>
                                )}
                                {appt.status === "Completed" && (
                                    <span className="completed-tag"><FaCheckCircle /> Finished</span>
                                )}
                            </div>
                        </div>
                    )) : <p>No appointments for today.</p>}
                </div>
            </div>

            <style jsx>{`
        .doctor-appt-dashboard { padding: 30px; background: #f4f7f6; min-height: 100vh; }
        .header { margin-bottom: 30px; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        .appt-section h3 { color: #2c3e50; margin-bottom: 20px; }
        .appt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
        .appt-card { background: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border-left: 5px solid #3498db; position: relative; }
        .appt-card.completed { border-left-color: #27ae60; opacity: 0.8; }
        .appt-card.in-progress { border-left-color: #f1c40f; }
        .appt-time { font-size: 0.9rem; color: #7f8c8d; margin-bottom: 10px; display: flex; align-items: center; gap: 5px; }
        .appt-patient strong { display: block; font-size: 1.1rem; color: #2c3e50; }
        .appt-patient span { font-size: 0.85rem; color: #3498db; }
        .appt-status { margin: 15px 0; font-weight: bold; font-size: 0.8rem; text-transform: uppercase; }
        .start-btn { width: 100%; background: #3498db; color: white; border: none; padding: 10px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; transition: 0.2s; }
        .start-btn:hover { background: #2980b9; }
        .completed-tag { color: #27ae60; display: flex; align-items: center; gap: 5px; font-weight: bold; }
      `}</style>
        </div>
    );
};

export default DoctorAppointmentDashboard;
