import React, { useState, useEffect } from "react";
import { FaRunning, FaHistory, FaClipboardCheck, FaChartLine, FaCheckCircle } from "react-icons/fa";
import { API_BASE_URL } from "../../../apiConfig";

const RehabCenter = ({ activeSection, patient }) => {
    const [rehabData, setRehabData] = useState({
        sessions: [],
        recovery: {
            sobriety_days: 0,
            warning_signs: "",
            addiction_type: "Alcohol",
            detox_status: "Pending"
        }
    });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (patient) {
            fetchRehabStatus();
        }
    }, [patient]);

    const fetchRehabStatus = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/psychiatric/rehab/${patient.uhid}`);
            if (response.ok) {
                const data = await response.json();
                setRehabData({
                    sessions: data.sessions || [],
                    recovery: data.recovery || rehabData.recovery
                });
            }
        } catch (err) {
            console.error("Error fetching rehab status:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSession = async () => {
        if (!patient) return;
        const type = prompt("Enter Session Type (e.g. Counseling, CBT):");
        const outcome = prompt("Enter Outcome Score (1-10):");
        const notes = prompt("Enter Clinical Notes:");

        if (!type || !outcome) return;

        setSaving(true);
        try {
            const response = await fetch(`${API_BASE_URL}/psychiatric/rehab/session`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    uhid: patient.uhid,
                    type,
                    date: new Date().toISOString().split('T')[0],
                    outcome: parseInt(outcome),
                    notes
                })
            });

            if (response.ok) {
                alert("Session saved!");
                fetchRehabStatus();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateRecovery = async () => {
        if (!patient) return;
        setSaving(true);
        try {
            const response = await fetch(`${API_BASE_URL}/psychiatric/rehab/recovery`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    uhid: patient.uhid,
                    ...rehabData.recovery
                })
            });

            if (response.ok) {
                alert("Recovery status updated!");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    if (!patient) return <div className="no-patient">Select a rehab patient to view status</div>;
    if (loading) return <div className="loading">Loading rehab records...</div>;

    return (
        <div className="rehab-center-module">
            {activeSection === "therapy" && (
                <div className="rehab-panel">
                    <h3><FaRunning /> Therapy Sessions</h3>
                    <table className="rehab-table">
                        <thead>
                            <tr>
                                <th>Session Type</th>
                                <th>Date</th>
                                <th>Outcome (1-10)</th>
                                <th>Clinical Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rehabData.sessions.map(s => (
                                <tr key={s._id}>
                                    <td>{s.type}</td>
                                    <td>{s.date}</td>
                                    <td><span className="outcome-badge">{s.outcome}</span></td>
                                    <td>{s.notes}</td>
                                </tr>
                            ))}
                            {rehabData.sessions.length === 0 && (
                                <tr><td colSpan="4">No sessions logged yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                    <button className="add-session-btn" onClick={handleSaveSession} disabled={saving}>
                        {saving ? "Saving..." : "+ Log New Session"}
                    </button>
                </div>
            )}

            {activeSection === "recovery" && (
                <div className="rehab-panel">
                    <h3><FaHistory /> Recovery & Addiction Tracking</h3>
                    <div className="rehab-grid">
                        <div className="recovery-card success">
                            <span className="card-label">Clean Days</span>
                            <input
                                type="number"
                                value={rehabData.recovery.sobriety_days}
                                onChange={(e) => setRehabData(prev => ({ ...prev, recovery: { ...prev.recovery, sobriety_days: parseInt(e.target.value) } }))}
                                className="inline-input"
                            />
                        </div>
                        <div className="recovery-card warning">
                            <span className="card-label">Relapse Warning Signs</span>
                            <input
                                type="text"
                                value={rehabData.recovery.warning_signs}
                                onChange={(e) => setRehabData(prev => ({ ...prev, recovery: { ...prev.recovery, warning_signs: e.target.value } }))}
                                className="inline-input"
                            />
                        </div>
                        <div className="form-group">
                            <label>Primary Addiction</label>
                            <input
                                type="text"
                                value={rehabData.recovery.addiction_type}
                                onChange={(e) => setRehabData(prev => ({ ...prev, recovery: { ...prev.recovery, addiction_type: e.target.value } }))}
                            />
                        </div>
                        <div className="form-group">
                            <label>Detoxification Status</label>
                            <select
                                value={rehabData.recovery.detox_status}
                                onChange={(e) => setRehabData(prev => ({ ...prev, recovery: { ...prev.recovery, detox_status: e.target.value } }))}
                            >
                                <option>Pending</option>
                                <option>In Progress</option>
                                <option>Completed</option>
                            </select>
                        </div>
                    </div>
                    <div className="rehab-footer">
                        <button className="save-recovery-btn" onClick={handleUpdateRecovery} disabled={saving}>
                            {saving ? "Updating..." : "Update Recovery Status"}
                        </button>
                    </div>
                </div>
            )}

            {activeSection === "progress" && (
                <div className="rehab-panel">
                    <h3><FaChartLine /> Outcome Analysis</h3>
                    <div className="progress-summary">
                        <div className="chart-placeholder">
                            <div className="bar-container">
                                {rehabData.sessions.slice(-3).reverse().map((s, idx) => (
                                    <div key={idx} className="bar" style={{ height: `${s.outcome * 10}%` }}>
                                        <span>Sess {idx + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="progress-notes">
                            <h4>Overall Readiness for Discharge</h4>
                            <div className="readiness-meter">
                                <div className="meter-fill" style={{
                                    width: `${rehabData.sessions.length > 0 ? (rehabData.sessions[0].outcome * 10) : 0}%`
                                }}></div>
                            </div>
                            <p>Readiness is calculated based on the latest therapy session outcome and sobriety milestones.</p>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .rehab-panel { background: #fff; padding: 25px; border-radius: 8px; border: 1px solid #e0e0e0; }
                .rehab-panel h3 { color: #2c3e50; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
                .rehab-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                .rehab-table th, .rehab-table td { text-align: left; padding: 12px; border-bottom: 1px solid #eee; }
                .outcome-badge { background: #e8f0fe; color: #1a73e8; padding: 3px 8px; border-radius: 12px; font-weight: bold; }
                .add-session-btn { background: #1a73e8; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; }
                
                .rehab-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .recovery-card { padding: 20px; border-radius: 8px; display: flex; flex-direction: column; gap: 5px; }
                .recovery-card.success { background: #e6f4ea; color: #1e8e3e; }
                .recovery-card.warning { background: #fff4e5; color: #ff9800; }
                .card-label { font-size: 0.8rem; text-transform: uppercase; font-weight: bold; }
                .inline-input { background: transparent; border: none; border-bottom: 1px solid currentColor; font-size: 1.2rem; font-weight: bold; color: inherit; width: 100%; }
                
                .form-group { display: flex; flex-direction: column; gap: 8px; }
                .form-group label { font-weight: bold; font-size: 0.85rem; }
                .form-group input, .form-group select { padding: 8px; border: 1px solid #ddd; border-radius: 4px; }

                .rehab-footer { margin-top: 20px; display: flex; justify-content: flex-end; }
                .save-recovery-btn { background: #1e8e3e; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; }

                .progress-summary { display: grid; grid-template-columns: 1fr 1.5fr; gap: 40px; }
                .chart-placeholder { height: 200px; border-bottom: 2px solid #ccc; display: flex; align-items: flex-end; gap: 20px; padding: 0 20px; }
                .bar { width: 40px; background: #1a73e8; border-top-left-radius: 4px; border-top-right-radius: 4px; position: relative; }
                .bar span { position: absolute; bottom: -25px; left: 0; width: 100%; font-size: 0.7rem; text-align: center; color: #666; }
                
                .readiness-meter { height: 12px; background: #eee; border-radius: 6px; overflow: hidden; margin: 10px 0; }
                .meter-fill { height: 100%; background: linear-gradient(to right, #ff9800, #4caf50); transition: 0.5s; }
                .loading { padding: 40px; text-align: center; color: #666; }
            `}</style>
        </div>
    );
};

export default RehabCenter;
