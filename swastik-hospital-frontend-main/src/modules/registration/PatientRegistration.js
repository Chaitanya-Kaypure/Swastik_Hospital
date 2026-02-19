// Patient Registration – Bahmni-style sectioned form. Same page; no routing changes.
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./RegistrationForm.css";



function CollapsibleSection({ title, defaultOpen, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bahmni-section">
      <button type="button" className="bahmni-section-header" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{title}</span>
        <span className="bahmni-section-icon">{open ? "▼" : "▶"}</span>
      </button>
      {open && <div className="bahmni-section-body">{children}</div>}
    </div>
  );
}

function PatientRegistration() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [uhid, setUhid] = useState(""); // UHID comes from backend
  const [form, setForm] = useState({
    patientName: "",
    phone: "",
    age: "",
    dateOfBirth: "",
    estimatedAge: false,
    gender: "",
    houseNoStreet: "",
    village: "",
    district: "",
    state: "",
    pincode: "",
    bloodGroup: "",
    education: "",
    occupation: "",
    fatherHusbandName: "",
    identificationMark: "",
    smokingHistory: false,
    familyIncome: "",
    rationCardType: "",
    urbanRural: false,
    distanceFromCenter: "",
    relationshipType: "",
    relatedPersonNameOrId: "",
    relationshipValidTill: "",
    dateOfDeath: "",
    causeOfDeath: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const registrationDate = useMemo(() => new Date().toLocaleDateString("en-IN", { dateStyle: "long" }), []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch("http://127.0.0.1:8001/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.patientName,
          age: form.age,
          gender: form.gender,
          phone: form.phone
        })
      });

      const data = await response.json();

      if (data.uhid) {
        setUhid(data.uhid);
        alert(`Patient Registered Successfully! UHID: ${data.uhid}`);
      } else {
        alert("Registration failed");
      }
    } catch (error) {
      console.error("Error registering patient:", error);
      alert("Error registering patient");
    } finally {
      setSubmitting(false);
    }
  };

  const startVisit = (visitType) => {
    const payload = { uhid, registrationDate, visitType, ...form };
    console.log("Start Visit:", visitType, payload);
    navigate("/clinical", { state: { fromRegistration: true, visitType, patientId: 1, patientName: form.patientName, uhid } });
  };

  // Print content type state
  const [printType, setPrintType] = useState(null);

  const handlePrint = (type) => {
    setPrintType(type);
    // Short timeout to allow React to render the print section before printing
    setTimeout(() => {
      window.print();
      setPrintType(null);
    }, 100);
  };

  return (
    <div className="registration-page-wrapper">
      <div className="registration-form-page">
        <div className="registration-form-header-row bahmni-header">
          <div>
            <h2>Patient Registration</h2>
            <p className="registration-form-subtitle">Register new patients and generate UHID</p>
          </div>
          <div className="print-actions no-print">
            <button type="button" className="print-btn" onClick={() => handlePrint("card")} disabled={!uhid}>
              Print Card
            </button>
            <button type="button" className="print-btn" onClick={() => handlePrint("summary")} disabled={!uhid}>
              Print Summary
            </button>
          </div>
        </div>

        {/* --- PRINT ONLY: REGISTRATION CARD --- */}
        {printType === "card" && (
          <div className="print-section print-card">
            <div className="card-container" style={{ border: "2px solid #000", padding: "20px", width: "400px", margin: "0 auto", textAlign: "left", fontFamily: "sans-serif", background: "white" }}>
              <div style={{ display: "flex", gap: "20px", alignItems: "center", borderBottom: "1px solid #ccc", paddingBottom: "10px", marginBottom: "15px" }}>
                <div style={{ width: "80px", height: "100px", border: "1px solid #999", display: "flex", alignItems: "center", justifyContent: "center", background: "#f0f0f0" }}>
                  Photo
                </div>
                <div>
                  <h3 style={{ margin: "0 0 5px 0", color: "#333" }}>Swastik Hospital</h3>
                  <p style={{ margin: 0, fontSize: "12px" }}>Emergency: (0231) 2658835</p>
                </div>
              </div>

              <div style={{ lineHeight: "1.6", fontSize: "14px" }}>
                <p><strong>Name:</strong> {form.patientName}</p>
                <p><strong>Age/Gender:</strong> {form.age} / {form.gender}</p>
                <p><strong>UHID:</strong> <b>{uhid}</b></p>
                <p><strong>Phone:</strong> {form.phone}</p>
                <p><strong>Date:</strong> {registrationDate}</p>
              </div>

              <div style={{ marginTop: "15px", textAlign: "center", fontSize: "10px", color: "#666" }}>
                <p>Basant-Bahar Road, Kolhapur. Ph: 2658835</p>
              </div>
            </div>
          </div>
        )}

        {/* --- PRINT ONLY: PATIENT SUMMARY --- */}
        {printType === "summary" && (
          <div className="print-section print-summary" style={{ fontFamily: "serif", padding: "40px" }}>
            <div style={{ textAlign: "center", borderBottom: "2px solid #333", paddingBottom: "20px", marginBottom: "30px" }}>
              {/* Assuming logo is available globally or using text fallback if import issue. Using generic header structure. */}
              <h1 style={{ margin: "0 0 10px 0", fontSize: "28px", color: "#e91e63" }}>SWASTIK HOSPITAL</h1>
              <div style={{ fontSize: "14px", color: "#333", lineHeight: "1.5" }}>
                <p style={{ margin: 0 }}>Basant-Bahar Road, Behind Nashte Mangal Karyalay,</p>
                <p style={{ margin: 0 }}>Near Mahavir Garden, Kolhapur. Phone: (0231) 2658835</p>
                <p style={{ margin: "5px 0 0 0", fontWeight: "bold" }}>Emergency Services: (0231) 2658835</p>
              </div>
            </div>

            <div style={{ marginBottom: "30px" }}>
              <h2 style={{ borderBottom: "1px solid #ccc", display: "inline-block", paddingBottom: "5px" }}>Patient Summary</h2>
              <table style={{ width: "100%", marginTop: "15px", borderCollapse: "collapse" }}>
                <tbody>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", width: "150px" }}>Patient Name:</td>
                    <td style={{ padding: "8px" }}>{form.patientName}</td>
                    <td style={{ padding: "8px", fontWeight: "bold" }}>UHID:</td>
                    <td style={{ padding: "8px" }}>{uhid}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold" }}>Age / Gender:</td>
                    <td style={{ padding: "8px" }}>{form.age} / {form.gender}</td>
                    <td style={{ padding: "8px", fontWeight: "bold" }}>Date:</td>
                    <td style={{ padding: "8px" }}>{registrationDate}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold" }}>Phone:</td>
                    <td style={{ padding: "8px" }} colSpan="3">{form.phone}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: "8px", fontWeight: "bold", verticalAlign: "top" }}>Address:</td>
                    <td style={{ padding: "8px" }} colSpan="3">
                      {[form.houseNoStreet, form.village, form.district, form.state, form.pincode].filter(Boolean).join(", ")}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <h3 style={{ fontSize: "16px", textDecoration: "underline" }}>Clinical / Verified Details</h3>
              {/* Registration form doesn't traditionally have complaints/clinical notes, but adding placeholder as requested */}
              <div style={{ border: "1px solid #ddd", padding: "15px", minHeight: "100px", marginTop: "10px" }}>
                <p><strong>Chief Complaint / Reason for Visit:</strong></p>
                <p style={{ color: "#777" }}>[To be filled by Doctor]</p>
                <br />
                <p><strong>Initial Observations:</strong></p>
              </div>
            </div>

            <div style={{ marginTop: "50px", display: "flex", justifyContent: "space-between" }}>
              <div style={{ textAlign: "center" }}>
                <p>_______________________</p>
                <p>Receptionist Sign</p>
              </div>
              <div style={{ textAlign: "center" }}>
                <p>_______________________</p>
                <p>Doctor's Sign</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="registration-form-fields bahmni-form">
          <CollapsibleSection title="Demographics" defaultOpen>
            <div className="form-row full-width">
              <label>Patient Identifier (UHID)</label>
              <input type="text" value={uhid} readOnly className="readonly-uhid" />
            </div>
            <div className="form-row">
              <label>Patient Name *</label>
              <input name="patientName" value={form.patientName} onChange={handleChange} placeholder="Full name" required />
            </div>
            <div className="form-row">
              <label>Phone Number *</label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="Phone" required />
            </div>
            <div className="form-row">
              <label>Age / Date of Birth</label>
              <div className="age-dob-row">
                <input name="age" value={form.age} onChange={handleChange} placeholder="Age" />
                <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <label className="checkbox-label">
                <input type="checkbox" name="estimatedAge" checked={form.estimatedAge} onChange={handleChange} />
                Estimated Age
              </label>
            </div>
            <div className="form-row">
              <label>Gender *</label>
              <select name="gender" value={form.gender} onChange={handleChange} required>
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Address Information" defaultOpen>
            <div className="form-row full-width">
              <label>House No / Street</label>
              <input name="houseNoStreet" value={form.houseNoStreet} onChange={handleChange} placeholder="House no, street" />
            </div>
            <div className="form-row">
              <label>Village *</label>
              <input name="village" value={form.village} onChange={handleChange} placeholder="Village" required />
            </div>
            <div className="form-row">
              <label>District *</label>
              <input name="district" value={form.district} onChange={handleChange} placeholder="District" required />
            </div>
            <div className="form-row">
              <label>State *</label>
              <input name="state" value={form.state} onChange={handleChange} placeholder="State" required />
            </div>
            <div className="form-row">
              <label>Pincode *</label>
              <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Pincode" required />
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Other Information" defaultOpen>
            <div className="form-row">
              <label>Blood Group</label>
              <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>
            <div className="form-row">
              <label>Education Details</label>
              <input name="education" value={form.education} onChange={handleChange} placeholder="Education" />
            </div>
            <div className="form-row">
              <label>Occupation</label>
              <input name="occupation" value={form.occupation} onChange={handleChange} placeholder="Occupation" />
            </div>
            <div className="form-row">
              <label>Father's / Husband's Name</label>
              <input name="fatherHusbandName" value={form.fatherHusbandName} onChange={handleChange} placeholder="Name" />
            </div>
            <div className="form-row full-width">
              <label>Identification Mark</label>
              <input name="identificationMark" value={form.identificationMark} onChange={handleChange} placeholder="Identification mark" />
            </div>
            <div className="form-row">
              <label className="checkbox-label">
                <input type="checkbox" name="smokingHistory" checked={form.smokingHistory} onChange={handleChange} />
                Smoking History
              </label>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Additional Patient Information">
            <div className="form-row">
              <label>Family Income</label>
              <input name="familyIncome" value={form.familyIncome} onChange={handleChange} placeholder="Income" />
            </div>
            <div className="form-row">
              <label>Ration Card Type</label>
              <select name="rationCardType" value={form.rationCardType} onChange={handleChange}>
                <option value="">Select</option>
                <option value="APL">APL</option>
                <option value="BPL">BPL</option>
                <option value="AAY">AAY</option>
                <option value="None">None</option>
              </select>
            </div>
            <div className="form-row">
              <label className="checkbox-label">
                <input type="checkbox" name="urbanRural" checked={form.urbanRural} onChange={handleChange} />
                Urban / Rural
              </label>
            </div>
            <div className="form-row">
              <label>Distance from Center (km)</label>
              <input name="distanceFromCenter" type="text" value={form.distanceFromCenter} onChange={handleChange} placeholder="km" />
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Relationships">
            <div className="form-row">
              <label>Relationship Type</label>
              <select name="relationshipType" value={form.relationshipType} onChange={handleChange}>
                <option value="">Select</option>
                <option value="Doctor">Doctor</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
              </select>
            </div>
            <div className="form-row">
              <label>Related Person Name or ID</label>
              <input name="relatedPersonNameOrId" value={form.relatedPersonNameOrId} onChange={handleChange} placeholder="Name or ID" />
            </div>
            <div className="form-row">
              <label>Relationship Valid Till</label>
              <input name="relationshipValidTill" type="date" value={form.relationshipValidTill} onChange={handleChange} />
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Death Information" defaultOpen={false}>
            <div className="form-row">
              <label>Date of Death</label>
              <input name="dateOfDeath" type="date" value={form.dateOfDeath} onChange={handleChange} />
            </div>
            <div className="form-row full-width">
              <label>Cause of Death</label>
              <input name="causeOfDeath" value={form.causeOfDeath} onChange={handleChange} placeholder="Cause" />
            </div>
          </CollapsibleSection>

          <div className="visit-actions no-print">
            <button type="submit" className="registration-submit-btn" disabled={submitting}>
              {submitting ? "Saving..." : "Save Patient"}
            </button>
            {/* <button type="button" className="visit-btn" onClick={() => startVisit("opd")} disabled={submitting}>Start OPD Visit</button>
            <button type="button" className="visit-btn" onClick={() => startVisit("ipd")} disabled={submitting}>Start IPD Visit</button>
            <button type="button" className="visit-btn" onClick={() => startVisit("emergency")} disabled={submitting}>Start Emergency Visit</button>
            <button type="button" className="visit-btn" onClick={() => startVisit("lab")} disabled={submitting}>Start Lab Visit</button>
            <button type="button" className="visit-btn" onClick={() => startVisit("pharmacy")} disabled={submitting}>Start Pharmacy Visit</button> */}
          </div>
        </form>
      </div>
    </div>
  );
}

export default PatientRegistration;
