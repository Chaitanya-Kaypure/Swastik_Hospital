import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaSearch, FaFilter, FaUserMd, FaStethoscope,
  FaPrescription, FaFileMedicalAlt, FaBed, FaFilePdf, FaPrint,
  FaSave, FaCalendar, FaHistory, FaChartLine, FaHeartbeat,
  FaProcedures, FaBrain, FaWalking, FaNotesMedical, FaClipboardCheck,
  FaFileInvoiceDollar, FaCalendarCheck, FaUserInjured, FaRegHospital
} from "react-icons/fa";
// EMR module: Clinical controller. State and layout here; OPD/IPD/Rehab in sub-modules.
import "./Clinical.css";
import swastikLogo from "../../assets/swastiklogo.png";

import OPDContainer from "./opd/OPDContainer";
import IPDContainer from "./ipd/IPDContainer";
import RehabContainer from "./rehab/RehabContainer";

// Initial patient data; kept outside component for useState initial value.
// Initial patient data; kept outside component for useState initial value.
const initialPatients = {
  opd: [],
  ipd: [],
  rehab: [],
};

const Clinical = () => {
  const navigate = useNavigate();
  const [patientData, setPatientData] = useState(initialPatients);
  const [selectedPatient, setSelectedPatient] = useState(null); // Changed to null initially
  const [activeTab, setActiveTab] = useState("opd");
  const [activeSection, setActiveSection] = useState("consultation");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data on mount
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch OPD Queue
        const opdRes = await fetch("http://127.0.0.1:8001/clinical/opd");
        const opdData = await opdRes.json();

        // Fetch IPD List
        const ipdRes = await fetch("http://127.0.0.1:8001/clinical/ipd");
        const ipdData = await ipdRes.json();

        // Map OPD Data
        const mappedOPD = opdData.map((item, index) => ({
          id: item.uhid,
          token: index + 1,
          name: item.name,
          age: item.age,
          gender: item.gender,
          uhid: item.uhid,
          status: "Active",
          doctor: item.doctor,
          department: "OPD",
          time: "10:00 AM", // Placeholder
          priority: "Normal", // Placeholder
          lastVisit: "N/A", // Placeholder
          allergies: ["None"] // Placeholder
        }));

        // Map IPD Data
        const mappedIPD = ipdData.map((item, index) => ({
          id: item.uhid,
          name: item.name,
          age: item.age,
          gender: item.gender,
          uhid: item.uhid,
          status: "Active",
          doctor: item.doctor,
          department: "IPD", // Placeholder
          ward: item.ward,
          bed: item.bed,
          admissionDate: "Today", // Placeholder
          diagnosis: "Under Observation" // Placeholder
        }));

        setPatientData(prev => ({
          ...prev,
          opd: mappedOPD,
          ipd: mappedIPD
        }));

        // Validate selection
        if (activeTab === 'opd' && mappedOPD.length > 0 && !selectedPatient) {
          setSelectedPatient(mappedOPD[0].id);
        } else if (activeTab === 'ipd' && mappedIPD.length > 0 && !selectedPatient) {
          setSelectedPatient(mappedIPD[0].id);
        }

      } catch (error) {
        console.error("Error fetching clinical data:", error);
      }
    };

    fetchData();
  }, [activeTab]); // Add activeTab to deps if needed, but [] is usually fine for mount. Kept simple.

  // Update selection when tab changes if current selection is invalid
  React.useEffect(() => {
    const currentList = patientData[activeTab] || [];
    if (currentList.length > 0) {
      // If no patient selected or selected patient not in current list, select first
      const exists = currentList.find(p => p.id === selectedPatient);
      if (!exists) {
        setSelectedPatient(currentList[0].id);
      }
    } else {
      setSelectedPatient(null);
    }
  }, [activeTab, patientData]);

  // OPD consultation form fields (for Complete Consultation / Send to Lab validation).
  const [provisionalDiagnosis, setProvisionalDiagnosis] = useState("");
  const [investigationAdvised, setInvestigationAdvised] = useState("");
  // IPD Admission form fields (for Transfer Ward validation).
  const [ipdWard, setIpdWard] = useState("General Ward");
  const [ipdBedNumber, setIpdBedNumber] = useState("");
  // Rehab Assessment form fields (for Evaluate Progress).
  const [rehabInitialAssessment, setRehabInitialAssessment] = useState("");
  const [rehabFunctionalAssessment, setRehabFunctionalAssessment] = useState("");
  const [rehabGoalSetting, setRehabGoalSetting] = useState("");

  const tabs = [
    { id: "opd", label: "OPD Clinic", icon: <FaStethoscope /> },
    { id: "ipd", label: "IPD Wards", icon: <FaBed /> },
    { id: "rehab", label: "Rehab Center", icon: <FaWalking /> },
  ];

  const opdSections = [
    { id: "consultation", label: "Consultation", icon: <FaNotesMedical /> },
    { id: "prescription", label: "e-Prescription", icon: <FaPrescription /> },
    { id: "orders", label: "Lab Orders", icon: <FaFileMedicalAlt /> },
    { id: "history", label: "History", icon: <FaHistory /> },
  ];

  const ipdSections = [
    { id: "admission", label: "Admission", icon: <FaRegHospital /> },
    { id: "progress", label: "Progress Notes", icon: <FaClipboardCheck /> },
    { id: "orders", label: "Orders", icon: <FaFileMedicalAlt /> },
    { id: "discharge", label: "Discharge", icon: <FaFileInvoiceDollar /> },
  ];

  const rehabSections = [
    { id: "assessment", label: "Assessment", icon: <FaBrain /> },
    { id: "therapy", label: "Therapy Plan", icon: <FaProcedures /> },
    { id: "sessions", label: "Sessions", icon: <FaCalendarCheck /> },
    { id: "progress", label: "Progress", icon: <FaChartLine /> },
  ];

  const selectedPatientData = patientData[activeTab]?.find((p) => p.id === selectedPatient);

  // --- Complete Consultation: validate Provisional Diagnosis, set status to Completed ---
  const handleCompleteConsultation = () => {
    if (!selectedPatientData) return;
    const trimmed = (provisionalDiagnosis || "").trim();
    if (!trimmed) {
      alert("Please enter Provisional Diagnosis before completing the consultation.");
      return;
    }
    setPatientData((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((p) =>
        p.id === selectedPatient ? { ...p, status: "Completed" } : p
      ),
    }));
    alert("Consultation Completed Successfully");
    // Auto-move to next patient if available.
    const list = patientData[activeTab] || [];
    const idx = list.findIndex((p) => p.id === selectedPatient);
    if (idx >= 0 && idx < list.length - 1) {
      setSelectedPatient(list[idx + 1].id);
      setProvisionalDiagnosis("");
      setInvestigationAdvised("");
    }
  };

  // --- Next Patient: switch to next in queue; reset form ---
  const handleNextPatient = () => {
    if (!selectedPatientData) return;
    const list = patientData[activeTab] || [];
    const idx = list.findIndex((p) => p.id === selectedPatient);
    if (idx < 0 || idx >= list.length - 1) {
      alert("No more patients in queue");
      return;
    }
    setSelectedPatient(list[idx + 1].id);
    setProvisionalDiagnosis("");
    setInvestigationAdvised("");
  };

  // --- Send to Lab: validate Investigation Advised, create lab order, update status ---
  const handleSendToLab = async () => {
    if (!selectedPatientData) return;
    const tests = (investigationAdvised || "").trim();
    if (!tests) {
      alert("Please enter Investigation Advised before sending to lab.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8001/lab/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uhid: selectedPatientData.uhid,
          doctor: selectedPatientData.doctor,
          tests: tests,
          priority: "Normal" // Default
        })
      });

      if (response.ok) {
        alert(`Lab request sent for ${selectedPatientData.name}`);
        setInvestigationAdvised(""); // Clear input

        // Update local status
        setPatientData((prev) => ({
          ...prev,
          [activeTab]: prev[activeTab].map((p) =>
            p.id === selectedPatient ? { ...p, status: "Lab Pending" } : p
          ),
        }));

        // Optionally navigate to lab, but maybe user wants to stay in clinical
        // navigate("/lab"); 
      } else {
        alert("Failed to send lab request");
      }
    } catch (error) {
      console.error("Error sending lab request:", error);
      alert("Error sending lab request");
    }
  };

  // --- Transfer Ward: validate Bed Number, update patient ward/bed/status to Transferred ---
  const handleTransferWard = () => {
    if (!selectedPatientData) return;
    const bed = (ipdBedNumber || "").trim();
    if (!bed) {
      alert("Please enter Bed Number before transferring ward.");
      return;
    }
    const newWard = ipdWard || "General Ward";
    setPatientData((prev) => ({
      ...prev,
      ipd: prev.ipd.map((p) =>
        p.id === selectedPatient
          ? { ...p, ward: newWard, bed, status: "Transferred" }
          : p
      ),
    }));
    const updated = { ...selectedPatientData, ward: newWard, bed, status: "Transferred" };
    console.log("Updated patient (transfer):", updated);
    alert("Patient transferred successfully");
  };

  // --- Schedule Procedure: build procedure object, log and alert (no navigation) ---
  const handleScheduleProcedure = () => {
    if (!selectedPatientData) return;
    const procedure = {
      patientId: selectedPatientData.id,
      patientName: selectedPatientData.name,
      procedureDate: new Date().toISOString(),
      ward: selectedPatientData.ward,
      doctor: selectedPatientData.doctor,
      status: "Scheduled",
    };
    console.log("Scheduled procedure:", procedure);
    alert("Procedure Scheduled Successfully");
  };

  // --- Initiate Discharge: confirm then set status to Discharge Initiated ---
  const handleInitiateDischarge = () => {
    if (!selectedPatientData) return;
    const confirmed = window.confirm("Are you sure you want to discharge this patient?");
    if (!confirmed) return;
    setPatientData((prev) => ({
      ...prev,
      ipd: prev.ipd.map((p) =>
        p.id === selectedPatient ? { ...p, status: "Discharge Initiated" } : p
      ),
    }));
    alert("Discharge process started");
  };

  // --- Start Session: set rehab patient status to In Session and lastSessionDate ---
  const handleStartSession = () => {
    if (!selectedPatientData) {
      alert("No patient selected");
      return;
    }
    const now = new Date().toISOString();
    setPatientData((prev) => ({
      ...prev,
      rehab: prev.rehab.map((p) =>
        p.id === selectedPatient
          ? { ...p, status: "In Session", lastSessionDate: now }
          : p
      ),
    }));
    const updated = { ...selectedPatientData, status: "In Session", lastSessionDate: now };
    console.log("Updated patient (session started):", updated);
    alert("Therapy session started");
  };

  // --- Evaluate Progress: build progress object from assessment fields, log and alert ---
  const handleEvaluateProgress = () => {
    if (!selectedPatientData) {
      alert("No patient selected");
      return;
    }
    const progress = {
      patientId: selectedPatientData.id,
      patientName: selectedPatientData.name,
      assessmentDate: new Date().toISOString(),
      initialAssessment: rehabInitialAssessment || "",
      functionalAssessment: rehabFunctionalAssessment || "",
      goals: rehabGoalSetting || "",
      therapist: selectedPatientData.therapist || "",
    };
    console.log("Progress evaluation:", progress);
    alert("Progress Evaluated Successfully");
  };

  // --- Discharge from Rehab: confirm then set status Completed and dischargeDate ---
  const handleDischargeRehab = () => {
    if (!selectedPatientData) {
      alert("No patient selected");
      return;
    }
    const confirmed = window.confirm(
      "Are you sure you want to discharge this patient from rehab?"
    );
    if (!confirmed) return;
    const dischargeDate = new Date().toISOString();
    setPatientData((prev) => ({
      ...prev,
      rehab: prev.rehab.map((p) =>
        p.id === selectedPatient
          ? { ...p, status: "Completed", dischargeDate }
          : p
      ),
    }));
    alert("Patient discharged from Rehab");
  };

  return (
    <div className="dashboard">
      {/* ================= HEADER ================= */}
      <header className="dashboard-header">
        <div className="header-left">
          {/* Back Arrow */}
          <button
            className="back-btn"
            onClick={() => navigate("/dashboard")}
            title="Back to Dashboard"
          >
            <FaArrowLeft />
          </button>

          <div className="logo-title-container">
            <img
              src={swastikLogo}
              alt="Swastik Hospital"
              className="header-logo"
            />
            <div className="header-text">
              <h1>Clinical Management</h1>
              <p className="hospital-tagline">
                Swastik Hospital - Integrated Healthcare System
              </p>
            </div>
          </div>
        </div>

        <div className="header-right">
          <div className="doctor-info">
            <span className="doctor-name">
              <FaUserMd /> Dr. P. M. Chougule
            </span>
            <span className="doctor-specialization">Senior Cardiologist</span>
          </div>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="clinical-main">
        <div className="clinical-container">
          {/* Left Sidebar - Patient Queue */}
          <aside className="clinical-sidebar">
            <div className="sidebar-header">
              {/* Main Tabs */}
              <div className="main-tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`main-tab ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSelectedPatient(patientData[tab.id]?.[0]?.id || 1);
                      setActiveSection(tab.id === 'opd' ? 'consultation' :
                        tab.id === 'ipd' ? 'admission' : 'assessment');
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Search and Stats */}
              <div className="queue-header">
                <h3>
                  {activeTab === 'opd' && <><FaStethoscope /> OPD Queue</>}
                  {activeTab === 'ipd' && <><FaBed /> IPD Patients</>}
                  {activeTab === 'rehab' && <><FaWalking /> Rehab Patients</>}
                  <span className="queue-count">
                    {patientData[activeTab]?.length || 0} Patients
                  </span>
                </h3>
                <div className="queue-filters">
                  <div className="search-box">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder={`Search ${activeTab} patients...`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="patient-queue">
              {patientData[activeTab]?.map((patient) => (
                <div
                  key={patient.id}
                  className={`patient-card ${selectedPatient === patient.id ? 'active' : ''}`}
                  onClick={() => setSelectedPatient(patient.id)}
                >
                  <div className="patient-card-header">
                    {activeTab === 'opd' && (
                      <>
                        <span className="patient-token">Token #{patient.token}</span>
                        <span className={`patient-status ${patient.status.toLowerCase().replace(' ', '-')}`}>
                          {patient.status}
                        </span>
                      </>
                    )}
                    {activeTab === 'ipd' && (
                      <>
                        <span className="patient-token">Ward: {patient.ward}</span>
                        <span className={`patient-status ${patient.status.toLowerCase()}`}>
                          {patient.status}
                        </span>
                      </>
                    )}
                    {activeTab === 'rehab' && (
                      <>
                        <span className="patient-token">Program: {patient.program}</span>
                        <span className={`patient-status ${patient.status.toLowerCase()}`}>
                          {patient.status}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="patient-info">
                    <h4>{patient.name}</h4>
                    <p>{patient.age} years, {patient.gender} | {patient.uhid}</p>
                    <div className="patient-meta">
                      {activeTab === 'opd' && (
                        <>
                          <span className="patient-doctor">
                            <FaUserMd /> {patient.doctor}
                          </span>
                          <span className="patient-time">{patient.time}</span>
                        </>
                      )}
                      {activeTab === 'ipd' && (
                        <>
                          <span className="patient-doctor">
                            <FaBed /> {patient.ward} - {patient.bed}
                          </span>
                          <span className="patient-time">Adm: {patient.admissionDate}</span>
                        </>
                      )}
                      {activeTab === 'rehab' && (
                        <>
                          <span className="patient-doctor">
                            <FaUserMd /> {patient.therapist}
                          </span>
                          <span className="patient-time">{patient.session}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Workspace */}
          <section className="clinical-workspace">
            {/* Patient Header */}
            <div className="patient-header">
              <div className="patient-title">
                <h2>
                  {selectedPatientData?.name}
                  <span className="patient-uhid">{selectedPatientData?.uhid}</span>
                </h2>
                <div className="patient-subtitle">
                  <span>{selectedPatientData?.age} years, {selectedPatientData?.gender}</span>
                  {activeTab === 'opd' && (
                    <>
                      <span>• {selectedPatientData?.department}</span>
                      <span className={`priority-badge ${selectedPatientData?.priority?.toLowerCase()}`}>
                        {selectedPatientData?.priority} Priority
                      </span>
                    </>
                  )}
                  {activeTab === 'ipd' && (
                    <>
                      <span>• {selectedPatientData?.diagnosis}</span>
                      <span>• Ward: {selectedPatientData?.ward} | Bed: {selectedPatientData?.bed}</span>
                    </>
                  )}
                  {activeTab === 'rehab' && (
                    <>
                      <span>• {selectedPatientData?.program}</span>
                      <span>• Therapist: {selectedPatientData?.therapist}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="patient-actions">
                <button className="action-btn print-btn">
                  <FaPrint /> Print
                </button>
                <button className="action-btn save-btn">
                  <FaSave /> Save
                </button>
              </div>
            </div>

            {/* Section Tabs */}
            <div className="section-tabs">
              {activeTab === 'opd' && opdSections.map((section) => (
                <button
                  key={section.id}
                  className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
              {activeTab === 'ipd' && ipdSections.map((section) => (
                <button
                  key={section.id}
                  className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
              {activeTab === 'rehab' && rehabSections.map((section) => (
                <button
                  key={section.id}
                  className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
            </div>

            {/* Section Content: delegated to OPD/IPD/Rehab containers */}
            <div className="section-content">
              {activeTab === "opd" && (
                <OPDContainer
                  activeSection={activeSection}
                  provisionalDiagnosis={provisionalDiagnosis}
                  setProvisionalDiagnosis={setProvisionalDiagnosis}
                  investigationAdvised={investigationAdvised}
                  setInvestigationAdvised={setInvestigationAdvised}
                />
              )}
              {activeTab === "ipd" && (
                <IPDContainer
                  activeSection={activeSection}
                  ipdWard={ipdWard}
                  setIpdWard={setIpdWard}
                  ipdBedNumber={ipdBedNumber}
                  setIpdBedNumber={setIpdBedNumber}
                />
              )}
              {activeTab === "rehab" && (
                <RehabContainer
                  activeSection={activeSection}
                  rehabInitialAssessment={rehabInitialAssessment}
                  setRehabInitialAssessment={setRehabInitialAssessment}
                  rehabFunctionalAssessment={rehabFunctionalAssessment}
                  setRehabFunctionalAssessment={setRehabFunctionalAssessment}
                  rehabGoalSetting={rehabGoalSetting}
                  setRehabGoalSetting={setRehabGoalSetting}
                />
              )}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              {activeTab === 'opd' && (
                <>
                  <button
                    className="quick-action-btn complete-btn"
                    onClick={handleCompleteConsultation}
                    disabled={!selectedPatientData}
                  >
                    Complete Consultation
                  </button>
                  <button
                    className="quick-action-btn next-btn"
                    onClick={handleNextPatient}
                    disabled={!selectedPatientData}
                  >
                    Next Patient
                  </button>
                  <button
                    className="quick-action-btn lab-btn"
                    onClick={handleSendToLab}
                    disabled={!selectedPatientData}
                  >
                    Send to Lab
                  </button>
                </>
              )}
              {activeTab === 'ipd' && (
                <>
                  <button
                    className="quick-action-btn transfer-btn"
                    onClick={handleTransferWard}
                    disabled={!selectedPatientData}
                  >
                    Transfer Ward
                  </button>
                  <button
                    className="quick-action-btn procedure-btn"
                    onClick={handleScheduleProcedure}
                    disabled={!selectedPatientData}
                  >
                    Schedule Procedure
                  </button>
                  <button
                    className="quick-action-btn discharge-btn"
                    onClick={handleInitiateDischarge}
                    disabled={!selectedPatientData}
                  >
                    Initiate Discharge
                  </button>
                </>
              )}
              {activeTab === 'rehab' && (
                <>
                  <button
                    className="quick-action-btn session-btn"
                    onClick={handleStartSession}
                    disabled={!selectedPatientData}
                  >
                    Start Session
                  </button>
                  <button
                    className="quick-action-btn evaluate-btn"
                    onClick={handleEvaluateProgress}
                    disabled={!selectedPatientData}
                  >
                    Evaluate Progress
                  </button>
                  <button
                    className="quick-action-btn discharge-btn"
                    onClick={handleDischargeRehab}
                    disabled={!selectedPatientData}
                  >
                    Discharge from Rehab
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="dashboard-footer">
        <div className="footer-content">
          <div className="footer-left">
            <p className="copyright">
              © {new Date().getFullYear()}Swastik Hospital. All rights reserved. | Developed and managed by ORELSE Private Limited.
            </p>
            {/* <p className="footer-address">
              123 Hospital Road, Medical District, City - 560001 | 📞 (0231) 2658835
            </p> */}
          </div>

          {/* <div className="footer-right">
            <div className="powered-by">
              <span>Powered by</span>
              <img
                src={orelseLogo}
                alt="Orelse"
                className="orelese-logo"
              />
            </div>
          </div> */}
        </div>
      </footer>
    </div>
  );
};

export default Clinical;