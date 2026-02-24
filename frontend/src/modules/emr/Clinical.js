import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// ... icons ...
import {
  FaArrowLeft, FaSearch, FaUserMd, FaStethoscope,
  FaPrescription, FaFileMedicalAlt, FaBed, FaPrint,
  FaSave, FaHistory, FaBrain, FaNotesMedical, FaClipboardCheck,
  FaFileInvoiceDollar, FaCalendarCheck, FaUserInjured, FaRegHospital
} from "react-icons/fa";
// EMR module: Clinical controller. State and layout here; OPD/IPD/Rehab in sub-modules.
import "./Clinical.css";
import swastikLogo from "../../assets/swastiklogo.png";
import { API_BASE_URL } from "../../apiConfig";

import OPDContainer from "./opd/OPDContainer";
import IPDContainer from "./ipd/IPDContainer";
import PsychiatricConsultation from "./psychiatry/PsychiatricConsultation";
import RehabCenter from "./rehab/RehabCenter";

// Initial patient data; kept outside component for useState initial value.
// Initial patient data; kept outside component for useState initial value.
const initialPatients = {
  opd: [],
  ipd: [],
  psychiatry: [],
};

const Clinical = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [patientData, setPatientData] = useState(initialPatients);
  const [activeTab, setActiveTab] = useState(location.state?.activeTab || "psychiatry"); // Default to psychiatry
  const [activeSection, setActiveSection] = useState(
    activeTab === "psychiatry" ? "evaluation" : activeTab === "ipd" ? "admission" : "rehab"
  );
  const [selectedPatient, setSelectedPatient] = useState(location.state?.patientId || null);
  const appointmentId = location.state?.appointmentId;
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Psychiatric Appointments (Primary focus)
        const [psychRes, allPatientsRes, opdRes, ipdRes] = await Promise.all([
          fetch(`${API_BASE_URL}/appointments`),
          fetch(`${API_BASE_URL}/patients`),
          fetch(`${API_BASE_URL}/clinical/opd`),
          fetch(`${API_BASE_URL}/clinical/ipd`)
        ]);

        const psychData = await psychRes.json();
        const allPatients = await allPatientsRes.json();
        const opdData = await opdRes.json();
        const ipdData = await ipdRes.json();

        const patientMap = {};
        allPatients.forEach(p => { patientMap[p.uhid] = p; });

        // Map Psychiatric Data (From Appointments)
        const mappedPsych = psychData
          .filter(appt =>
            ["Psychiatric Consultation", "Follow-up Visit", "Therapy Session", "Emergency Evaluation"].includes(appt.appointmentType) &&
            appt.status !== "Completed" && appt.status !== "Cancelled"
          )
          .map((item, index) => {
            const pt = patientMap[item.uhid || item.patientId] || {};
            return {
              id: item.uhid || item.patientId || `appt-${index}`,
              token: index + 1,
              name: item.patientName || pt.full_name,
              age: pt.age || "N/A",
              gender: pt.gender || "N/A",
              uhid: item.uhid || item.patientId,
              status: item.status,
              doctor: item.doctorId,
              department: "Psychiatry",
              time: item.timeSlot,
              priority: "Normal",
              lastVisit: "N/A",
              appointmentId: item.id,
              history: `${pt.chief_complaint || ""}\n\nPast History: ${pt.past_history || ""}`.trim()
            };
          });

        // Map IPD Data (Psychiatric Ward)
        const mappedIPD = ipdData.map((item, index) => ({
          id: item.uhid,
          name: item.name,
          age: item.age,
          gender: item.gender,
          uhid: item.uhid,
          status: "Active",
          doctor: item.doctor,
          department: "Psychiatry-IPD",
          ward: item.ward || "Psychiatric Ward",
          bed: item.bed,
          admissionDate: "Today",
          diagnosis: "Observation",
          history: `${item.chief_complaint || ""}\n\nPast History: ${item.past_history || ""}`.trim()
        }));

        setPatientData({
          psychiatry: mappedPsych,
          ipd: mappedIPD,
          rehab: [] // Placeholder for rehab data
        });

        // Validate selection
        if (activeTab === 'psychiatry' && mappedPsych.length > 0 && !selectedPatient) {
          setSelectedPatient(mappedPsych[0].id);
        } else if (activeTab === 'ipd' && mappedIPD.length > 0 && !selectedPatient) {
          setSelectedPatient(mappedIPD[0].id);
        }

      } catch (error) {
        console.error("Error fetching clinical data:", error);
      }
    };

    fetchData();
  }, [activeTab]);

  // Handle incoming selection from navigation state
  useEffect(() => {
    if (location.state?.patientId || location.state?.uhid || location.state?.appointmentId) {
      const targetId = location.state.uhid || location.state.patientId;
      const apptId = location.state.appointmentId;

      const currentList = patientData[activeTab] || [];
      if (currentList.length > 0) {
        const target = currentList.find(p =>
          (apptId && p.appointmentId === apptId) ||
          (targetId && (p.id === targetId || p.uhid === targetId))
        );

        if (target) {
          setSelectedPatient(target.id);
        }
      }
    } else if (!selectedPatient && patientData[activeTab]?.length > 0) {
      setSelectedPatient(patientData[activeTab][0].id);
    }
  }, [activeTab, patientData, location.state, selectedPatient]);

  const tabs = [
    { id: "psychiatry", label: "Psychiatric OPD", icon: <FaBrain /> },
    { id: "ipd", label: "Psychiatric Ward (IPD)", icon: <FaBed /> },
    { id: "rehab", label: "Rehab Center", icon: <FaHistory /> },
  ];

  const psychSections = [
    { id: "evaluation", label: "Consultation", icon: <FaUserInjured /> },
    { id: "mse", label: "MSE", icon: <FaClipboardCheck /> },
    { id: "scoring", label: "Scales/Scoring", icon: <FaClipboardCheck /> },
    { id: "treatment", label: "Plan / Meds", icon: <FaPrescription /> },
  ];

  const ipdSections = [
    { id: "admission", label: "Ward Admission", icon: <FaRegHospital /> },
    { id: "progress", label: "Behavior & Notes", icon: <FaClipboardCheck /> },
    { id: "discharge", label: "Discharge Prep", icon: <FaFileInvoiceDollar /> },
  ];

  const rehabSections = [
    { id: "therapy", label: "Therapy Sessions", icon: <FaUserMd /> },
    { id: "recovery", label: "Recovery Tracking", icon: <FaHistory /> },
    { id: "progress", label: "Outcome Analysis", icon: <FaClipboardCheck /> },
  ];

  const selectedPatientData = patientData[activeTab]?.find((p) => p.id === selectedPatient);

  const handleNextPatient = () => {
    if (!selectedPatientData) return;
    const list = patientData[activeTab] || [];
    const idx = list.findIndex((p) => p.id === selectedPatient);
    if (idx < 0 || idx >= list.length - 1) {
      alert("No more patients in queue");
      return;
    }
    setSelectedPatient(list[idx + 1].id);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <button className="back-btn" onClick={() => navigate("/dashboard")} title="Back to Dashboard">
            <FaArrowLeft />
          </button>
          <div className="logo-title-container">
            <img src={swastikLogo} alt="Swastik Hospital" className="header-logo" />
            <div className="header-text">
              <h1>Psychiatric Clinical System</h1>
              <p className="hospital-tagline">Swastik Neuropsychiatric Care & Rehabilitation</p>
            </div>
          </div>
        </div>

        <div className="header-right">
          <div className="doctor-info">
            <span className="doctor-name"><FaUserMd /> Dr. P. M. Chougule</span>
            <span className="doctor-specialization">Consultant Psychiatrist</span>
          </div>
        </div>
      </header>

      <main className="clinical-main">
        <div className="clinical-container">
          <aside className="clinical-sidebar">
            <div className="sidebar-header">
              <div className="main-tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={`main-tab ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setSelectedPatient(patientData[tab.id]?.[0]?.id || null);
                      setActiveSection(tab.id === 'psychiatry' ? 'evaluation' :
                        tab.id === 'ipd' ? 'admission' : 'therapy');
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="queue-header">
                <h3>
                  {activeTab === 'psychiatry' && <><FaBrain /> OPD Registry</>}
                  {activeTab === 'ipd' && <><FaBed /> Ward Patients</>}
                  {activeTab === 'rehab' && <><FaHistory /> Rehab Registry</>}
                  <span className="queue-count">
                    {patientData[activeTab]?.length || 0} Records
                  </span>
                </h3>
                <div className="queue-filters">
                  <div className="search-box">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder={`Search ${activeTab}...`}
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
                    <span className="patient-token">#{patient.uhid}</span>
                    <span className={`patient-status ${patient.status?.toLowerCase().replace(' ', '-')}`}>
                      {patient.status}
                    </span>
                  </div>
                  <div className="patient-info">
                    <h4>{patient.name}</h4>
                    <p>{patient.age}Y, {patient.gender}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <section className="clinical-workspace">
            <div className="patient-header">
              <div className="patient-title">
                <h2>{selectedPatientData?.name} <span className="patient-uhid">{selectedPatientData?.uhid}</span></h2>
                <div className="patient-subtitle">
                  <span>{selectedPatientData?.age} years, {selectedPatientData?.gender}</span>
                  {activeTab === 'ipd' && <span> • Ward: {selectedPatientData?.ward} | Bed: {selectedPatientData?.bed}</span>}
                </div>
              </div>
              <div className="patient-actions">
                <button className="action-btn print-btn"><FaPrint /> Print</button>
                <button className="action-btn save-btn"><FaSave /> Save Record</button>
              </div>
            </div>

            <div className="section-tabs">
              {(activeTab === 'psychiatry' ? psychSections : activeTab === 'ipd' ? ipdSections : rehabSections).map((section) => (
                <button
                  key={section.id}
                  className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  {section.icon} {section.label}
                </button>
              ))}
            </div>

            <div className="section-content">
              {activeTab === "psychiatry" && (
                <PsychiatricConsultation
                  activeSection={activeSection}
                  patient={selectedPatientData}
                  appointmentId={appointmentId}
                />
              )}
              {activeTab === "ipd" && (
                <IPDContainer activeSection={activeSection} />
              )}
              {activeTab === "rehab" && (
                <RehabCenter activeSection={activeSection} patient={selectedPatientData} />
              )}
            </div>

            <div className="quick-actions">
              <button className="quick-action-btn complete-btn" onClick={() => alert("Record Saved")}>Save Progress</button>
              <button className="quick-action-btn next-btn" onClick={handleNextPatient}>Next Patient</button>
              {activeTab === 'psychiatry' && <button className="quick-action-btn discharge-btn" onClick={() => alert("Advised Admission")}>Advise Admission</button>}
            </div>
          </section>
        </div>
      </main>

      <footer className="dashboard-footer">
        <div className="footer-content">
          <p className="copyright">© {new Date().getFullYear()} Swastik Psychiatric Hospital. Managed by ORELSE.</p>
        </div>
      </footer>
    </div>
  );
};

export default Clinical;