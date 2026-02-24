import React, { useState } from "react";
import { FaRegHospital, FaExclamationTriangle } from "react-icons/fa";
import { API_BASE_URL } from "../../../apiConfig";

const IPDAdmission = ({ ipdWard, setIpdWard, ipdBedNumber, setIpdBedNumber, patient }) => {
  const [admissionDetails, setAdmissionDetails] = useState({
    riskOnAdmission: "Low",
    behaviorObservation: "",
    guardianName: "",
    guardianContact: ""
  });
  const [saving, setSaving] = useState(false);

  const handleAdmit = async () => {
    if (!patient) return alert("Please select a patient first.");
    setSaving(true);
    try {
      const submitData = {
        uhid: patient.uhid,
        doctor: "Dr. P. M. Chougule",
        ward: ipdWard,
        bed: ipdBedNumber,
        risk_on_admission: admissionDetails.riskOnAdmission,
        behavior_observation: admissionDetails.behaviorObservation,
        guardian_name: admissionDetails.guardianName,
        guardian_contact: admissionDetails.guardianContact
      };

      const response = await fetch(`${API_BASE_URL}/ipd/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        alert("Patient admitted successfully!");
      } else {
        alert("Failed to admit patient");
      }
    } catch (err) {
      console.error(err);
      alert("Error admitting patient");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdmissionDetails(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="ipd-admission-container">
      <div className="ipd-panel">
        <h4><FaRegHospital /> Psychiatric Ward Admission</h4>
        <div className="ipd-grid">
          <div className="form-group">
            <label>Ward Name *</label>
            <select value={ipdWard} onChange={(e) => setIpdWard(e.target.value)}>
              <option>Psychiatric General Ward</option>
              <option>De-addiction Ward</option>
              <option>High Dependency Unit (HDU)</option>
              <option>Private Room</option>
            </select>
          </div>
          <div className="form-group">
            <label>Bed Number *</label>
            <input type="text" value={ipdBedNumber} onChange={(e) => setIpdBedNumber(e.target.value)} placeholder="e.g. B-12" />
          </div>
          <div className="form-group">
            <label>Suicide/Self-Harm Risk (On Admission) *</label>
            <select name="riskOnAdmission" value={admissionDetails.riskOnAdmission} onChange={handleChange} className={`risk-select ${admissionDetails.riskOnAdmission.toLowerCase()}`}>
              <option value="Low">Low Risk</option>
              <option value="Moderate">Moderate Risk</option>
              <option value="High">High Risk</option>
            </select>
          </div>
          <div className="form-group">
            <label>Admitting Doctor</label>
            <input type="text" value="Dr. P. M. Chougule" readOnly disabled />
          </div>
          <div className="form-group full">
            <label>Initial Behavior Observation *</label>
            <textarea name="behaviorObservation" value={admissionDetails.behaviorObservation} onChange={handleChange} placeholder="Cooperative, Agitated, Withdrawn, Delusional, etc." />
          </div>
          <div className="form-group">
            <label>Guardian / Next of Kin Name</label>
            <input type="text" name="guardianName" value={admissionDetails.guardianName} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Guardian Contact Number</label>
            <input type="text" name="guardianContact" value={admissionDetails.guardianContact} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div className="ipd-footer">
        <button className="admit-btn" onClick={handleAdmit} disabled={saving}>
          {saving ? "Admitting..." : "Submit Admission"}
        </button>
      </div>

      <style jsx>{`
                .ipd-admission-container { padding: 10px; }
                .ipd-panel { background: #fff; padding: 25px; border-radius: 8px; border: 1px solid #e0e0e0; }
                .ipd-panel h4 { color: #1a73e8; margin-top: 0; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
                .ipd-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .form-group { display: flex; flex-direction: column; gap: 8px; }
                .form-group.full { grid-column: span 2; }
                .form-group label { font-weight: 600; font-size: 0.9rem; color: #444; }
                .form-group input, .form-group textarea, .form-group select { padding: 10px; border: 1px solid #d1d1d1; border-radius: 6px; font-size: 0.95rem; }
                .form-group textarea { min-height: 80px; }
                
                .risk-select { font-weight: bold; }
                .risk-select.high { color: #d93025; background: #fee7e6; }
                .risk-select.moderate { color: #ff9800; background: #fff4e5; }
                .risk-select.low { color: #1e8e3e; background: #e6f4ea; }

                .ipd-footer { margin-top: 20px; display: flex; justify-content: flex-end; }
                .admit-btn { background: #d93025; color: white; border: none; padding: 10px 25px; border-radius: 6px; font-weight: bold; cursor: pointer; transition: 0.2s; }
                .admit-btn:hover { background: #b71c1c; }
                .admit-btn:disabled { background: #ccc; }
            `}</style>
    </div>
  );
};

export default IPDAdmission;
