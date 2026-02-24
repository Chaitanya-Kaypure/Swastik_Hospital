// OPD registration form. Submit logs data to console; no API yet.
import React, { useState } from "react";
import "./RegistrationForm.css";
import { API_BASE_URL } from "../../apiConfig";

function OPDRegistration() {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    uhid: "",
    patientName: "", // Keeping for UI but not sending to backend for OPD if only uhid is needed? Backend only needs uhid, doctor. 
    // But user might want to see name.
    tokenNumber: "", // Backend generates token or we send it? Backend: "count + 1" (so backend generates).
    department: "",
    doctor: "",
    visitDate: "",
    chiefComplaint: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/opd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uhid: form.uhid,
          doctor: form.doctor,
          // Sending extras just in case, though backend might ignore
          department: form.department,
          visit_date: form.visitDate,
          chief_complaint: form.chiefComplaint
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert("OPD Registration Successful!");
      } else {
        alert(data.error || "OPD Registration Failed");
      }
    } catch (error) {
      console.error("Error registering OPD:", error);
      alert("Error registering OPD");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="registration-page-wrapper">
      <div className="registration-form-page">
        <h2>Psychiatric OPD Registration</h2>
        <p className="registration-form-subtitle">Neurological & Mental Health OPD</p>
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
            <label>Token Number *</label>
            <input name="tokenNumber" value={form.tokenNumber} onChange={handleChange} placeholder="Token no." required />
          </div>
          <div className="form-row">
            <label>Department *</label>
            <select name="department" value={form.department} onChange={handleChange} required>
              <option value="">Select</option>
              <option value="General Psychiatry">General Psychiatry</option>
              <option value="De-addiction & Rehab">De-addiction & Rehab</option>
              <option value="Child & Adolescent Psychiatry">Child & Adolescent Psychiatry</option>
              <option value="Geriatric Psychiatry">Geriatric Psychiatry</option>
              <option value="Psychology/Counseling">Psychology/Counseling</option>
            </select>
          </div>
          <div className="form-row">
            <label>Consulting Doctor *</label>
            <select name="doctor" value={form.doctor} onChange={handleChange} required>
              <option value="">Select doctor</option>
              <option value="Dr. P. M. Chougule">Dr. P. M. Chougule</option>
            </select>
          </div>
          <div className="form-row">
            <label>Visit Date *</label>
            <input type="date" name="visitDate" value={form.visitDate} onChange={handleChange} required />
          </div>
          <div className="form-row full-width">
            <label>Chief Complaint *</label>
            <textarea name="chiefComplaint" value={form.chiefComplaint} onChange={handleChange} placeholder="Brief complaint" rows="3" required />
          </div>
          <button type="submit" className="registration-submit-btn" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default OPDRegistration;
