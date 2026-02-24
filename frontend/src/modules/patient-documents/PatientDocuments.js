// Patient Documents: search, upload modal (drag-drop, preview), table, filters, View/Download/Print/Delete.
import React, { useState, useMemo } from "react";
import "../implementer/implementer.css";
import "./PatientDocuments.css";

import { API_BASE_URL } from "../../apiConfig";

const CATEGORIES = ["Prescription", "Lab Report", "X-Ray", "Discharge Summary", "Consent Form", "Referral", "Other"];

function PatientDocuments() {
  const [searchQuery, setSearchQuery] = useState("");
  const [foundPatients, setFoundPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searched, setSearched] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewDoc, setViewDoc] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [docForm, setDocForm] = useState({
    documentName: "",
    category: "Prescription",
    notes: "",
    uploadedBy: "Dr. P. M. Chougule",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortByDate, setSortByDate] = useState("newest");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/patients/search?query=${searchQuery}`);
      if (res.ok) {
        const data = await res.json();
        setFoundPatients(data);
        setSearched(true);
        setSelectedPatient(null);
        setDocuments([]);
      }
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  const selectPatient = async (patient) => {
    setSelectedPatient(patient);
    fetchDocuments(patient.uhid);
  };

  const fetchDocuments = async (uhid) => {
    try {
      const res = await fetch(`${API_BASE_URL}/documents/patient/${uhid}`);
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (err) {
      console.error("Error fetching docs:", err);
    }
  };

  const filteredAndSortedDocs = useMemo(() => {
    let list = documents.filter(
      (d) => categoryFilter === "All" || d.category === categoryFilter
    );
    list = [...list].sort((a, b) => {
      if (sortByDate === "newest") return new Date(b.date) - new Date(a.date);
      return new Date(a.date) - new Date(b.date);
    });
    return list;
  }, [documents, categoryFilter, sortByDate]);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    const url = URL.createObjectURL(file);
    setFilePreviewUrl(url);
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleSaveDocument = async (e) => {
    e.preventDefault();
    if (!docForm.documentName.trim() || !selectedFile || !selectedPatient) return;

    setSaving(true);
    const formData = new FormData();
    formData.append("uhid", selectedPatient.uhid);
    formData.append("documentName", docForm.documentName.trim());
    formData.append("category", docForm.category);
    formData.append("notes", docForm.notes);
    formData.append("uploadedBy", docForm.uploadedBy);
    formData.append("file", selectedFile);

    try {
      const res = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        alert("Document uploaded successfully!");
        fetchDocuments(selectedPatient.uhid);
        closeUploadModal();
      } else {
        alert("Upload failed");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Error uploading document");
    } finally {
      setSaving(false);
    }
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setFilePreviewUrl(null);
    setSelectedFile(null);
  };

  const handleView = (doc) => {
    setViewDoc(doc);
    setViewModalOpen(true);
  };

  const handleDownload = (doc) => {
    if (doc.fileBase64) {
      const linkSource = `data:${doc.fileType === 'PDF' ? 'application/pdf' : 'image/jpeg'};base64,${doc.fileBase64}`;
      const downloadLink = document.createElement("a");
      downloadLink.href = linkSource;
      downloadLink.download = doc.fileName;
      downloadLink.click();
    }
  };

  const handlePrint = (doc) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const isImage = doc.fileType === "Image" && doc.fileObjectUrl;
    const isPdf = doc.fileType === "PDF" && doc.fileObjectUrl;
    printWindow.document.write(`
      <!DOCTYPE html><html><head><title>${doc.documentName}</title></head><body style="margin:1rem;font-family:Segoe UI,sans-serif;">
      <h2>${doc.documentName}</h2>
      <p><strong>Category:</strong> ${doc.category} | <strong>Uploaded by:</strong> ${doc.uploadedBy} | <strong>Date:</strong> ${doc.date}</p>
      ${isImage ? `<img src="${doc.fileObjectUrl}" style="max-width:100%;height:auto;" alt="Document" />` : ""}
      ${isPdf ? `<iframe src="${doc.fileObjectUrl}" style="width:100%;height:90vh;border:0;"></iframe>` : ""}
      ${!isImage && !isPdf ? `<p>No file preview available. File: ${doc.fileName}</p>` : ""}
      </body></html>
    `);
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };
  };

  const handleDeleteClick = (doc) => setDeleteConfirm(doc);

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      const res = await fetch(`${API_BASE_URL}/documents/${deleteConfirm.id}`, { method: "DELETE" });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== deleteConfirm.id));
        setDeleteConfirm(null);
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const categoriesForFilter = ["All", ...CATEGORIES];

  return (
    <div className="content-area pdoc-page">
      {/* Patient Search */}
      <div className="pdoc-section pdoc-search-section">
        <h3>Patient Search</h3>
        <form onSubmit={handleSearch} className="pdoc-search-form">
          <div className="pdoc-form-row" style={{ flex: 1 }}>
            <label>UHID or Patient Name</label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by UHID or Name..."
              required
            />
          </div>
          <button type="submit" className="impl-btn impl-btn-primary" style={{ alignSelf: 'flex-end', height: '40px' }}>Search</button>
        </form>

        {searched && foundPatients.length > 0 && !selectedPatient && (
          <div className="pdoc-results-list" style={{ marginTop: '20px' }}>
            <h4>Search Results</h4>
            <div className="pdoc-results-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
              {foundPatients.map(p => (
                <div key={p.uhid} className="pdoc-result-item" onClick={() => selectPatient(p)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', background: 'white' }}>
                  <strong>{p.full_name}</strong>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>{p.uhid}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {searched && foundPatients.length === 0 && (
          <p style={{ marginTop: '20px', color: '#e74c3c' }}>No patients found.</p>
        )}

        {selectedPatient && (
          <div className="pdoc-patient-card" style={{ marginTop: '20px', position: 'relative' }}>
            <button onClick={() => setSelectedPatient(null)} style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', color: '#3498db', cursor: 'pointer' }}>Change Patient</button>
            <h4>Patient Summary</h4>
            <p><strong>UHID:</strong> {selectedPatient.uhid}</p>
            <p><strong>Name:</strong> {selectedPatient.full_name}</p>
            <p><strong>Age / Gender:</strong> {selectedPatient.age} / {selectedPatient.gender}</p>
            <p><strong>Phone:</strong> {selectedPatient.phone}</p>
          </div>
        )}
      </div>

      {/* Toolbar: Upload button + Filters */}
      <div className="pdoc-toolbar">
        <div className="pdoc-filters">
          <div className="pdoc-form-row">
            <label>Category</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              {categoriesForFilter.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="pdoc-form-row">
            <label>Sort by Date</label>
            <select value={sortByDate} onChange={(e) => setSortByDate(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          className="impl-btn impl-btn-primary pdoc-upload-btn"
          onClick={() => setUploadModalOpen(true)}
          disabled={!selectedPatient}
        >
          Upload Document
        </button>
      </div>

      {/* Documents Table */}
      <div className="pdoc-section">
        <h3>Documents</h3>
        <div className="pdoc-table-wrap">
          <table className="impl-table pdoc-table">
            <thead>
              <tr>
                <th>Document Name</th>
                <th>Category</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th>File Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedDocs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="pdoc-empty">No documents found</td>
                </tr>
              ) : (
                filteredAndSortedDocs.map((doc) => (
                  <tr key={doc.id} className="pdoc-row-print" data-doc-id={doc.id}>
                    <td>{doc.documentName}</td>
                    <td>{doc.category}</td>
                    <td>{doc.uploadedBy}</td>
                    <td>{doc.date}</td>
                    <td>{doc.fileType}</td>
                    <td className="pdoc-actions">
                      <button type="button" className="pdoc-action-btn" onClick={() => handleView(doc)} title="View">View</button>
                      <button type="button" className="pdoc-action-btn" onClick={() => handleDownload(doc)} title="Download">Download</button>
                      <button type="button" className="pdoc-action-btn" onClick={() => handlePrint(doc)} title="Print">Print</button>
                      <button type="button" className="pdoc-action-btn pdoc-action-delete" onClick={() => handleDeleteClick(doc)} title="Delete">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="pdoc-modal-overlay" onClick={closeUploadModal}>
          <div className="pdoc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pdoc-modal-header">
              <h3>Upload Document</h3>
              <button type="button" className="pdoc-modal-close" onClick={closeUploadModal} aria-label="Close">&times;</button>
            </div>
            <form onSubmit={handleSaveDocument}>
              <div className="pdoc-form-row">
                <label>Document Name</label>
                <input
                  type="text"
                  value={docForm.documentName}
                  onChange={(e) => setDocForm((f) => ({ ...f, documentName: e.target.value }))}
                  placeholder="Document name"
                  required
                />
              </div>
              <div className="pdoc-form-row">
                <label>Category</label>
                <select
                  value={docForm.category}
                  onChange={(e) => setDocForm((f) => ({ ...f, category: e.target.value }))}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="pdoc-form-row">
                <label>File</label>
                <div
                  className={`pdoc-dropzone ${dragOver ? "pdoc-dropzone-active" : ""}`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => document.getElementById("pdoc-file-input").click()}
                >
                  <input
                    id="pdoc-file-input"
                    type="file"
                    accept="image/*,.pdf"
                    style={{ display: "none" }}
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />
                  {selectedFile ? (
                    <span className="pdoc-dropzone-file">{selectedFile.name}</span>
                  ) : (
                    <span>Drag & drop file here or click to browse (image/PDF)</span>
                  )}
                </div>
              </div>
              {filePreviewUrl && (
                <div className="pdoc-form-row">
                  <label>Preview</label>
                  <div className="pdoc-preview">
                    {selectedFile?.type?.startsWith("image/") ? (
                      <img src={filePreviewUrl} alt="Preview" />
                    ) : (
                      <iframe title="PDF preview" src={filePreviewUrl} />
                    )}
                  </div>
                </div>
              )}
              <div className="pdoc-form-row">
                <label>Notes</label>
                <textarea
                  value={docForm.notes}
                  onChange={(e) => setDocForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Optional notes"
                  rows={2}
                />
              </div>
              <div className="pdoc-form-row">
                <label>Uploaded By</label>
                <input
                  type="text"
                  value={docForm.uploadedBy}
                  onChange={(e) => setDocForm((f) => ({ ...f, uploadedBy: e.target.value }))}
                  placeholder="Name"
                />
              </div>
              <div className="pdoc-modal-footer">
                <button type="button" className="impl-btn impl-btn-secondary" onClick={closeUploadModal}>Cancel</button>
                <button type="submit" className="impl-btn impl-btn-primary" disabled={saving}>
                  {saving ? "Uploading..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewModalOpen && viewDoc && (
        <div className="pdoc-modal-overlay" onClick={() => setViewModalOpen(false)}>
          <div className="pdoc-modal pdoc-view-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pdoc-modal-header">
              <h3>{viewDoc.documentName}</h3>
              <button type="button" className="pdoc-modal-close" onClick={() => setViewModalOpen(false)} aria-label="Close">&times;</button>
            </div>
            <p className="pdoc-view-meta">{viewDoc.category} | {viewDoc.uploadedBy} | {viewDoc.date}</p>
            <div className="pdoc-preview pdoc-view-preview">
              {viewDoc.fileBase64 && viewDoc.fileType === "Image" && (
                <img src={`data:image/jpeg;base64,${viewDoc.fileBase64}`} alt={viewDoc.documentName} />
              )}
              {viewDoc.fileBase64 && viewDoc.fileType === "PDF" && (
                <iframe title={viewDoc.documentName} src={`data:application/pdf;base64,${viewDoc.fileBase64}`} />
              )}
              {(!viewDoc.fileBase64) && (
                <p>No preview available for this file.</p>
              )}
            </div>
            <div className="pdoc-modal-footer">
              <button type="button" className="impl-btn impl-btn-secondary" onClick={() => setViewModalOpen(false)}>Close</button>
              <button type="button" className="impl-btn impl-btn-primary" onClick={() => { handleDownload(viewDoc); setViewModalOpen(false); }}>Download</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="pdoc-modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="pdoc-modal pdoc-confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Document</h3>
            <p>Are you sure you want to delete &quot;{deleteConfirm.documentName}&quot;? This cannot be undone.</p>
            <div className="pdoc-modal-footer">
              <button type="button" className="impl-btn impl-btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button type="button" className="impl-btn impl-btn-primary pdoc-delete-btn" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientDocuments;
