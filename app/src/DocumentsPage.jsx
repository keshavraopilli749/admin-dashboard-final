import React, { useState, useEffect, useRef } from "react";

// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------

// ----------------------------------------------------
// CRM DOCUMENTS COMPONENT (WITH FOLDER & FILE CRUD)
// ----------------------------------------------------
const DocumentsPage = ({
  documents,
  onUpload,
  onCreateFolder,
  onDelete,
  onUpdate,
  profile
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  // Popup Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Form states
  const [uploadForm, setUploadForm] = useState({
    name: "",
    category: "Contract",
    department: "Sales",
    description: "",
    visibility: "Public",
    sizeVal: 1.5,
    // MB
    extension: "PDF"
  });
  const [folderForm, setFolderForm] = useState({
    name: "",
    department: "Sales"
  });
  const [renameValue, setRenameValue] = useState("");
  const [moveDeptValue, setMoveDeptValue] = useState("Sales");
  const handleUploadSubmit = e => {
    e.preventDefault();
    if (!uploadForm.name.trim()) return;
    const extensionMap = {
      PDF: ".pdf",
      DOCX: ".docx",
      XLSX: ".xlsx",
      CSV: ".csv",
      PPT: ".ppt",
      PNG: ".png",
      JPG: ".jpg",
      ZIP: ".zip"
    };
    const extension = extensionMap[uploadForm.extension] || ".pdf";
    onUpload({
      id: Date.now().toString(),
      name: uploadForm.name.trim() + extension,
      type: "File",
      category: uploadForm.category,
      department: uploadForm.department,
      uploadedBy: profile.firstName ? `${profile.firstName} ${profile.lastName}` : "Pilli Keshav Rao",
      size: `${uploadForm.sizeVal} MB`,
      sizeBytes: uploadForm.sizeVal * 1024 * 1024,
      lastModified: "2026-07-14",
      status: uploadForm.visibility === "Private" ? "Private" : uploadForm.visibility === "Public" ? "Active" : "Shared",
      description: uploadForm.description,
      extension: extension
    });
    // Reset Form
    setUploadForm({
      name: "",
      category: "Contract",
      department: "Sales",
      description: "",
      visibility: "Public",
      sizeVal: 1.5,
      extension: "PDF"
    });
    setShowUploadModal(false);
  };
  const handleFolderSubmit = e => {
    e.preventDefault();
    if (!folderForm.name.trim()) return;
    onCreateFolder({
      id: Date.now().toString(),
      name: folderForm.name.trim(),
      type: "Folder",
      category: "Directory",
      department: folderForm.department,
      uploadedBy: profile.firstName ? `${profile.firstName} ${profile.lastName}` : "Pilli Keshav Rao",
      size: "-",
      sizeBytes: 0,
      lastModified: "2026-07-14",
      status: "Active",
      description: "Document folder container",
      extension: "Folder"
    });
    // Reset Form
    setFolderForm({
      name: "",
      department: "Sales"
    });
    setShowFolderModal(false);
  };
  const handleRenameSubmit = e => {
    e.preventDefault();
    if (!renameValue.trim() || !selectedDoc) return;
    // Keep original extension if file
    let newName = renameValue.trim();
    if (selectedDoc.type === "File" && selectedDoc.extension && !newName.endsWith(selectedDoc.extension)) {
      newName += selectedDoc.extension;
    }
    onUpdate({
      ...selectedDoc,
      name: newName
    });
    setSelectedDoc(null);
    setShowRenameModal(false);
  };
  const handleMoveSubmit = e => {
    e.preventDefault();
    if (!selectedDoc) return;
    onUpdate({
      ...selectedDoc,
      department: moveDeptValue
    });
    setSelectedDoc(null);
    setShowMoveModal(false);
  };
  const getFileIcon = item => {
    if (item.type === "Folder") return "bi-folder-fill text-warning";
    const ext = (item.extension || "").toLowerCase();
    switch (ext) {
      case ".pdf":
        return "bi-file-earmark-pdf-fill text-danger";
      case ".docx":
        return "bi-file-earmark-word-fill text-primary";
      case ".xlsx":
        return "bi-file-earmark-excel-fill text-success";
      case ".csv":
        return "bi-filetype-csv text-success";
      case ".ppt":
        return "bi-file-earmark-ppt-fill text-warning";
      case ".png":
      case ".jpg":
      case ".jpeg":
        return "bi-file-earmark-image-fill text-info";
      case ".zip":
        return "bi-file-earmark-zip-fill text-warning";
      default:
        return "bi-file-earmark-fill text-secondary";
    }
  };
  const getStatusBadgeClass = status => {
    switch (status) {
      case "Active":
        return "bg-success-subtle text-success";
      case "Archived":
        return "bg-secondary-subtle text-secondary";
      case "Private":
        return "bg-danger-subtle text-danger";
      case "Shared":
        return "bg-primary-subtle text-primary";
      default:
        return "bg-light text-dark";
    }
  };

  // Calculations
  const totalDocs = (documents || []).filter(d => d.type === "File").length;
  const totalFolders = (documents || []).filter(d => d.type === "Folder").length;
  const totalSizeBytes = (documents || []).reduce((acc, d) => acc + (d.sizeBytes || 0), 0);
  const getStorageString = bytes => {
    if (bytes === 0) return "0.00 KB";
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };
  const recentUploads = (documents || []).filter(d => d.type === "File").slice(0, 3);

  // Filters logic
  const filteredDocs = (documents || []).filter(d => {
    const nameMatches = d.name.toLowerCase().includes(searchQuery.toLowerCase()) || (d.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = catFilter === "All" || d.category === catFilter;
    const matchesDept = deptFilter === "All" || d.department === deptFilter;

    // Type Filter
    let matchesType = true;
    if (typeFilter !== "All") {
      if (typeFilter === "Folder") matchesType = d.type === "Folder";else matchesType = d.type === "File" && d.name.toLowerCase().endsWith(typeFilter.toLowerCase());
    }
    const matchesStatus = statusFilter === "All" || d.status === statusFilter;
    return nameMatches && matchesCat && matchesDept && matchesType && matchesStatus;
  });

  // Sort
  const sortedDocs = [...filteredDocs].sort((a, b) => {
    if (sortBy === "Name") return a.name.localeCompare(b.name);
    if (sortBy === "Oldest") return a.id.localeCompare(b.id);
    return b.id.localeCompare(a.id); // Newest
  });
  return <div className="dashboard-card-flat">
      
      {/* 1. Header */}
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="mb-1" style={{
        fontSize: "16px",
        fontWeight: "800",
        textTransform: "uppercase",
        color: "var(--crm-dark)",
        letterSpacing: "0.02em"
      }}>
          Documents
        </h3>
        <p className="text-muted mb-0" style={{
        fontSize: "12px"
      }}>
          Browse and manage company files.
        </p>
      </div>

      {/* 2. Top Filter and Sort Controls */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="nav-search-bar" style={{
          width: "200px",
          background: "var(--crm-bg)",
          border: "1px solid var(--crm-border)"
        }}>
            <i className="bi bi-search"></i>
            <input type="text" className="nav-search-input" placeholder="Search Documents..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>

          <select className="form-select py-1 px-3" style={{
          width: "130px",
          fontSize: "12.5px",
          height: "36px"
        }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="All">Category</option>
            <option value="Contract">Contract</option>
            <option value="Proposal">Proposal</option>
            <option value="Invoice">Invoice</option>
            <option value="Directory">Folder</option>
            <option value="Internal">Internal</option>
          </select>

          <select className="form-select py-1 px-3" style={{
          width: "130px",
          fontSize: "12.5px",
          height: "36px"
        }} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="All">Department</option>
            <option value="Sales">Sales</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Support">Support</option>
            <option value="HR">HR</option>
          </select>

          <select className="form-select py-1 px-3" style={{
          width: "120px",
          fontSize: "12.5px",
          height: "36px"
        }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="All">File Type</option>
            <option value="Folder">Folder</option>
            <option value=".pdf">PDF</option>
            <option value=".docx">Word</option>
            <option value=".xlsx">Excel</option>
            <option value=".zip">ZIP</option>
          </select>

          <select className="form-select py-1 px-3" style={{
          width: "110px",
          fontSize: "12.5px",
          height: "36px"
        }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">Status</option>
            <option value="Active">Active</option>
            <option value="Private">Private</option>
            <option value="Shared">Shared</option>
          </select>
        </div>

        <div className="d-flex align-items-center gap-2">
          <span className="text-muted" style={{
          fontSize: "12px",
          fontWeight: "700"
        }}>Sort By:</span>
          <select className="form-select py-1 px-3" style={{
          width: "120px",
          fontSize: "12.5px",
          height: "36px"
        }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="Newest">Newest</option>
            <option value="Oldest">Oldest</option>
            <option value="Name">Name</option>
          </select>
        </div>
      </div>

      {/* 3. Main Split View Layout */}
      <div className="team-layout-wrapper">
        
        {/* Left Side: Document Listing */}
        <div className="team-right-content">
          {sortedDocs.length > 0 ? <>
              {/* DESKTOP TABLE VIEW */}
              <div className="table-responsive bg-white rounded-3 border d-none d-md-block">
                <table className="table table-hover align-middle mb-0" style={{
              fontSize: "13px"
            }}>
                  <thead className="table-light text-muted" style={{
                fontSize: "11px",
                fontWeight: "800",
                textTransform: "uppercase"
              }}>
                    <tr>
                      <th>File Name</th>
                      <th>Category</th>
                      <th>Department</th>
                      <th>Uploaded By</th>
                      <th>Size</th>
                      <th>Last Modified</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedDocs.map(doc => <tr key={doc.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <i className={`bi ${getFileIcon(doc)}`} style={{
                        fontSize: "18px"
                      }}></i>
                            <strong className="text-dark">{doc.name}</strong>
                          </div>
                        </td>
                        <td><span className="text-muted">{doc.category}</span></td>
                        <td><span className="badge bg-light text-dark">{doc.department}</span></td>
                        <td><span className="text-muted">{doc.uploadedBy}</span></td>
                        <td><span className="text-muted">{doc.size}</span></td>
                        <td><span className="text-muted">{doc.lastModified}</span></td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(doc.status)}`}>{doc.status}</span>
                        </td>
                        <td className="text-end">
                          <div className="dropdown d-inline-block">
                            <button className="btn btn-sm btn-light border py-1 px-2 dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                              Options
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end" style={{
                        fontSize: "12.5px"
                      }}>
                              <li>
                                <button className="dropdown-item" type="button" onClick={() => alert(`Opening preview window for ${doc.name}...`)}>
                                  <i className="bi bi-eye"></i> View
                                </button>
                              </li>
                              {doc.type === "File" && <li>
                                  <button className="dropdown-item" type="button" onClick={() => alert(`Starting download for ${doc.name} (${doc.size})...`)}>
                                    <i className="bi bi-download"></i> Download
                                  </button>
                                </li>}
                              <li>
                                <button className="dropdown-item" type="button" onClick={() => {
                            setSelectedDoc(doc);
                            setRenameValue(doc.name.replace(doc.extension || "", ""));
                            setShowRenameModal(true);
                          }}>
                                  <i className="bi bi-pencil-square"></i> Rename
                                </button>
                              </li>
                              <li>
                                <button className="dropdown-item" type="button" onClick={() => {
                            setSelectedDoc(doc);
                            setMoveDeptValue(doc.department);
                            setShowMoveModal(true);
                          }}>
                                  <i className="bi bi-folder-symlink"></i> Move
                                </button>
                              </li>
                              <li><hr className="dropdown-divider" /></li>
                              <li>
                                <button className="dropdown-item text-danger" type="button" onClick={() => {
                            if (confirm(`Are you sure you want to delete ${doc.name}?`)) {
                              onDelete(doc.id);
                            }
                          }}>
                                  <i className="bi bi-trash"></i> Delete
                                </button>
                              </li>
                            </ul>
                          </div>
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>

              {/* MOBILE STACKED CARDS VIEW */}
              <div className="d-md-none d-flex flex-column gap-2">
                {sortedDocs.map(doc => <div key={doc.id} className="p-3 bg-white rounded-3 border">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <i className={`bi ${getFileIcon(doc)}`} style={{
                    fontSize: "18px"
                  }}></i>
                        <strong className="text-dark">{doc.name}</strong>
                      </div>
                      
                      {/* Actions dropdown */}
                      <div className="dropdown">
                        <button className="btn btn-sm btn-light border py-1 px-2 dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                          Options
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end" style={{
                    fontSize: "12.5px"
                  }}>
                          <li>
                            <button className="dropdown-item" type="button" onClick={() => alert(`Opening preview window for ${doc.name}...`)}>
                              <i className="bi bi-eye"></i> View
                            </button>
                          </li>
                          {doc.type === "File" && <li>
                              <button className="dropdown-item" type="button" onClick={() => alert(`Starting download for ${doc.name} (${doc.size})...`)}>
                                <i className="bi bi-download"></i> Download
                              </button>
                            </li>}
                          <li>
                            <button className="dropdown-item" type="button" onClick={() => {
                        setSelectedDoc(doc);
                        setRenameValue(doc.name.replace(doc.extension || "", ""));
                        setShowRenameModal(true);
                      }}>
                              <i className="bi bi-pencil-square"></i> Rename
                            </button>
                          </li>
                          <li>
                            <button className="dropdown-item" type="button" onClick={() => {
                        setSelectedDoc(doc);
                        setMoveDeptValue(doc.department);
                        setShowMoveModal(true);
                      }}>
                              <i className="bi bi-folder-symlink"></i> Move
                            </button>
                          </li>
                          <li><hr className="dropdown-divider" /></li>
                          <li>
                            <button className="dropdown-item text-danger" type="button" onClick={() => {
                        if (confirm(`Are you sure you want to delete ${doc.name}?`)) {
                          onDelete(doc.id);
                        }
                      }}>
                              <i className="bi bi-trash"></i> Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap gap-2 text-muted" style={{
                fontSize: "11.5px"
              }}>
                      <span>Category: <strong>{doc.category}</strong></span>
                      <span>•</span>
                      <span>Dept: <span className="badge bg-light text-dark">{doc.department}</span></span>
                      <span>•</span>
                      <span>Size: <strong>{doc.size}</strong></span>
                    </div>
                    <div className="mt-2 pt-2 border-top d-flex justify-content-between text-muted align-items-center" style={{
                fontSize: "11px"
              }}>
                      <span>By: {doc.uploadedBy}</span>
                      <span>Mod: {doc.lastModified}</span>
                      <span className={`badge ${getStatusBadgeClass(doc.status)}`}>{doc.status}</span>
                    </div>
                  </div>)}
              </div>
            </> : <div className="empty-state-card py-5">
              <i className="bi bi-folder2-open empty-state-icon" style={{
            fontSize: "52px"
          }}></i>
              <h4 style={{
            fontSize: "15px",
            fontWeight: "800",
            color: "var(--crm-dark)",
            margin: "0 0 8px 0"
          }}>No Documents Found</h4>
              <p className="text-muted mb-0" style={{
            fontSize: "12.5px"
          }}>
                There are currently no company documents.
              </p>
            </div>}
        </div>
      </div>

      {/* MODAL: Upload Document */}
      {showUploadModal && <div style={{
      position: "fixed",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: "rgba(15, 23, 42, 0.45)",
      backdropFilter: "blur(2px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1200
    }}>
          <div className="dashboard-card-flat" style={{
        width: "500px",
        maxWidth: "95%"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-file-earmark-arrow-up"></i> Upload Document</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => setShowUploadModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleUploadSubmit}>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Choose File</label>
                  <input type="file" onChange={e => {
                const file = e.target.files[0];
                if (file) {
                  const nameParts = file.name.split(".");
                  const ext = nameParts.length > 1 ? "." + nameParts.pop() : "";
                  const baseName = nameParts.join(".");
                  setUploadForm(prev => ({
                    ...prev,
                    name: baseName,
                    sizeVal: parseFloat((file.size / (1024 * 1024)).toFixed(2)),
                    extension: ext.replace(".", "").toUpperCase() || "PDF"
                  }));
                }
              }} required />
                </div>

                <div className="col-md-8 modal-form-group">
                  <label>Document Name (without extension)</label>
                  <input type="text" placeholder="Enter document name..." value={uploadForm.name} onChange={e => setUploadForm(prev => ({
                ...prev,
                name: e.target.value
              }))} required />
                </div>

                <div className="col-md-4 modal-form-group">
                  <label>File Type</label>
                  <select value={uploadForm.extension} onChange={e => setUploadForm(prev => ({
                ...prev,
                extension: e.target.value
              }))}>
                    <option value="PDF">PDF (.pdf)</option>
                    <option value="DOCX">Word (.docx)</option>
                    <option value="XLSX">Excel (.xlsx)</option>
                    <option value="CSV">CSV (.csv)</option>
                    <option value="PPT">PowerPoint (.ppt)</option>
                    <option value="PNG">PNG Image (.png)</option>
                    <option value="JPG">JPG Image (.jpg)</option>
                    <option value="ZIP">ZIP Archive (.zip)</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Category</label>
                  <select value={uploadForm.category} onChange={e => setUploadForm(prev => ({
                ...prev,
                category: e.target.value
              }))}>
                    <option value="Contract">Contract</option>
                    <option value="Proposal">Proposal</option>
                    <option value="Invoice">Invoice</option>
                    <option value="Internal">Internal Documentation</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Department</label>
                  <select value={uploadForm.department} onChange={e => setUploadForm(prev => ({
                ...prev,
                department: e.target.value
              }))}>
                    <option value="Sales">Sales</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Support">Support</option>
                    <option value="HR">HR</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows="3" placeholder="Short description about file context..." value={uploadForm.description} onChange={e => setUploadForm(prev => ({
                ...prev,
                description: e.target.value
              }))}></textarea>
                </div>

                <div className="col-12">
                  <label className="d-block mb-2" style={{
                fontSize: "11px",
                fontWeight: "750",
                textTransform: "uppercase",
                color: "#64748b"
              }}>Visibility</label>
                  <div className="d-flex gap-4">
                    {["Public", "Private", "Team Only"].map(vis => <div className="form-check" key={vis}>
                        <input className="form-check-input" type="radio" name="visRadio" id={`vis-${vis}`} checked={uploadForm.visibility === vis} onChange={() => setUploadForm(prev => ({
                    ...prev,
                    visibility: vis
                  }))} />
                        <label className="form-check-label" htmlFor={`vis-${vis}`} style={{
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>{vis}</label>
                      </div>)}
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowUploadModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Create Folder */}
      {showFolderModal && <div style={{
      position: "fixed",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: "rgba(15, 23, 42, 0.45)",
      backdropFilter: "blur(2px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1200
    }}>
          <div className="dashboard-card-flat" style={{
        width: "420px",
        maxWidth: "95%"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-folder-plus"></i> Create Folder</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => setShowFolderModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleFolderSubmit}>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Folder Name</label>
                  <input type="text" placeholder="Enter folder name..." value={folderForm.name} onChange={e => setFolderForm(prev => ({
                ...prev,
                name: e.target.value
              }))} required />
                </div>

                <div className="col-12 modal-form-group">
                  <label>Department</label>
                  <select value={folderForm.department} onChange={e => setFolderForm(prev => ({
                ...prev,
                department: e.target.value
              }))}>
                    <option value="Sales">Sales</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Support">Support</option>
                    <option value="HR">HR</option>
                  </select>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowFolderModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Rename */}
      {showRenameModal && selectedDoc && <div style={{
      position: "fixed",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: "rgba(15, 23, 42, 0.45)",
      backdropFilter: "blur(2px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1200
    }}>
          <div className="dashboard-card-flat" style={{
        width: "400px",
        maxWidth: "95%"
      }}>
            <div className="card-flat-title-bar">
              <h3>Rename Document</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => {
            setShowRenameModal(false);
            setSelectedDoc(null);
          }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleRenameSubmit}>
              <div className="modal-form-group mb-3">
                <label>New Name</label>
                <input type="text" value={renameValue} onChange={e => setRenameValue(e.target.value)} required />
                {selectedDoc.type === "File" && selectedDoc.extension && <span className="text-muted mt-1 d-block" style={{
              fontSize: "11px"
            }}>Extension {selectedDoc.extension} will be preserved automatically.</span>}
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => {
              setShowRenameModal(false);
              setSelectedDoc(null);
            }}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Rename
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Move */}
      {showMoveModal && selectedDoc && <div style={{
      position: "fixed",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: "rgba(15, 23, 42, 0.45)",
      backdropFilter: "blur(2px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1200
    }}>
          <div className="dashboard-card-flat" style={{
        width: "400px",
        maxWidth: "95%"
      }}>
            <div className="card-flat-title-bar">
              <h3>Move Department</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => {
            setShowMoveModal(false);
            setSelectedDoc(null);
          }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleMoveSubmit}>
              <div className="modal-form-group mb-3">
                <label>Move to Department</label>
                <select value={moveDeptValue} onChange={e => setMoveDeptValue(e.target.value)}>
                  <option value="Sales">Sales</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Support">Support</option>
                  <option value="HR">HR</option>
                </select>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => {
              setShowMoveModal(false);
              setSelectedDoc(null);
            }}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Move
                </button>
              </div>
            </form>
          </div>
        </div>}

    </div>;
};

// ----------------------------------------------------
// NEWS / ANNOUNCEMENTS PAGE
// ----------------------------------------------------

export default DocumentsPage;
