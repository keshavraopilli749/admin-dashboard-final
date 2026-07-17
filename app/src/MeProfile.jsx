import React, { useState, useEffect, useRef } from "react";

const AvatarRenderer = ({ profile, size }) => {
  if (profile && profile.avatar) {
    return <img src={profile.avatar} alt="Profile" style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }} />;
  }
  const initials = `${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}`.toUpperCase();
  return <div style={{ width: size, height: size, borderRadius: "50%", backgroundColor: "#e2e8f0", color: "var(--crm-primary)", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.4 }}>{initials}</div>;
};

// ----------------------------------------------------
// ME PROFILE PAGE COMPONENT (EDITABLE FORM)
// ----------------------------------------------------
const MeProfile = ({
  profile,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState({
    ...profile
  });
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState({
    text: "",
    type: "success"
  });

  // Delete account state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const handleTextChange = e => {
    const {
      name,
      value
    } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const handleFileChange = e => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          avatar: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };
  const handleRemovePhoto = () => {
    setFormData(prev => ({
      ...prev,
      avatar: null
    }));
  };
  const handleReset = () => {
    setFormData({
      ...profile
    });
  };
  const showToastMsg = (text, type = "success") => {
    setToastMsg({
      text,
      type
    });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };
  const handleSubmit = e => {
    e.preventDefault();
    onSave(formData);
    showToastMsg("Profile updated successfully!");
  };

  // ── Delete Account ──
  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const token = localStorage.getItem("crm_token");
      const API_BASE = import.meta.env.VITE_API_URL || "https://crms-1.onrender.com/api";
      const res = await fetch(`${API_BASE}/profile`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Clear all local auth data
        localStorage.removeItem("crm_token");
        localStorage.removeItem("crm_profile_v2");
        localStorage.removeItem("crm_events_v2");
        showToastMsg("Account deleted successfully.", "success");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      } else {
        setDeleteError(data.message || "Unable to delete account. Please try again.");
        setDeleteLoading(false);
      }
    } catch (err) {
      setDeleteError("Unable to delete account. Please try again.");
      setDeleteLoading(false);
    }
  };
  return <div className="dashboard-card-flat">
      {/* Toast Notification */}
      {showToast && <div style={{
      position: "fixed",
      top: "20px",
      right: "20px",
      background: toastMsg.type === "success" ? "#10b981" : "#ef4444",
      color: "white",
      padding: "12px 24px",
      borderRadius: "8px",
      fontWeight: "750",
      zIndex: 9999,
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    }}>
          <i className={`bi ${toastMsg.type === "success" ? "bi-check-circle-fill" : "bi-x-circle-fill"}`}></i>
          {toastMsg.text}
        </div>}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(15,23,42,0.55)",
      zIndex: 9998,
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
          <div style={{
        background: "#fff",
        borderRadius: "16px",
        padding: "32px 28px",
        maxWidth: "420px",
        width: "90%",
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)"
      }}>
            <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "12px"
        }}>
              <div style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            background: "#fee2e2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
                <i className="bi bi-trash3-fill" style={{
              color: "#ef4444",
              fontSize: "18px"
            }}></i>
              </div>
              <h4 style={{
            margin: 0,
            fontSize: "17px",
            fontWeight: "800",
            color: "#0f172a"
          }}>Delete Account</h4>
            </div>
            <p style={{
          fontSize: "14px",
          color: "#475569",
          marginBottom: "6px"
        }}>
              Are you sure you want to permanently delete your account?
            </p>
            <p style={{
          fontSize: "13px",
          color: "#ef4444",
          fontWeight: "600",
          marginBottom: "20px"
        }}>
              This action cannot be undone.
            </p>
            {deleteError && <div style={{
          background: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          padding: "10px 14px",
          fontSize: "13px",
          color: "#dc2626",
          marginBottom: "16px"
        }}>
                {deleteError}
              </div>}
            <div style={{
          display: "flex",
          gap: "10px",
          justifyContent: "flex-end"
        }}>
              <button type="button" className="btn-profile-secondary" style={{
            padding: "9px 22px"
          }} onClick={() => {
            setShowDeleteModal(false);
            setDeleteError("");
          }} disabled={deleteLoading}>
                Cancel
              </button>
              <button type="button" style={{
            padding: "9px 22px",
            background: deleteLoading ? "#fca5a5" : "#ef4444",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: "700",
            fontSize: "13px",
            cursor: deleteLoading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: "7px"
          }} onClick={handleDeleteAccount} disabled={deleteLoading}>
                {deleteLoading && <span style={{
              width: "14px",
              height: "14px",
              border: "2px solid rgba(255,255,255,0.4)",
              borderTopColor: "#fff",
              borderRadius: "50%",
              display: "inline-block",
              animation: "spin 0.7s linear infinite"
            }} />}
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>}

      <div className="card-flat-title-bar">
        <h3><i className="bi bi-person-gear"></i> My Profile</h3>
        <span className="text-muted" style={{
        fontSize: "12px",
        fontWeight: "700"
      }}>Manage your personal details</span>
      </div>

      {(!profile.firstName || profile.firstName.trim() === "") && <div className="alert alert-info border-0 rounded-3 mb-4 d-flex align-items-center gap-2" style={{
      background: "#eff6ff",
      color: "#2563eb",
      padding: "16px"
    }}>
          <i className="bi bi-info-circle-fill" style={{
        fontSize: "18px"
      }}></i>
          <span style={{
        fontSize: "13px",
        fontWeight: "700"
      }}>Complete your profile to personalize your CRM workspace.</span>
        </div>}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .readonly-clean {
          background: #ffffff !important;
          color: inherit !important;
          cursor: default;
          opacity: 1 !important;
        }
      `}</style>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">

          {/* Profile Photo Upload Panel */}
          <div className="col-12">
            <div className="p-3 border rounded-3 bg-light text-center d-flex flex-column align-items-center gap-3">
              <h5 className="mb-0 text-muted" style={{
              fontSize: "12.5px",
              fontWeight: "755",
              textTransform: "uppercase"
            }}>Profile Photo</h5>
              <AvatarRenderer profile={formData} size={100} />
              <div className="d-flex gap-2">
                <label className="btn-profile-primary" style={{
                cursor: "pointer",
                fontSize: "12px",
                padding: "6px 16px"
              }}>
                  Upload Image
                  <input type="file" accept="image/png, image/jpeg, image/jpg" style={{
                  display: "none"
                }} onChange={handleFileChange} />
                </label>
                {formData.avatar && <button type="button" className="btn-profile-secondary" style={{
                fontSize: "12px",
                padding: "6px 16px"
              }} onClick={handleRemovePhoto}>
                    Remove
                  </button>}
              </div>
              <p className="text-muted mb-0" style={{
              fontSize: "10px"
            }}>Accepted formats: JPG, JPEG, PNG</p>
            </div>
          </div>

          {/* 1. Personal Information */}
          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{
              fontSize: "14px",
              fontWeight: "800",
              color: "var(--crm-primary)"
            }}>Personal Information</h4>
              <div className="row g-3">
                <div className="col-md-4 modal-form-group">
                  <label>First Name</label>
                  <input type="text" name="firstName" value={formData.firstName || ""} onChange={handleTextChange} required />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName || ""} onChange={handleTextChange} required />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Display Name</label>
                  <input type="text" name="displayName" value={formData.displayName || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Date of Birth</label>
                  <input type="date" name="dob" value={formData.dob || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender || ""} onChange={handleTextChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Nationality</label>
                  <input type="text" name="nationality" value={formData.nationality || ""} onChange={handleTextChange} />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Contact Information */}
          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{
              fontSize: "14px",
              fontWeight: "800",
              color: "var(--crm-primary)"
            }}>Contact Information</h4>
              <div className="row g-3">
                <div className="col-md-6 modal-form-group">
                  <label>Personal Email</label>
                  <input type="email" name="personalEmail" value={formData.personalEmail || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Official Email</label>
                  <input type="email" name="officialEmail" value={formData.officialEmail || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Primary Phone</label>
                  <input type="text" name="phoneNumber" value={formData.phoneNumber || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Alternate Phone</label>
                  <input type="text" name="alternatePhone" value={formData.alternatePhone || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Emergency Contact</label>
                  <input type="text" name="emergencyContact" value={formData.emergencyContact || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Emergency Phone</label>
                  <input type="text" name="emergencyPhone" value={formData.emergencyPhone || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-12 modal-form-group">
                  <label>Address</label>
                  <input type="text" name="address" value={formData.address || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>City</label>
                  <input type="text" name="city" value={formData.city || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>State</label>
                  <input type="text" name="state" value={formData.state || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>Country</label>
                  <input type="text" name="country" value={formData.country || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>Zip Code</label>
                  <input type="text" name="zipCode" value={formData.zipCode || ""} onChange={handleTextChange} />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Work Information */}
          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{
              fontSize: "14px",
              fontWeight: "800",
              color: "var(--crm-primary)"
            }}>Work Information</h4>
              <div className="row g-3">
                {/* Read-only fields — clean white, no disabled look */}
                <div className="col-md-4 modal-form-group">
                  <label>Employee ID</label>
                  <input type="text" value={formData.employeeId || ""} className="readonly-clean" readOnly />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Joining Date</label>
                  <input type="text" value={formData.joiningDate || ""} className="readonly-clean" readOnly />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Company</label>
                  <input type="text" value={formData.company || ""} className="readonly-clean" readOnly />
                </div>
                {/* Editable work fields */}
                <div className="col-md-4 modal-form-group">
                  <label>Department</label>
                  <input type="text" name="department" value={formData.department || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Designation</label>
                  <input type="text" name="designation" value={formData.designation || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Reporting Manager</label>
                  <input type="text" name="reportingManager" value={formData.reportingManager || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Office Location</label>
                  <select name="officeLocation" value={formData.officeLocation || "Remote"} onChange={handleTextChange}>
                    <option value="Remote">Remote</option>
                    <option value="Head Office">Head Office</option>
                    <option value="Branch Office">Branch Office</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Employment Type</label>
                  <select name="employmentType" value={formData.employmentType || "Internship"} onChange={handleTextChange}>
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Employment Status</label>
                  <select name="employmentStatus" value={formData.employmentStatus || "Active"} onChange={handleTextChange}>
                    <option value="Active">Active</option>
                    <option value="Probation">Probation</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Professional Information */}
          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{
              fontSize: "14px",
              fontWeight: "800",
              color: "var(--crm-primary)"
            }}>Professional Information</h4>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Short Bio</label>
                  <textarea name="bio" rows={2} value={formData.bio || ""} onChange={handleTextChange}></textarea>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Skills</label>
                  <input type="text" name="skills" value={formData.skills || ""} onChange={handleTextChange} placeholder="React, Node.js, etc." />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Experience</label>
                  <input type="text" name="experience" value={formData.experience || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Languages Known</label>
                  <input type="text" name="languagesKnown" value={formData.languagesKnown || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>LinkedIn URL</label>
                  <input type="text" name="linkedin" value={formData.linkedin || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>GitHub URL</label>
                  <input type="text" name="github" value={formData.github || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>Portfolio URL</label>
                  <input type="text" name="portfolio" value={formData.portfolio || ""} onChange={handleTextChange} />
                </div>
                <div className="col-md-3 modal-form-group">
                  <label>Website URL</label>
                  <input type="text" name="website" value={formData.website || ""} onChange={handleTextChange} />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons — Cancel | Reset | Delete Account | Save Changes */}
          <div className="col-12 d-flex justify-content-end gap-3 mt-4 flex-wrap">
            <button type="button" className="btn-profile-secondary" style={{
            padding: "10px 24px"
          }} onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="btn-profile-secondary" style={{
            padding: "10px 24px"
          }} onClick={handleReset}>
              Reset
            </button>
            <button type="button" style={{
            padding: "10px 24px",
            background: "#ef4444",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: "700",
            fontSize: "13px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }} onClick={() => setShowDeleteModal(true)}>
              <i className="bi bi-trash3"></i>
              Delete Account
            </button>
            <button type="submit" className="btn-profile-primary" style={{
            padding: "10px 30px"
          }}>
              Save Changes
            </button>
          </div>

        </div>
      </form>
    </div>;
};

// SYSTEM SETTINGS COMPONENT
// ----------------------------------------------------

export default MeProfile;
