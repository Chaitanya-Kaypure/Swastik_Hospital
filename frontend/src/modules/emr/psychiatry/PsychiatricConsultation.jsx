import React, { useState, useEffect } from "react";
import { FaSave, FaClipboardList, FaPrescription, FaCalendarAlt, FaPrint, FaBrain, FaExclamationTriangle, FaCheckCircle } from "react-icons/fa";
import { API_BASE_URL } from "../../../apiConfig";

const PsychiatricConsultation = ({ activeSection, patient, appointmentId }) => {
  const [form, setForm] = useState({
    // 1. OPD MODULE
    chiefComplaint: "",
    durationOfSymptoms: "",
    sleepPattern: "Normal",
    appetiteChanges: "Normal",
    substanceUseHistory: "",
    pastPsychiatricHistory: "",
    familyPsychiatricHistory: "",
    socialOccupationalBackground: "",

    // 2. MSE
    appearance: "",
    behavior: "",
    speech: "",
    mood: "",
    affect: "",
    thoughtProcess: "",
    thoughtContent: "",
    perception: "",
    insight: "Good",
    judgment: "Intact",

    // 3. SCORING
    phq9_scores: Array(9).fill(0),
    gad7_scores: Array(7).fill(0),
    suicideRisk: "Low",

    // 4. DIAGNOSIS & PLAN
    dsm5_diagnosis: "",
    icd10_code: "",
    medicationPlan: "",
    therapyPlan: "",
    followUpDate: "",
    admissionRequired: false
  });

  const [scores, setScores] = useState({
    phq9_total: 0,
    phq9_severity: "None",
    gad7_total: 0,
    gad7_severity: "None"
  });

  const calculatePHQ9 = (newScores) => {
    const total = newScores.reduce((a, b) => a + b, 0);
    let severity = "None";
    if (total >= 20) severity = "Severe";
    else if (total >= 15) severity = "Moderately Severe";
    else if (total >= 10) severity = "Moderate";
    else if (total >= 5) severity = "Mild";
    return { total, severity };
  };

  const calculateGAD7 = (newScores) => {
    const total = newScores.reduce((a, b) => a + b, 0);
    let severity = "None";
    if (total >= 15) severity = "Severe";
    else if (total >= 10) severity = "Moderate";
    else if (total >= 5) severity = "Mild";
    return { total, severity };
  };

  const handleScoreChange = (type, index, value) => {
    const val = parseInt(value);
    if (type === 'phq9') {
      const newScores = [...form.phq9_scores];
      newScores[index] = val;
      setForm(prev => ({ ...prev, phq9_scores: newScores }));
      const result = calculatePHQ9(newScores);
      setScores(prev => ({ ...prev, phq9_total: result.total, phq9_severity: result.severity }));
    } else {
      const newScores = [...form.gad7_scores];
      newScores[index] = val;
      setForm(prev => ({ ...prev, gad7_scores: newScores }));
      const result = calculateGAD7(newScores);
      setScores(prev => ({ ...prev, gad7_total: result.total, gad7_severity: result.severity }));
    }
  };

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const submitData = {
        uhid: patient.uhid,
        patient_name: patient.name,
        doctor_name: "Dr. P. M. Chougule",
        chief_complaint: form.chiefComplaint,
        duration_of_symptoms: form.durationOfSymptoms,
        sleep_pattern: form.sleepPattern,
        appetite_changes: form.appetiteChanges,
        substance_use_history: form.substanceUseHistory,
        past_psychiatric_history: form.pastPsychiatricHistory,
        family_psychiatric_history: form.familyPsychiatricHistory,
        social_occupational_background: form.socialOccupationalBackground,
        appearance: form.appearance,
        behavior: form.behavior,
        speech: form.speech,
        mood: form.mood,
        affect: form.affect,
        thought_process: form.thoughtProcess,
        thought_content: form.thoughtContent,
        perception: form.perception,
        insight: form.insight,
        judgment: form.judgment,
        phq9_scores: form.phq9_scores,
        gad7_scores: form.gad7_scores,
        suicide_risk: form.suicideRisk,
        dsm5_diagnosis: form.dsm5_diagnosis,
        icd10_code: form.icd10_code,
        medication_plan: form.medicationPlan,
        therapy_plan: form.therapyPlan,
        follow_up_date: form.followUpDate,
        admission_required: form.admissionRequired,
        score: scores.phq9_total,
        notes: form.chiefComplaint
      };

      const response = await fetch(`${API_BASE_URL}/psychiatric/consultation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData)
      });

      if (response.ok) {
        alert("Psychiatric Consultation saved successfully!");
      } else {
        alert("Failed to save consultation");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving record");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  if (!patient) return <div className="no-patient">Select a patient to begin psychiatric evaluation</div>;

  return (
    <div className="psych-consultation-modular">
      {/* 1. OPD CONSULTATION MODULE */}
      {activeSection === "evaluation" && (
        <div className="psych-panel">
          <h3><FaBrain /> Psychiatric OPD Consultation</h3>
          <div className="psych-grid">
            <div className="form-group full">
              <label>Chief Psychological Complaint</label>
              <textarea name="chiefComplaint" value={form.chiefComplaint} onChange={handleChange} placeholder="What brings the patient here today?" />
            </div>
            <div className="form-group">
              <label>Duration of Symptoms</label>
              <input type="text" name="durationOfSymptoms" value={form.durationOfSymptoms} onChange={handleChange} placeholder="e.g. 3 months" />
            </div>
            <div className="form-group">
              <label>Sleep Pattern</label>
              <select name="sleepPattern" value={form.sleepPattern} onChange={handleChange}>
                <option>Normal</option>
                <option>Insomnia</option>
                <option>Hypersomnia</option>
                <option>Disturbed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Appetite Changes</label>
              <select name="appetiteChanges" value={form.appetiteChanges} onChange={handleChange}>
                <option>Normal</option>
                <option>Increased</option>
                <option>Decreased</option>
              </select>
            </div>
            <div className="form-group">
              <label>Substance Use History</label>
              <input type="text" name="substanceUseHistory" value={form.substanceUseHistory} onChange={handleChange} placeholder="Alcohol, Nicotine, etc." />
            </div>
            <div className="form-group full">
              <label>Past Psychiatric History</label>
              <textarea name="pastPsychiatricHistory" value={form.pastPsychiatricHistory} onChange={handleChange} />
            </div>
            <div className="form-group full">
              <label>Family Psychiatric History</label>
              <textarea name="familyPsychiatricHistory" value={form.familyPsychiatricHistory} onChange={handleChange} />
            </div>
            <div className="form-group full">
              <label>Social & Occupational Background</label>
              <textarea name="socialOccupationalBackground" value={form.socialOccupationalBackground} onChange={handleChange} />
            </div>
          </div>
        </div>
      )}

      {/* 2. MENTAL STATUS EXAMINATION (MSE) */}
      {activeSection === "mse" && (
        <div className="psych-panel">
          <h3><FaClipboardList /> Mental Status Examination (MSE)</h3>
          <div className="psych-grid">
            <div className="form-group">
              <label>Appearance (Grooming, Eye contact)</label>
              <input type="text" name="appearance" value={form.appearance} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Behavior (Psychomotor, Attitude)</label>
              <input type="text" name="behavior" value={form.behavior} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Speech (Rate, Tone, Volume)</label>
              <input type="text" name="speech" value={form.speech} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Mood (Subjective)</label>
              <input type="text" name="mood" value={form.mood} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Affect (Objective / Expressed)</label>
              <input type="text" name="affect" value={form.affect} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Thought Process</label>
              <input type="text" name="thoughtProcess" value={form.thoughtProcess} onChange={handleChange} placeholder="Coherent, Flights, etc." />
            </div>
            <div className="form-group full">
              <label>Thought Content (Delusions, Phobias)</label>
              <textarea name="thoughtContent" value={form.thoughtContent} onChange={handleChange} />
            </div>
            <div className="form-group full">
              <label>Perception (Hallucinations)</label>
              <textarea name="perception" value={form.perception} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Insight</label>
              <select name="insight" value={form.insight} onChange={handleChange}>
                <option>Good</option>
                <option>Partial</option>
                <option>Poor</option>
                <option>Absent</option>
              </select>
            </div>
            <div className="form-group">
              <label>Judgment</label>
              <select name="judgment" value={form.judgment} onChange={handleChange}>
                <option>Intact</option>
                <option>Impaired</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 3. PSYCHIATRIC SCALES */}
      {activeSection === "scoring" && (
        <div className="psych-panel">
          <h3><FaClipboardList /> Clinical Scoring Scales</h3>
          <div className="scoring-container">
            <div className="scale-section">
              <h4>PHQ-9 (Depression Scale)</h4>
              <div className="score-summary">
                <span>Total: <strong>{scores.phq9_total}</strong></span>
                <span className={`severity-tag ${scores.phq9_severity.toLowerCase()}`}>
                  {scores.phq9_severity} Depression
                </span>
              </div>
            </div>

            <div className="scale-section">
              <h4>GAD-7 (Anxiety Scale)</h4>
              <div className="score-summary">
                <span>Total: <strong>{scores.gad7_total}</strong></span>
                <span className={`severity-tag ${scores.gad7_severity.toLowerCase()}`}>
                  {scores.gad7_severity} Anxiety
                </span>
              </div>
            </div>

            <div className="scale-section danger-zone">
              <h4>Suicide Risk Level</h4>
              <div className="risk-selector">
                {['Low', 'Moderate', 'High'].map(risk => (
                  <button
                    key={risk}
                    className={`risk-btn ${risk.toLowerCase()} ${form.suicideRisk === risk ? 'active' : ''}`}
                    onClick={() => setForm(prev => ({ ...prev, suicideRisk: risk }))}
                  >
                    {risk === 'High' && <FaExclamationTriangle />} {risk}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. DIAGNOSIS & PLAN */}
      {activeSection === "treatment" && (
        <div className="psych-panel">
          <h3><FaPrescription /> Diagnosis & Treatment Plan</h3>
          <div className="psych-grid">
            <div className="form-group">
              <label>DSM-5 Diagnosis</label>
              <input type="text" name="dsm5_diagnosis" value={form.dsm5_diagnosis} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>ICD-10 Code</label>
              <input type="text" name="icd10_code" value={form.icd10_code} onChange={handleChange} />
            </div>
            <div className="form-group full">
              <label>Medication Plan</label>
              <textarea name="medicationPlan" value={form.medicationPlan} onChange={handleChange} placeholder="Prescribe psychiatric medicines here..." />
            </div>
            <div className="form-group full">
              <label>Therapy Plan (CBT / Counseling)</label>
              <textarea name="therapyPlan" value={form.therapyPlan} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Follow-up Date</label>
              <input type="date" name="followUpDate" value={form.followUpDate} onChange={handleChange} />
            </div>
            <div className="form-group flex-row">
              <label className="checkbox-label">
                <input type="checkbox" name="admissionRequired" checked={form.admissionRequired} onChange={handleChange} />
                Admission Required
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="psych-footer">
        <button className="save-record-btn" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Psychiatric Record"}
        </button>
      </div>

      <style jsx>{`
                .psych-consultation-modular { padding: 15px; }
                .psych-panel { background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; padding: 25px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
                .psych-panel h3 { margin: 0 0 25px 0; color: #1a73e8; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
                .psych-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .form-group { display: flex; flex-direction: column; gap: 8px; }
                .form-group.full { grid-column: span 2; }
                .form-group label { font-weight: 600; font-size: 0.9rem; color: #444; }
                .form-group input, .form-group textarea, .form-group select { padding: 10px; border: 1px solid #d1d1d1; border-radius: 6px; font-size: 0.95rem; }
                .form-group textarea { min-height: 80px; }
                .flex-row { flex-direction: row; align-items: center; gap: 12px; }
                .checkbox-label { display: flex; align-items: center; gap: 10px; font-weight: 700; color: #d93025; cursor: pointer; }

                .scoring-container { display: flex; flex-direction: column; gap: 25px; }
                .scale-section { border-left: 4px solid #1a73e8; padding: 15px; background: #f8f9fa; border-radius: 4px; }
                .scale-section.danger-zone { border-left-color: #d93025; }
                .score-summary { display: flex; gap: 20px; align-items: center; margin-top: 10px; }
                .severity-tag { padding: 4px 12px; border-radius: 15px; font-weight: 600; font-size: 0.85rem; }
                .severity-tag.severe { background: #fee7e6; color: #d93025; }
                .severity-tag.moderate { background: #fff4e5; color: #ff9800; }
                .severity-tag.mild { background: #e8f0fe; color: #1a73e8; }
                
                .risk-selector { display: flex; gap: 15px; margin-top: 15px; }
                .risk-btn { flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-weight: 600; cursor: pointer; transition: 0.2s; background: #fff; }
                .risk-btn.low.active { background: #e6f4ea; color: #1e8e3e; border-color: #1e8e3e; }
                .risk-btn.moderate.active { background: #fff4e5; color: #ff9800; border-color: #ff9800; }
                .risk-btn.high.active { background: #fee7e6; color: #d93025; border-color: #d93025; animation: blink 1s infinite; }
                @keyframes blink { 50% { opacity: 0.7; } }

                .psych-footer { margin-top: 30px; padding: 20px; border-top: 1px solid #eee; display: flex; justify-content: flex-end; }
                .save-record-btn { background: #1a73e8; color: white; border: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 1rem; transition: 0.2s; }
                .save-record-btn:hover { background: #1557b0; }
                .save-record-btn:disabled { background: #ccc; cursor: not-allowed; }
            `}</style>
    </div>
  );
};

export default PsychiatricConsultation;
