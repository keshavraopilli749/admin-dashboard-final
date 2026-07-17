import React, { useState, useEffect, useRef } from "react";

// ----------------------------------------------------
// CRM TEAM MANAGEMENT COMPONENT (WITH CRUD & SIDE DRAWER)
// ----------------------------------------------------
const TeamPage = ({
  teamMembers,
  onAddMember,
  onUpdateMember,
  onDeleteMember
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Selection states
  const [selectedMember, setSelectedMember] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);

  // Form States (Create)
  const [newMemberForm, setNewMemberForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    employeeId: "",
    department: "Sales",
    designation: "",
    role: "Employee",
    manager: "",
    officeLocation: "Remote",
    joiningDate: "2026-07-14",
    status: "Online",
    profileImage: ""
  });

  // Form States (Edit)
  const [editMemberForm, setEditMemberForm] = useState({
    id: null,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    employeeId: "",
    department: "",
    designation: "",
    role: "Employee",
    manager: "",
    officeLocation: "Remote",
    joiningDate: "",
    status: "Online",
    profileImage: ""
  });

  // Photo Upload Handler
  const handlePhotoUpload = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isEdit) {
          setEditMemberForm(prev => ({
            ...prev,
            profileImage: reader.result
          }));
        } else {
          setNewMemberForm(prev => ({
            ...prev,
            profileImage: reader.result
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };
  const handleCreateSubmit = e => {
    e.preventDefault();
    if (!newMemberForm.firstName.trim() || !newMemberForm.lastName.trim()) return;
    onAddMember({
      ...newMemberForm,
      id: Date.now().toString()
    });
    // Reset Form
    setNewMemberForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      employeeId: "",
      department: "Sales",
      designation: "",
      role: "Employee",
      manager: "",
      officeLocation: "Remote",
      joiningDate: "2026-07-14",
      status: "Online",
      profileImage: ""
    });
    setShowAddModal(false);
  };
  const handleEditSubmit = e => {
    e.preventDefault();
    if (!editMemberForm.firstName.trim() || !editMemberForm.lastName.trim()) return;
    onUpdateMember(editMemberForm);
    setSelectedMember(editMemberForm);
    setShowEditModal(false);
    setShowDetailsDrawer(true);
  };

  // Stats Calculations
  const totalEmployees = (teamMembers || []).length;
  const uniqueDepts = Array.from(new Set((teamMembers || []).map(m => m.department).filter(Boolean)));
  const totalDepartments = uniqueDepts.length;
  const totalManagers = (teamMembers || []).filter(m => m.role === "Manager").length;
  const totalOnline = (teamMembers || []).filter(m => m.status === "Online").length;

  // Department counts helper
  const getDeptEmployeeCount = deptName => {
    return (teamMembers || []).filter(m => m.department === deptName).length;
  };

  // Filters logic
  const filteredMembers = (teamMembers || []).filter(m => {
    const fullName = `${m.firstName || ""} ${m.lastName || ""}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || (m.designation || "").toLowerCase().includes(searchQuery.toLowerCase()) || (m.employeeId || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === "All" || m.department === deptFilter;
    const matchesRole = roleFilter === "All" || m.role === roleFilter;
    const matchesStatus = statusFilter === "All" || m.status === statusFilter;
    return matchesSearch && matchesDept && matchesRole && matchesStatus;
  });
  const getStatusColor = status => {
    if (status === "Online") return "#10b981"; // Green
    if (status === "Away") return "#eab308"; // Yellow
    return "#64748b"; // Gray
  };
  return <div className="dashboard-card-flat">
      
      {/* 1. Header */}
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="mb-0" style={{
        fontSize: "16px",
        fontWeight: "800",
        textTransform: "uppercase",
        color: "var(--crm-dark)",
        letterSpacing: "0.02em"
      }}>
          Team Management
        </h3>
      </div>

      {/* 2. Team Overview Stats */}
      <div className="row g-3 mb-4">
        {[{
        label: "Total Employees",
        val: totalEmployees,
        icon: "bi-people",
        color: "var(--crm-primary)"
      }, {
        label: "Departments",
        val: totalDepartments,
        icon: "bi-building",
        color: "#a855f7"
      }, {
        label: "Managers",
        val: totalManagers,
        icon: "bi-person-badge",
        color: "#f97316"
      }, {
        label: "Online",
        val: totalOnline,
        icon: "bi-wifi",
        color: "#10b981"
      }].map((stat, idx) => <div className="col-6 col-md-3" key={idx}>
            <div className="p-3 border rounded-3 bg-light text-center h-100 d-flex flex-column justify-content-center">
              <span className="text-muted d-block mb-1" style={{
            fontSize: "10.5px",
            fontWeight: "755",
            textTransform: "uppercase"
          }}>
                {stat.label}
              </span>
              <div className="d-flex align-items-center justify-content-center gap-2">
                <i className={`bi ${stat.icon}`} style={{
              color: stat.color,
              fontSize: "18px"
            }}></i>
                <strong style={{
              fontSize: "20px",
              color: "var(--crm-dark)"
            }}>{stat.val}</strong>
              </div>
            </div>
          </div>)}
      </div>

      <hr />

      {/* 3. Main Split View Wrapper */}
      <div className="team-layout-wrapper">
        
        {/* Left Column: Departments Filter Panel */}
        <div className="team-left-sidebar d-none d-md-flex flex-column gap-2">
          <h4 style={{
          fontSize: "12px",
          fontWeight: "800",
          textTransform: "uppercase",
          color: "#475569",
          letterSpacing: "0.02em",
          marginBottom: "4px"
        }}>
            Departments
          </h4>
          {[{
          name: "All",
          count: totalEmployees
        }, {
          name: "Sales",
          count: getDeptEmployeeCount("Sales")
        }, {
          name: "Engineering",
          count: getDeptEmployeeCount("Engineering")
        }, {
          name: "Marketing",
          count: getDeptEmployeeCount("Marketing")
        }, {
          name: "Support",
          count: getDeptEmployeeCount("Support")
        }, {
          name: "HR",
          count: getDeptEmployeeCount("HR")
        }].map(d => <div key={d.name} className={`team-dept-card ${deptFilter === d.name ? "active" : ""}`} onClick={() => setDeptFilter(d.name)}>
              <div className="team-dept-name">{d.name}</div>
              <div className="team-dept-count">{d.count} Employees</div>
            </div>)}
        </div>

        {/* Right Column: Members Listing */}
        <div className="team-right-content">
          <h4 style={{
          fontSize: "12px",
          fontWeight: "800",
          textTransform: "uppercase",
          color: "#475569",
          letterSpacing: "0.02em",
          marginBottom: "4px"
        }}>
            Team Members
          </h4>
          
          {filteredMembers.length > 0 ? <div className="team-grid-container">
              {filteredMembers.map(member => {
            const initials = `${member.firstName?.[0] || ""}${member.lastName?.[0] || ""}`.toUpperCase();
            return <div className="team-member-card" key={member.id}>
                    {member.profileImage ? <img src={member.profileImage} alt="Profile" className="member-card-photo" /> : <div className="member-card-initials">{initials || "U"}</div>}
                    <h5 className="member-card-name">{member.firstName} {member.lastName}</h5>
                    <span className="member-card-designation">{member.designation}</span>
                    <span className="member-card-dept">{member.department}</span>

                    <div className="member-card-meta">
                      <span>ID: <strong>{member.employeeId || "None"}</strong></span>
                      <span>Email: <strong>{member.email}</strong></span>
                      <span>Phone: <strong>{member.phone}</strong></span>
                    </div>

                    <div className={`member-status-indicator ${member.status.toLowerCase()}`}>
                      <span style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: getStatusColor(member.status),
                  display: "inline-block"
                }}></span>
                      {member.status}
                    </div>

                    <button className="profile-view-link mt-2" onClick={() => {
                setSelectedMember(member);
                setShowDetailsDrawer(true);
              }}>
                      View Profile →
                    </button>
                  </div>;
          })}
            </div> : <div className="empty-state-card py-5">
              <i className="bi bi-people empty-state-icon" style={{
            fontSize: "52px"
          }}></i>
              <h4 style={{
            fontSize: "15px",
            fontWeight: "800",
            color: "var(--crm-dark)",
            margin: "0 0 8px 0"
          }}>No Team Members Found</h4>
              <p className="text-muted mb-0" style={{
            fontSize: "12.5px"
          }}>
                No employees have been added yet.
              </p>
            </div>}
        </div>

      </div>

      {/* MODAL: Add Team Member */}
      {showAddModal && <div style={{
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
        width: "550px",
        maxWidth: "95%",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-person-plus"></i> Add Team Member</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => setShowAddModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="row g-3">
                <div className="col-md-6 modal-form-group">
                  <label>First Name</label>
                  <input type="text" placeholder="Enter first name..." value={newMemberForm.firstName} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                firstName: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Last Name</label>
                  <input type="text" placeholder="Enter last name..." value={newMemberForm.lastName} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                lastName: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Official Email</label>
                  <input type="email" placeholder="Enter official email..." value={newMemberForm.email} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                email: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Phone Number</label>
                  <input type="text" placeholder="e.g. +91 98765 43210" value={newMemberForm.phone} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                phone: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Employee ID</label>
                  <input type="text" placeholder="e.g. SH100332" value={newMemberForm.employeeId} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                employeeId: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Department</label>
                  <select value={newMemberForm.department} onChange={e => setNewMemberForm(prev => ({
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

                <div className="col-md-6 modal-form-group">
                  <label>Designation</label>
                  <input type="text" placeholder="e.g. Sales Executive, Developer" value={newMemberForm.designation} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                designation: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Role</label>
                  <select value={newMemberForm.role} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                role: e.target.value
              }))}>
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Manager</label>
                  <input type="text" placeholder="e.g. Lakshman Janjanam" value={newMemberForm.manager} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                manager: e.target.value
              }))} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Office Location</label>
                  <input type="text" placeholder="e.g. Remote, Hyderabad" value={newMemberForm.officeLocation} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                officeLocation: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Joining Date</label>
                  <input type="date" value={newMemberForm.joiningDate} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                joiningDate: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Employment Status</label>
                  <select value={newMemberForm.status} onChange={e => setNewMemberForm(prev => ({
                ...prev,
                status: e.target.value
              }))}>
                    <option value="Online">Online</option>
                    <option value="Away">Away</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Profile Photo</label>
                  <input type="file" accept="image/*" onChange={e => handlePhotoUpload(e, false)} />
                  {newMemberForm.profileImage && <img src={newMemberForm.profileImage} alt="Preview" style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                marginTop: "10px",
                objectFit: "cover"
              }} />}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Edit Team Member */}
      {showEditModal && selectedMember && <div style={{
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
        width: "550px",
        maxWidth: "95%",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-pencil-square"></i> Edit Team Member</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => {
            setShowEditModal(false);
            setShowDetailsDrawer(true);
          }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="row g-3">
                <div className="col-md-6 modal-form-group">
                  <label>First Name</label>
                  <input type="text" value={editMemberForm.firstName} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                firstName: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Last Name</label>
                  <input type="text" value={editMemberForm.lastName} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                lastName: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Official Email</label>
                  <input type="email" value={editMemberForm.email} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                email: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Phone Number</label>
                  <input type="text" value={editMemberForm.phone} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                phone: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Employee ID</label>
                  <input type="text" value={editMemberForm.employeeId} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                employeeId: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Department</label>
                  <select value={editMemberForm.department} onChange={e => setEditMemberForm(prev => ({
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

                <div className="col-md-6 modal-form-group">
                  <label>Designation</label>
                  <input type="text" value={editMemberForm.designation} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                designation: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Role</label>
                  <select value={editMemberForm.role} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                role: e.target.value
              }))}>
                    <option value="Employee">Employee</option>
                    <option value="Manager">Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Manager</label>
                  <input type="text" value={editMemberForm.manager} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                manager: e.target.value
              }))} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Office Location</label>
                  <input type="text" value={editMemberForm.officeLocation} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                officeLocation: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Joining Date</label>
                  <input type="date" value={editMemberForm.joiningDate} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                joiningDate: e.target.value
              }))} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Employment Status</label>
                  <select value={editMemberForm.status} onChange={e => setEditMemberForm(prev => ({
                ...prev,
                status: e.target.value
              }))}>
                    <option value="Online">Online</option>
                    <option value="Away">Away</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Profile Photo</label>
                  <input type="file" accept="image/*" onChange={e => handlePhotoUpload(e, true)} />
                  {editMemberForm.profileImage && <img src={editMemberForm.profileImage} alt="Preview" style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                marginTop: "10px",
                objectFit: "cover"
              }} />}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => {
              setShowEditModal(false);
              setShowDetailsDrawer(true);
            }}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* Team Member Profile Details Side panel / Drawer */}
      {showDetailsDrawer && selectedMember && <>
          {/* Overlay mask */}
          <div style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        background: "rgba(15, 23, 42, 0.15)",
        zIndex: 1099
      }} onClick={() => setShowDetailsDrawer(false)}></div>
          <div style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: "440px",
        maxWidth: "100%",
        background: "var(--crm-card)",
        boxShadow: "-4px 0 24px rgba(15, 23, 42, 0.15)",
        zIndex: 1100,
        display: "flex",
        flexDirection: "column",
        padding: "24px",
        height: "100vh"
      }}>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
              <h3 className="mb-0" style={{
            fontSize: "14px",
            fontWeight: "800",
            color: "var(--crm-dark)",
            textTransform: "uppercase"
          }}>Employee Profile</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => setShowDetailsDrawer(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {/* Details Body */}
            <div className="d-flex flex-column gap-3 flex-grow-1 overflow-y-auto" style={{
          paddingRight: "4px"
        }}>
              <div className="text-center pb-3 border-bottom">
                {selectedMember.profileImage ? <img src={selectedMember.profileImage} alt="Profile" className="member-card-photo" style={{
              width: "90px",
              height: "90px"
            }} /> : <div className="member-card-initials mx-auto" style={{
              width: "90px",
              height: "90px",
              fontSize: "32px"
            }}>
                    {`${selectedMember.firstName?.[0] || ""}${selectedMember.lastName?.[0] || ""}`.toUpperCase()}
                  </div>}
                <h4 style={{
              fontSize: "16px",
              fontWeight: "800",
              margin: "10px 0 2px 0"
            }}>{selectedMember.firstName} {selectedMember.lastName}</h4>
                <span className="badge bg-primary-subtle text-primary" style={{
              fontSize: "11px",
              fontWeight: "700"
            }}>{selectedMember.designation}</span>
              </div>

              <div className="row g-3" style={{
            fontSize: "12.5px"
          }}>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>EMPLOYEE ID</span>
                  <strong>{selectedMember.employeeId || "None"}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>DEPARTMENT</span>
                  <strong>{selectedMember.department}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>JOINING DATE</span>
                  <strong>{selectedMember.joiningDate}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>OFFICE LOCATION</span>
                  <strong>{selectedMember.officeLocation || "Remote"}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>REPORTING MANAGER</span>
                  <strong>{selectedMember.manager || "Not assigned"}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>ROLE</span>
                  <strong>{selectedMember.role}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>OFFICIAL EMAIL</span>
                  <strong>{selectedMember.email}</strong>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>PHONE NUMBER</span>
                  <strong>{selectedMember.phone}</strong>
                </div>
              </div>

              <hr />

              <div style={{
            fontSize: "12.5px"
          }}>
                <span className="text-muted d-block mb-1" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>ACTIVE PROJECTS</span>
                <strong>CRM Custom Implementation</strong>
              </div>

              <div style={{
            fontSize: "12.5px"
          }}>
                <span className="text-muted d-block mb-1" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>CURRENT TASKS</span>
                <div className="d-flex flex-column gap-1">
                  <span className="text-muted"><i className="bi bi-dot"></i> Follow up Amazon pitch</span>
                  <span className="text-muted"><i className="bi bi-dot"></i> Draft contract parameters</span>
                </div>
              </div>

              <div style={{
            fontSize: "12.5px"
          }}>
                <span className="text-muted d-block mb-1" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>PERFORMANCE STATUS</span>
                <span className="badge bg-success" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>Excellent</span>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="d-flex flex-column gap-2 border-top pt-3 mt-3">
              <button type="button" className="btn-profile-primary w-100" onClick={() => alert(`Opening collaboration messaging panel with ${selectedMember.firstName}...`)}>
                <i className="bi bi-chat-left-dots"></i> Message
              </button>
              <button type="button" className="btn-profile-secondary w-100" onClick={() => alert(`Redirecting to tasks creator to assign task to ${selectedMember.firstName}...`)}>
                <i className="bi bi-plus-check"></i> Assign Task
              </button>
              <div className="d-flex gap-2">
                <button type="button" className="btn-profile-secondary flex-grow-1" onClick={() => {
              setEditMemberForm({
                ...selectedMember
              });
              setShowDetailsDrawer(false);
              setShowEditModal(true);
            }}>
                  Edit
                </button>
                <button type="button" className="btn-profile-secondary text-danger flex-grow-1" onClick={() => {
              if (confirm(`Remove ${selectedMember.firstName} ${selectedMember.lastName} from team?`)) {
                onDeleteMember(selectedMember.id);
                setShowDetailsDrawer(false);
                setSelectedMember(null);
              }
            }}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </>}

    </div>;
};

// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------

// ----------------------------------------------------
// CRM NOTIFICATIONS PAGE COMPONENT
// ----------------------------------------------------

export default TeamPage;
