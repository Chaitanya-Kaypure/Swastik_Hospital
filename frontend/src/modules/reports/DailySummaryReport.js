// Daily Summary Report: OPD visits, IPD admissions, discharges, bed occupancy, daily revenue.
// Supports filters, drill-down from stats to detail tables, and export (UI only).
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import StatCard from './components/StatCard';
import ReportFilters from './components/ReportFilters';
import ReportExportBar from './components/ReportExportBar';
import DrillDownDetail from './components/DrillDownDetail';
import { API_BASE_URL } from '../../apiConfig';
import { exportToCSV, exportToPDF } from '../../utils/exportUtils';
import './Reports.css';

const MOCK_DAILY = {
  opdVisits: 127,
  ipdAdmissions: 8,
  discharges: 6,
  bedOccupancyPercent: 78,
  dailyRevenue: '₹2,45,600',
};

// Mock detail rows for drill-down (audit-style)
const MOCK_OPD_VISITS_ROWS = [
  { time: '09:00', token: 101, patient: 'Ramesh Patil', department: 'Neuropsychiatry', doctor: 'Dr. P. M. Chougule' },
  { time: '09:15', token: 102, patient: 'Sunita Kulkarni', department: 'Neuropsychiatry', doctor: 'Dr. P. M. Chougule' },
  { time: '09:30', token: 103, patient: 'Amit Joshi', department: 'Neuropsychiatry', doctor: 'Dr. P. M. Chougule' },
  { time: '10:00', token: 104, patient: 'Priya Sharma', department: 'Neuropsychiatry', doctor: 'Dr. P. M. Chougule' },
  { time: '10:30', token: 105, patient: 'Vikram Singh', department: 'Neuropsychiatry', doctor: 'Dr. P. M. Chougule' },
];
const MOCK_IPD_ADMISSIONS_ROWS = [
  { time: '08:45', patient: 'Rajesh Kumar', ward: 'General Ward', bed: '12', doctor: 'Dr. P. M. Chougule' },
  { time: '11:20', patient: 'Anita Desai', ward: 'ICU', bed: '05', doctor: 'Dr. P. M. Chougule' },
];
const MOCK_DISCHARGES_ROWS = [
  { time: '10:00', patient: 'Suresh Nair', ward: 'General Ward', diagnosis: 'Pneumonia', status: 'Discharged' },
  { time: '14:00', patient: 'Kavita Rao', ward: 'Private', diagnosis: 'Post-op recovery', status: 'Discharged' },
];

const OPD_DRILL_COLUMNS = [
  { key: 'time', label: 'Time' },
  { key: 'token', label: 'Token' },
  { key: 'patient', label: 'Patient' },
  { key: 'department', label: 'Department' },
  { key: 'doctor', label: 'Doctor' },
];
const IPD_DRILL_COLUMNS = [
  { key: 'time', label: 'Time' },
  { key: 'patient', label: 'Patient' },
  { key: 'ward', label: 'Ward' },
  { key: 'bed', label: 'Bed' },
  { key: 'doctor', label: 'Doctor' },
];
const DISCHARGE_DRILL_COLUMNS = [
  { key: 'time', label: 'Time' },
  { key: 'patient', label: 'Patient' },
  { key: 'ward', label: 'Ward' },
  { key: 'diagnosis', label: 'Diagnosis' },
  { key: 'status', label: 'Status' },
];

const DailySummaryReport = () => {
  const [dateFrom, setDateFrom] = useState(() => new Date());
  const [dateTo, setDateTo] = useState(() => new Date());
  const [department, setDepartment] = useState('');
  const [drillDown, setDrillDown] = useState(null);
  const [reportData, setReportData] = useState({
    opdVisits: 0,
    ipdAdmissions: 0,
    discharges: 0,
    bedOccupancyPercent: 0,
    dailyRevenue: '₹0',
  });
  const [details, setDetails] = useState({ opd: [], ipd: [] });

  React.useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/reports/daily`);
        const data = await res.json();
        setReportData(data.summary);
        setDetails(data.details);
      } catch (err) {
        console.error("Error fetching daily report:", err);
      }
    };
    fetchReport();
  }, []);

  const drillConfig = useMemo(() => ({
    opd: {
      title: 'OPD visits – detail',
      columns: OPD_DRILL_COLUMNS,
      rows: details.opd.map((v, i) => ({
        time: v.created_at ? new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
        token: 100 + i,
        patient: v.patient_name || v.uhid,
        department: v.department || 'General',
        doctor: v.doctor || '-'
      }))
    },
    ipd: {
      title: 'IPD admissions – detail',
      columns: IPD_DRILL_COLUMNS,
      rows: details.ipd.map(v => ({
        time: v.created_at ? new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
        patient: v.uhid,
        ward: v.ward,
        bed: v.bed,
        doctor: v.doctor
      }))
    },
    discharges: { title: 'Discharges – detail', columns: DISCHARGE_DRILL_COLUMNS, rows: [] },
  }), [details]);

  return (
    <div className="content-area report-page">
      <Link to="/reports" className="report-back">
        <FaArrowLeft /> Back to Reports
      </Link>
      <h3>Daily Summary Report</h3>
      <p style={{ color: '#666', marginBottom: 16 }}>
        {dateFrom && dateTo && (
          <>
            {new Date(dateFrom).toLocaleDateString('en-IN')} – {new Date(dateTo).toLocaleDateString('en-IN')}
            {department && ' · '}
            {department && 'Filtered by department'}
          </>
        )}
      </p>

      <ReportFilters
        dateFrom={dateFrom}
        dateTo={dateTo}
        department={department}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onDepartmentChange={setDepartment}
        showDepartment
      />

      <ReportExportBar
        onExportCSV={() => exportToCSV(drillDown ? drillDown.rows : details.opd, 'daily_report.csv')}
        onExportPDF={() => exportToPDF('report-content', 'daily_report.pdf')}
        onPrint={() => window.print()}
      />

      <div id="report-content">

        <div className="reports-stat-grid">
          <StatCard
            label="Total OPD Visits (Today)"
            value={reportData.opdVisits}
            accent="accent-1"
            onClick={() => setDrillDown(drillConfig.opd)}
            drillHint="Click to view detail"
          />
          <StatCard
            label="IPD Admissions"
            value={reportData.ipdAdmissions}
            accent="accent-2"
            onClick={() => setDrillDown(drillConfig.ipd)}
            drillHint="Click to view detail"
          />
          <StatCard
            label="Discharges"
            value={reportData.discharges}
            accent="accent-3"
            onClick={() => setDrillDown(drillConfig.discharges)}
            drillHint="Click to view detail"
          />
          <StatCard label="Bed Occupancy %" value={`${reportData.bedOccupancyPercent}%`} accent="accent-4" />
          <StatCard label="Daily Revenue" value={reportData.dailyRevenue} accent="accent-5" />
        </div>

        {drillDown && (
          <div className="report-section">
            <DrillDownDetail
              title={drillDown.title}
              columns={drillDown.columns}
              rows={drillDown.rows}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DailySummaryReport;
