// IPD admission form. Submit logs data to console; no API yet.
import React, { useState } from "react";
import "./RegistrationForm.css";
import { API_BASE_URL } from "../../apiConfig";

function IPDAdmission() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    uhid: "",
    patientName: "",
    ward: "Psychiatric General Ward",
    bedNumber: "",
    admissionDate: "",
    admittingDoctor: "Dr. P. M. Chougule",
    diagnosis: "",
    riskLevel: "Low",
    behaviorObservation: "",
    notes: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ipd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uhid: form.uhid,
          doctor: form.admittingDoctor,
          ward: form.ward,
          bed: form.bedNumber,
          risk_on_admission: form.riskLevel,
          behavior_observation: form.behaviorObservation,
          guardian_name: form.patientName, // Placeholder for guardian
          notes: form.notes
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("IPD Admission Successful!");
      } else {
        alert(data.error || "IPD Admission Failed");
      }
    } catch (error) {
      console.error("Error admitting patient:", error);
      alert("Error admitting patient");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="registration-page-wrapper">
      <div className="registration-form-page">
        <h2>Psychiatric Ward Admission</h2>
        <p className="registration-form-subtitle">Admission and Mental Health Risk Assessment</p>
        <form onSubmit={handleSubmit} className="registration-form-fields">
          <div className="form-row">
            <label>UHID *</label>
            <input name="uhid" value={form.uhid} onChange={handleChange} placeholder="SWA-YYYY-XXX" required />
          </div>
          <div className="form-row">
            <label>Patient Name</label>
            <input name="patientName" value={form.patientName} onChange={handleChange} placeholder="Patient name (Optional)" />
          </div>
          <div className="form-row">
            <label>Select Ward *</label>
            <select name="ward" value={form.ward} onChange={handleChange} required>
              <option value="Psychiatric General Ward">Psychiatric General Ward</option>
              <option value="De-addiction Ward">De-addiction Ward</option>
              <option value="High Dependency Unit (HDU)">High Dependency Unit (HDU)</option>
              <option value="Private Psychiatric Room">Private Psychiatric Room</option>
            </select>
          </div>
          <div className="form-row">
            <label>Bed Number *</label>
            <input name="bedNumber" value={form.bedNumber} onChange={handleChange} placeholder="Bed no." required />
          </div>
          <div className="form-row">
            <label>Risk Level (On Admission) *</label>
            <select name="riskLevel" value={form.riskLevel} onChange={handleChange} required style={{ color: form.riskLevel === 'High' ? 'red' : 'inherit', fontWeight: 'bold' }}>
              <option value="Low">Low Risk</option>
              <option value="Moderate">Moderate Risk</option>
              <option value="High">High Risk / Suicidal</option>
            </select>
          </div>
          <div className="form-row">
            <label>Admission Date *</label>
            <input type="date" name="admissionDate" value={form.admissionDate} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <label>Admitting Doctor *</label>
            <select name="admittingDoctor" value={form.admittingDoctor} onChange={handleChange} required>
              <option value="Dr. P. M. Chougule">Dr. P. M. Chougule</option>
              <option value="Dr. Nikhil Chougule">Dr. Nikhil Chougule</option>
            </select>
          </div>
          <div className="form-row full-width">
            <label>Initial Behavior Observation *</label>
            <textarea name="behaviorObservation" value={form.behaviorObservation} onChange={handleChange} placeholder="Agitated, Cooperative, Disoriented, etc." rows="2" required />
          </div>
          <div className="form-row full-width">
            <label>Provisional Diagnosis *</label>
            <textarea name="diagnosis" value={form.diagnosis} onChange={handleChange} placeholder="Primary psychiatric diagnosis" rows="2" required />
          </div>
          <div className="form-row full-width">
            <label>Admission Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Additional clinical notes" rows="3" />
          </div>
          <button type="submit" className="registration-submit-btn" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default IPDAdmission;
