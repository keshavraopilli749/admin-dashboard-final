import React, { useState, useEffect } from "react";
import AdminCalendarPage from "./AdminCalendarPage";
import AdminDocumentsPage from "./AdminDocumentsPage";
import AdminNotificationsPage from "./AdminNotificationsPage";
import AdminSettingsPage from "./AdminSettingsPage";

// ─── Shared localStorage key for news (read by Employee Dashboard too) ───
const ADMIN_NEWS_KEY = "crm_admin_news_v1";

// Helper: dispatch custom event so Employee Dashboard reacts in the same tab
const dispatchNewsUpdate = () => window.dispatchEvent(new Event("crm_news_updated"));

// ─── Persist news and notify ───
const saveNews = (items) => {
  localStorage.setItem(ADMIN_NEWS_KEY, JSON.stringify(items));
  dispatchNewsUpdate();
};

// ----------------------------------------------------
// Admin Default Profile Data
// ----------------------------------------------------
const defaultAdminProfile = {
  firstName: "",
  lastName: "",
  displayName: "",
  adminId: "ADM100001",
  company: "",
  officeLocation: "",
  officialEmail: "",
  phoneNumber: "",
  adminStatus: "Active",
  designation: "",
  department: "",
  joiningDate: "",
  employmentType: "",
  reportingManager: "",
  personalEmail: "",
  alternatePhone: "",
  emergencyContact: "",
  emergencyPhone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",
  dob: "",
  gender: "",
  nationality: "",
  bio: "",
  skills: "",
  experience: "",
  languagesKnown: "",
  linkedin: "",
  github: "",
  portfolio: "",
  website: "",
  avatar: "",
};

// ----------------------------------------------------
// Helper: Avatar Renderer
// ----------------------------------------------------
const AvatarRenderer = ({ profile, size }) => {
  if (profile && profile.avatar) {
    return (
      <img
        src={profile.avatar}
        alt="Profile"
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }}
      />
    );
  }
  const initials =
    `${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}`.toUpperCase();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "linear-gradient(135deg, #2563eb, #60a5fa)",
        color: "#ffffff",
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size > 60 ? "24px" : "12px",
      }}
    >
      {initials || "A"}
    </div>
  );
};

// ----------------------------------------------------
// SIDEBAR MENU
// ----------------------------------------------------
const Sidebar = ({ activeMenu, setActiveMenu, onLogout, setMobileActive }) => {
  const menuItems = [
    { key: "dashboard",     label: "Dashboard",    icon: "bi-speedometer2" },
    { key: "me",            label: "Me",            icon: "bi-person" },
    { key: "news",          label: "News",          icon: "bi-newspaper" },
    { key: "tasks",         label: "Tasks",         icon: "bi-check2-square" },
    { key: "calendar",      label: "Calendar",      icon: "bi-calendar-event" },
    { key: "documents",     label: "Documents",     icon: "bi-file-earmark-text" },
    { key: "notifications", label: "Notifications", icon: "bi-bell" },
    { key: "settings",      label: "Settings",      icon: "bi-gear" },
  ];

  return (
    <aside className="crm-sidebar-menu">
      <ul className="sidebar-links-stack">
        {menuItems.map((item) => (
          <li className={activeMenu === item.key ? "active" : ""} key={item.key}>
            <button
              title={item.label}
              onClick={() => { setActiveMenu(item.key); setMobileActive(false); }}
            >
              <i className={`bi ${item.icon}`}></i>
              <span className="sidebar-nav-label">{item.label}</span>
            </button>
          </li>
        ))}
        <li className="sidebar-logout-item">
          <button title="Logout" onClick={onLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span className="sidebar-nav-label">Logout</span>
          </button>
        </li>
      </ul>
    </aside>
  );
};

// ----------------------------------------------------
// ADMIN NEWS PAGE — CRUD control panel
// ----------------------------------------------------
const AdminNewsPage = ({ adminName }) => {
  const [news, setNews] = useState(() => {
    try { return JSON.parse(localStorage.getItem(ADMIN_NEWS_KEY) || "[]"); }
    catch { return []; }
  });

  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ title: "", message: "", status: "Draft" });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const persist = (items) => {
    setNews(items);
    saveNews(items);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ title: "", message: "", status: "Draft" });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ title: item.title, message: item.message, status: item.status });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editItem) {
      const updated = news.map((n) =>
        n.id === editItem.id ? { ...n, ...form } : n
      );
      persist(updated);
      showToast("Announcement updated.");
    } else {
      const newItem = {
        id: Date.now(),
        title: form.title,
        message: form.message,
        status: form.status,
        date: new Date().toISOString(),
        createdBy: adminName || "Admin",
      };
      const updated = [newItem, ...news];
      persist(updated);
      showToast("Announcement created.");
    }
    setShowModal(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = news.filter((n) => n.id !== deleteTarget.id);
    persist(updated);
    setDeleteTarget(null);
    showToast("Announcement deleted.", "error");
  };

  const handleTogglePublish = (id) => {
    const updated = news.map((n) =>
      n.id === id
        ? { ...n, status: n.status === "Published" ? "Draft" : "Published" }
        : n
    );
    persist(updated);
    const item = updated.find((n) => n.id === id);
    showToast(`Announcement ${item.status === "Published" ? "published" : "moved to Draft"}.`);
  };

  const formatDate = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const statusBadge = (status) =>
    status === "Published"
      ? { bg: "#ecfdf5", color: "#059669" }
      : { bg: "#f1f5f9", color: "#64748b" };

  return (
    <div className="dashboard-card-flat">
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: "20px", right: "20px",
          background: toast.type === "error" ? "#ef4444" : "#10b981",
          color: "#fff", padding: "12px 24px", borderRadius: "8px",
          fontWeight: "750", zIndex: 9999,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          display: "flex", alignItems: "center", gap: "8px",
        }}>
          <i className={`bi ${toast.type === "error" ? "bi-trash3" : "bi-check-circle-fill"}`}></i>
          {toast.msg}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "32px 28px", maxWidth: "400px", width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="bi bi-trash3-fill" style={{ color: "#ef4444", fontSize: "18px" }}></i>
              </div>
              <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "800", color: "#0f172a" }}>Delete Announcement</h4>
            </div>
            <p style={{ fontSize: "13.5px", color: "#475569", marginBottom: "6px" }}>
              Are you sure you want to delete <strong>"{deleteTarget.title}"</strong>?
            </p>
            <p style={{ fontSize: "13px", color: "#ef4444", fontWeight: "600", marginBottom: "20px" }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button className="btn-profile-secondary" style={{ padding: "9px 22px" }} onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button onClick={handleDelete} style={{ padding: "9px 22px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700", fontSize: "13px", cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="dashboard-card-flat" style={{ width: "540px", maxWidth: "95%", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="card-flat-title-bar">
              <h3><i className={`bi ${editItem ? "bi-pencil-square" : "bi-plus-circle"}`}></i> {editItem ? "Edit Announcement" : "Create Announcement"}</h3>
              <button type="button" onClick={() => setShowModal(false)} style={{ border: "none", background: "transparent", cursor: "pointer", fontSize: "16px", color: "#64748b" }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    placeholder="Enter announcement title..."
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-12 modal-form-group">
                  <label>Message / Description</label>
                  <textarea
                    rows={5}
                    placeholder="Write the full announcement here..."
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    required
                  ></textarea>
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-profile-primary">
                  {editItem ? "Save Changes" : "Create Announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom flex-wrap gap-3">
        <div>
          <h3 style={{ fontSize: "20px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            NEWS
          </h3>
          <p className="text-muted mb-0" style={{ fontSize: "12.5px" }}>
            Manage company announcements visible to all employees.
          </p>
        </div>
        <button className="btn-profile-primary" onClick={openCreate} style={{ padding: "10px 22px", flexShrink: 0 }}>
          <i className="bi bi-plus-lg"></i> Create News
        </button>
      </div>

      {/* Stats Bar */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
        {[
          { label: "Total",     value: news.length,                                   bg: "#f8fafc",  color: "#475569" },
          { label: "Published", value: news.filter((n) => n.status === "Published").length, bg: "#ecfdf5", color: "#059669" },
          { label: "Draft",     value: news.filter((n) => n.status === "Draft").length,      bg: "#fef3c7", color: "#d97706" },
        ].map(({ label, value, bg, color }) => (
          <div key={label} style={{ background: bg, border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 18px", display: "flex", flexDirection: "column", gap: "2px" }}>
            <span style={{ fontSize: "20px", fontWeight: "800", color }}>{value}</span>
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {news.length === 0 && (
        <div className="empty-state-card py-5">
          <i className="bi bi-newspaper empty-state-icon"></i>
          <h4 style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 6px" }}>No Announcements Yet</h4>
          <p className="text-muted" style={{ fontSize: "12.5px", maxWidth: "360px", textAlign: "center" }}>
            Create a news announcement to display updates to employees.
          </p>
          <button className="btn-profile-primary" onClick={openCreate} style={{ marginTop: "8px" }}>
            <i className="bi bi-plus-lg"></i> Create News
          </button>
        </div>
      )}

      {/* News Feed */}
      {news.length > 0 && (
        <div className="d-flex flex-column gap-3">
          {news.map((item) => {
            const badge = statusBadge(item.status);
            return (
              <div
                key={item.id}
                style={{
                  background: "#ffffff",
                  border: "1px solid #eef0f6",
                  borderRadius: "14px",
                  padding: "20px 22px",
                  boxShadow: "0 1px 5px rgba(15,23,42,0.05)",
                }}
              >
                {/* Row: status badge + actions */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Status + Date */}
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                      <span style={{ background: badge.bg, color: badge.color, fontSize: "10px", fontWeight: "750", padding: "3px 10px", borderRadius: "20px" }}>
                        {item.status}
                      </span>
                      <span style={{ fontSize: "11.5px", color: "#94a3b8" }}>
                        {formatDate(item.date)}
                      </span>
                      <span style={{ fontSize: "11.5px", color: "#94a3b8" }}>
                        By: <strong style={{ color: "#475569" }}>{item.createdBy || "Admin"}</strong>
                      </span>
                    </div>

                    {/* Title */}
                    <h4 style={{ fontSize: "15px", fontWeight: "800", color: "#2563eb", margin: "0 0 8px" }}>
                      {item.title}
                    </h4>

                    {/* Message */}
                    <p style={{ fontSize: "13.5px", color: "#334155", lineHeight: "1.65", margin: 0, whiteSpace: "pre-line" }}>
                      {item.message}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "8px", flexShrink: 0, alignItems: "flex-start" }}>
                    {/* Publish / Unpublish */}
                    <button
                      title={item.status === "Published" ? "Move to Draft" : "Publish"}
                      onClick={() => handleTogglePublish(item.id)}
                      style={{
                        padding: "6px 14px",
                        background: item.status === "Published" ? "#f1f5f9" : "#ecfdf5",
                        color: item.status === "Published" ? "#64748b" : "#059669",
                        border: `1px solid ${item.status === "Published" ? "#e2e8f0" : "#bbf7d0"}`,
                        borderRadius: "8px",
                        fontWeight: "700",
                        fontSize: "12px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <i className={`bi ${item.status === "Published" ? "bi-eye-slash" : "bi-send"}`}></i>
                      {item.status === "Published" ? "Unpublish" : "Publish"}
                    </button>

                    {/* Edit */}
                    <button
                      title="Edit"
                      onClick={() => openEdit(item)}
                      style={{ padding: "6px 14px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: "8px", fontWeight: "700", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                    >
                      <i className="bi bi-pencil-square"></i> Edit
                    </button>

                    {/* Delete */}
                    <button
                      title="Delete"
                      onClick={() => setDeleteTarget(item)}
                      style={{ padding: "6px 14px", background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", borderRadius: "8px", fontWeight: "700", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                    >
                      <i className="bi bi-trash3"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// ADMIN ME PROFILE PAGE — mirrors Employee MeProfile exactly
// ----------------------------------------------------
const AdminMeProfile = ({ profile, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ ...profile });
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState({ text: "", type: "success" });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleTextChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData((prev) => ({ ...prev, avatar: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => setFormData((prev) => ({ ...prev, avatar: null }));
  const handleReset = () => setFormData({ ...profile });

  const showToastMsg = (text, type = "success") => {
    setToastMsg({ text, type });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    showToastMsg("Profile updated successfully!");
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    setDeleteError("");
    try {
      const token = localStorage.getItem("crm_token");
      const API_BASE = import.meta.env.VITE_API_URL || "https://crms-1.onrender.com/api";
      const res = await fetch(`${API_BASE}/profile`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.removeItem("crm_token");
        localStorage.removeItem("admin_profile_v1");
        showToastMsg("Account deleted successfully.", "success");
        setTimeout(() => { window.location.href = "/login"; }, 1500);
      } else {
        setDeleteError(data.message || "Unable to delete account. Please try again.");
        setDeleteLoading(false);
      }
    } catch {
      setDeleteError("Unable to delete account. Please try again.");
      setDeleteLoading(false);
    }
  };

  return (
    <div className="dashboard-card-flat">
      {showToast && (
        <div style={{ position: "fixed", top: "20px", right: "20px", background: toastMsg.type === "success" ? "#10b981" : "#ef4444", color: "white", padding: "12px 24px", borderRadius: "8px", fontWeight: "750", zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: "8px" }}>
          <i className={`bi ${toastMsg.type === "success" ? "bi-check-circle-fill" : "bi-x-circle-fill"}`}></i>
          {toastMsg.text}
        </div>
      )}

      {showDeleteModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "32px 28px", maxWidth: "420px", width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className="bi bi-trash3-fill" style={{ color: "#ef4444", fontSize: "18px" }}></i>
              </div>
              <h4 style={{ margin: 0, fontSize: "17px", fontWeight: "800", color: "#0f172a" }}>Delete Account</h4>
            </div>
            <p style={{ fontSize: "14px", color: "#475569", marginBottom: "6px" }}>Are you sure you want to permanently delete your account?</p>
            <p style={{ fontSize: "13px", color: "#ef4444", fontWeight: "600", marginBottom: "20px" }}>This action cannot be undone.</p>
            {deleteError && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#dc2626", marginBottom: "16px" }}>
                {deleteError}
              </div>
            )}
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button type="button" className="btn-profile-secondary" style={{ padding: "9px 22px" }} onClick={() => { setShowDeleteModal(false); setDeleteError(""); }} disabled={deleteLoading}>Cancel</button>
              <button type="button" style={{ padding: "9px 22px", background: deleteLoading ? "#fca5a5" : "#ef4444", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700", fontSize: "13px", cursor: deleteLoading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "7px" }} onClick={handleDeleteAccount} disabled={deleteLoading}>
                {deleteLoading && <span style={{ width: "14px", height: "14px", border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} />}
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card-flat-title-bar">
        <h3><i className="bi bi-person-gear"></i> My Profile</h3>
        <span className="text-muted" style={{ fontSize: "12px", fontWeight: "700" }}>Manage your personal details</span>
      </div>

      {(!profile.firstName || profile.firstName.trim() === "") && (
        <div className="alert alert-info border-0 rounded-3 mb-4 d-flex align-items-center gap-2" style={{ background: "#eff6ff", color: "#2563eb", padding: "16px" }}>
          <i className="bi bi-info-circle-fill" style={{ fontSize: "18px" }}></i>
          <span style={{ fontSize: "13px", fontWeight: "700" }}>Complete your profile to personalize your CRM workspace.</span>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .readonly-clean { background: #ffffff !important; color: inherit !important; cursor: default; opacity: 1 !important; }`}</style>

      <form onSubmit={handleSubmit}>
        <div className="row g-4">

          <div className="col-12">
            <div className="p-3 border rounded-3 bg-light text-center d-flex flex-column align-items-center gap-3">
              <h5 className="mb-0 text-muted" style={{ fontSize: "12.5px", fontWeight: "755", textTransform: "uppercase" }}>Profile Photo</h5>
              <AvatarRenderer profile={formData} size={100} />
              <div className="d-flex gap-2">
                <label className="btn-profile-primary" style={{ cursor: "pointer", fontSize: "12px", padding: "6px 16px" }}>
                  Upload Image
                  <input type="file" accept="image/png, image/jpeg, image/jpg" style={{ display: "none" }} onChange={handleFileChange} />
                </label>
                {formData.avatar && (
                  <button type="button" className="btn-profile-secondary" style={{ fontSize: "12px", padding: "6px 16px" }} onClick={handleRemovePhoto}>Remove</button>
                )}
              </div>
              <p className="text-muted mb-0" style={{ fontSize: "10px" }}>Accepted formats: JPG, JPEG, PNG</p>
            </div>
          </div>

          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Personal Information</h4>
              <div className="row g-3">
                <div className="col-md-4 modal-form-group"><label>First Name</label><input type="text" name="firstName" value={formData.firstName || ""} onChange={handleTextChange} required /></div>
                <div className="col-md-4 modal-form-group"><label>Last Name</label><input type="text" name="lastName" value={formData.lastName || ""} onChange={handleTextChange} required /></div>
                <div className="col-md-4 modal-form-group"><label>Display Name</label><input type="text" name="displayName" value={formData.displayName || ""} onChange={handleTextChange} /></div>
                <div className="col-md-4 modal-form-group"><label>Date of Birth</label><input type="date" name="dob" value={formData.dob || ""} onChange={handleTextChange} /></div>
                <div className="col-md-4 modal-form-group">
                  <label>Gender</label>
                  <select name="gender" value={formData.gender || ""} onChange={handleTextChange}>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group"><label>Nationality</label><input type="text" name="nationality" value={formData.nationality || ""} onChange={handleTextChange} /></div>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Contact Information</h4>
              <div className="row g-3">
                <div className="col-md-6 modal-form-group"><label>Personal Email</label><input type="email" name="personalEmail" value={formData.personalEmail || ""} onChange={handleTextChange} /></div>
                <div className="col-md-6 modal-form-group"><label>Official Email</label><input type="email" name="officialEmail" value={formData.officialEmail || ""} onChange={handleTextChange} /></div>
                <div className="col-md-6 modal-form-group"><label>Primary Phone</label><input type="text" name="phoneNumber" value={formData.phoneNumber || ""} onChange={handleTextChange} /></div>
                <div className="col-md-6 modal-form-group"><label>Alternate Phone</label><input type="text" name="alternatePhone" value={formData.alternatePhone || ""} onChange={handleTextChange} /></div>
                <div className="col-md-6 modal-form-group"><label>Emergency Contact</label><input type="text" name="emergencyContact" value={formData.emergencyContact || ""} onChange={handleTextChange} /></div>
                <div className="col-md-6 modal-form-group"><label>Emergency Phone</label><input type="text" name="emergencyPhone" value={formData.emergencyPhone || ""} onChange={handleTextChange} /></div>
                <div className="col-md-12 modal-form-group"><label>Address</label><input type="text" name="address" value={formData.address || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>City</label><input type="text" name="city" value={formData.city || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>State</label><input type="text" name="state" value={formData.state || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>Country</label><input type="text" name="country" value={formData.country || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>Zip Code</label><input type="text" name="zipCode" value={formData.zipCode || ""} onChange={handleTextChange} /></div>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Admin Information</h4>
              <div className="row g-3">
                <div className="col-md-4 modal-form-group"><label>Admin ID</label><input type="text" value={formData.adminId || ""} className="readonly-clean" readOnly /></div>
                <div className="col-md-4 modal-form-group"><label>Joining Date</label><input type="text" value={formData.joiningDate || ""} className="readonly-clean" readOnly /></div>
                <div className="col-md-4 modal-form-group"><label>Company</label><input type="text" value={formData.company || ""} className="readonly-clean" readOnly /></div>
                <div className="col-md-4 modal-form-group"><label>Department</label><input type="text" name="department" value={formData.department || ""} onChange={handleTextChange} placeholder="e.g. Administration" /></div>
                <div className="col-md-4 modal-form-group"><label>Admin Role</label><input type="text" name="designation" value={formData.designation || ""} onChange={handleTextChange} placeholder="e.g. System Administrator" /></div>
                <div className="col-md-4 modal-form-group"><label>Reporting Manager</label><input type="text" name="reportingManager" value={formData.reportingManager || ""} onChange={handleTextChange} placeholder="N/A" /></div>
                <div className="col-md-4 modal-form-group">
                  <label>Office Location</label>
                  <select name="officeLocation" value={formData.officeLocation || ""} onChange={handleTextChange}>
                    <option value="">Select Location</option>
                    <option value="Remote">Remote</option>
                    <option value="Head Office">Head Office</option>
                    <option value="Branch Office">Branch Office</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Employment Type</label>
                  <select name="employmentType" value={formData.employmentType || ""} onChange={handleTextChange}>
                    <option value="">Select Type</option>
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Admin Status</label>
                  <select name="adminStatus" value={formData.adminStatus || "Active"} onChange={handleTextChange}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="p-3 border rounded-3">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Professional Information</h4>
              <div className="row g-3">
                <div className="col-12 modal-form-group"><label>Short Bio</label><textarea name="bio" rows={2} value={formData.bio || ""} onChange={handleTextChange}></textarea></div>
                <div className="col-md-4 modal-form-group"><label>Skills</label><input type="text" name="skills" value={formData.skills || ""} onChange={handleTextChange} placeholder="e.g. Management, Analytics, CRM" /></div>
                <div className="col-md-4 modal-form-group"><label>Experience</label><input type="text" name="experience" value={formData.experience || ""} onChange={handleTextChange} /></div>
                <div className="col-md-4 modal-form-group"><label>Languages Known</label><input type="text" name="languagesKnown" value={formData.languagesKnown || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>LinkedIn URL</label><input type="text" name="linkedin" value={formData.linkedin || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>GitHub URL</label><input type="text" name="github" value={formData.github || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>Portfolio URL</label><input type="text" name="portfolio" value={formData.portfolio || ""} onChange={handleTextChange} /></div>
                <div className="col-md-3 modal-form-group"><label>Website URL</label><input type="text" name="website" value={formData.website || ""} onChange={handleTextChange} /></div>
              </div>
            </div>
          </div>

          <div className="col-12 d-flex justify-content-end gap-3 mt-4 flex-wrap">
            <button type="button" className="btn-profile-secondary" style={{ padding: "10px 24px" }} onClick={onCancel}>Cancel</button>
            <button type="button" className="btn-profile-secondary" style={{ padding: "10px 24px" }} onClick={handleReset}>Reset</button>
            <button type="button" style={{ padding: "10px 24px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "700", fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }} onClick={() => setShowDeleteModal(true)}>
              <i className="bi bi-trash3"></i> Delete Account
            </button>
            <button type="submit" className="btn-profile-primary" style={{ padding: "10px 30px" }}>Save Changes</button>
          </div>

        </div>
      </form>
    </div>
  );
};

// ----------------------------------------------------
// SETTINGS PAGE
// ----------------------------------------------------
const SettingsPage = ({ profile, onSaveSettings }) => {
  const [settingsData, setSettingsData] = useState({
    theme: profile?.theme || "Light",
    language: profile?.language || "English",
    timeZone: profile?.timeZone || "GMT+5:30 (IST)",
    notifEmail: profile?.notifEmail !== undefined ? profile.notifEmail : true,
    notifPush: profile?.notifPush !== undefined ? profile.notifPush : true,
  });
  const [showToast, setShowToast] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setSettingsData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings(settingsData);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="dashboard-card-flat">
      <div className="card-flat-title-bar">
        <h3><i className="bi bi-gear"></i> System Settings</h3>
        <span className="text-muted" style={{ fontSize: "12px", fontWeight: "700" }}>Manage application preferences</span>
      </div>
      {showToast && (
        <div style={{ position: "fixed", top: "20px", right: "20px", background: "#10b981", color: "white", padding: "12px 24px", borderRadius: "8px", fontWeight: "750", zIndex: 1300, boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)", display: "flex", alignItems: "center", gap: "8px" }}>
          <i className="bi bi-check-circle-fill"></i> Settings updated successfully!
        </div>
      )}
      <form onSubmit={handleSave}>
        <div className="p-3 border rounded-3 bg-light">
          <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Preferences</h4>
          <div className="row g-3">
            <div className="col-md-4 modal-form-group">
              <label>Theme</label>
              <select name="theme" value={settingsData.theme} onChange={handleChange}>
                <option value="Light">Light Mode</option>
                <option value="Dark">Dark Mode</option>
              </select>
            </div>
            <div className="col-md-4 modal-form-group">
              <label>Language</label>
              <select name="language" value={settingsData.language} onChange={handleChange}>
                <option value="English">English</option>
                <option value="Spanish">Español</option>
                <option value="French">Français</option>
              </select>
            </div>
            <div className="col-md-4 modal-form-group">
              <label>Time Zone</label>
              <select name="timeZone" value={settingsData.timeZone} onChange={handleChange}>
                <option value="GMT+5:30 (IST)">GMT+5:30 (IST)</option>
                <option value="GMT+0:00 (UTC)">GMT+0:00 (UTC)</option>
                <option value="EST (GMT-5)">EST (GMT-5)</option>
              </select>
            </div>
            <div className="col-md-6">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" name="notifEmail" id="adminSetNotifEmail" checked={settingsData.notifEmail} onChange={handleChange} />
                <label className="form-check-label" htmlFor="adminSetNotifEmail" style={{ fontSize: "12px", fontWeight: "600" }}>Enable Email Alerts</label>
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-check">
                <input className="form-check-input" type="checkbox" name="notifPush" id="adminSetNotifPush" checked={settingsData.notifPush} onChange={handleChange} />
                <label className="form-check-label" htmlFor="adminSetNotifPush" style={{ fontSize: "12px", fontWeight: "600" }}>Enable Push Notifications</label>
              </div>
            </div>
          </div>
        </div>
        <div className="text-end mt-4">
          <button type="submit" className="btn-profile-primary" style={{ padding: "10px 24px" }}>Save Settings</button>
        </div>
      </form>
    </div>
  );
};

// ----------------------------------------------------
// ADMIN TASKS PAGE (Admin Tasks Management)
// ----------------------------------------------------
const AdminTasksPage = ({ adminName }) => {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("crm_admin_tasks_v1") || "[]"); }
    catch { return []; }
  });

  const [activeCategory, setActiveCategory] = useState("All Tasks");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const getEmptyForm = () => ({
    title: "", description: "", priority: "Medium", dueDate: "",
    assignedTo: "", status: "Pending"
  });

  const [taskForm, setTaskForm] = useState(getEmptyForm());

  const persist = (items) => {
    setTasks(items);
    localStorage.setItem("crm_admin_tasks_v1", JSON.stringify(items));
    window.dispatchEvent(new Event("crm_tasks_updated"));
  };

  React.useEffect(() => {
    const onTasksUpdate = () => {
      try { setTasks(JSON.parse(localStorage.getItem("crm_admin_tasks_v1") || "[]")); }
      catch(e) {}
    };
    window.addEventListener("crm_tasks_updated", onTasksUpdate);
    return () => window.removeEventListener("crm_tasks_updated", onTasksUpdate);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    
    if (selectedTask) {
      // Edit
      const updated = { ...taskForm, id: selectedTask.id, createdAt: selectedTask.createdAt };
      persist(tasks.map(t => t.id === updated.id ? updated : t));
    } else {
      // Create
      const newTask = {
        ...taskForm,
        id: Date.now(),
        createdAt: new Date().toISOString()
      };
      persist([newTask, ...tasks]);
    }
    setTaskForm(getEmptyForm());
    setSelectedTask(null);
    setShowAddModal(false);
  };

  const handleDelete = (id) => {
    if(window.confirm("Are you sure you want to delete this task?")) {
      persist(tasks.filter(t => t.id !== id));
    }
  };

  const handleToggleStatus = (task, e) => {
    e.stopPropagation();
    let nextStatus = "Pending";
    if (task.status === "Pending") nextStatus = "In Progress";
    else if (task.status === "In Progress") nextStatus = "Completed";
    
    persist(tasks.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const overdueCount = tasks.filter(t => t.dueDate && t.dueDate < todayStr && t.status !== "Completed").length;
  const inProgressCount = tasks.filter(t => t.status === "In Progress").length;
  const pendingCount = tasks.filter(t => t.status === "Pending").length;
  const completedCount = tasks.filter(t => t.status === "Completed").length;
  const allTasksCount = tasks.length;

  const getCategoryTasks = () => {
    switch (activeCategory) {
      case "Overdue": return tasks.filter(t => t.dueDate && t.dueDate < todayStr && t.status !== "Completed");
      case "Pending": return tasks.filter(t => t.status === "Pending");
      case "In Progress": return tasks.filter(t => t.status === "In Progress");
      case "Completed": return tasks.filter(t => t.status === "Completed");
      case "All Tasks":
      default: return tasks;
    }
  };

  const finalTasks = getCategoryTasks().filter(t => {
    const matchesSearch = (t.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (t.assignedTo || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const formatDate = (iso) => {
    if (!iso) return "No date";
    if (iso.includes("T")) {
       return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="dashboard-card-flat">
      <style>{`
        .tasks-layout-wrapper { display: flex; gap: 24px; align-items: flex-start; margin-top: 16px; }
        .tasks-left-sidebar { width: 220px; flex-shrink: 0; display: flex; flex-direction: column; gap: 4px; }
        .tasks-sidebar-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-radius: 8px; color: #475569; font-weight: 700; font-size: 13px; background: transparent; border: none; cursor: pointer; width: 100%; text-align: left; transition: all 0.15s ease; }
        .tasks-sidebar-item:hover { background: var(--crm-hover); color: var(--crm-primary); }
        .tasks-sidebar-item.active { background: var(--crm-primary); color: #ffffff; }
        .tasks-sidebar-badge { font-size: 11px; font-weight: 750; padding: 2px 8px; border-radius: 999px; background: #f1f5f9; color: #475569; }
        .tasks-sidebar-item.active .tasks-sidebar-badge { background: rgba(255, 255, 255, 0.2); color: #ffffff; }
        .tasks-right-content { flex: 1; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .tasks-toolbar { background: var(--crm-card); border: 1px solid var(--crm-border); border-radius: 12px; padding: 12px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .task-row-card { background: var(--crm-card); border: 1px solid var(--crm-border); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 12px; transition: all 0.15s ease; }
        .task-row-card:hover { border-color: var(--crm-primary); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.05); }
        .badge-priority { padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
        .badge-priority.high { background: #fee2e2; color: #ef4444; }
        .badge-priority.medium { background: #fef3c7; color: #d97706; }
        .badge-priority.low { background: #ecfdf5; color: #10b981; }
        .badge-status { padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; border: 1px solid #e2e8f0; background: #f8fafc; color: #475569; }
        .badge-status.pending { background: #fffbeb; color: #b45309; border-color: #fde68a; }
        .badge-status.inprogress { background: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; }
        .badge-status.completed { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
        @media (max-width: 768px) { .tasks-layout-wrapper { flex-direction: column; } .tasks-left-sidebar { width: 100%; flex-direction: row; flex-wrap: wrap; } .tasks-sidebar-item { width: auto; flex: 1 1 120px; } }
      `}</style>

      <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom flex-wrap gap-3">
        <div>
          <h3 style={{ fontSize: "20px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 4px", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Admin Tasks
          </h3>
          <p className="text-muted mb-0" style={{ fontSize: "12.5px" }}>
            Assign and manage tasks for employees across the CRM.
          </p>
        </div>
        <button className="btn-profile-primary" onClick={() => { setTaskForm(getEmptyForm()); setSelectedTask(null); setShowAddModal(true); }}>
          <i className="bi bi-plus-lg"></i> New Task
        </button>
      </div>

      <div className="tasks-layout-wrapper">
        <div className="tasks-left-sidebar">
          {[
            { name: "All Tasks", count: allTasksCount },
            { name: "Pending", count: pendingCount },
            { name: "In Progress", count: inProgressCount },
            { name: "Completed", count: completedCount },
            { name: "Overdue", count: overdueCount },
          ].map(cat => (
            <button 
              key={cat.name}
              className={`tasks-sidebar-item ${activeCategory === cat.name ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.name)}
            >
              <span>{cat.name}</span>
              <span className="tasks-sidebar-badge">{cat.count}</span>
            </button>
          ))}
        </div>

        <div className="tasks-right-content">
          <div className="tasks-toolbar">
            <div style={{ flex: 1, minWidth: "200px", position: "relative" }}>
              <i className="bi bi-search" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: "13px" }}></i>
              <input type="text" placeholder="Search tasks or employees..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ width: "100%", padding: "8px 12px 8px 34px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px", outline: "none" }} />
            </div>
            <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px", outline: "none", background: "#fff" }}>
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px", outline: "none", background: "#fff" }}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {finalTasks.length === 0 ? (
            <div className="empty-state-card" style={{ textAlign: "center", padding: "60px 20px", border: "1px dashed var(--crm-border)", borderRadius: "16px", background: "var(--crm-card)" }}>
              <i className="bi bi-clipboard-check text-muted" style={{ fontSize: "48px", marginBottom: "16px", display: "block" }}></i>
              <h4 style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 6px" }}>No tasks available.</h4>
              <p className="text-muted mb-0" style={{ fontSize: "12px" }}>Create a task to assign work to employees.</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {finalTasks.map(task => (
                <div key={task.id} className="task-row-card">
                  <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                    <div style={{ flex: 1, minWidth: "250px" }}>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <span className={`badge-status ${task.status.toLowerCase().replace(" ", "")}`}>
                          {task.status}
                        </span>
                        <span className={`badge-priority ${task.priority.toLowerCase()}`}>
                          {task.priority} Priority
                        </span>
                      </div>
                      <h4 style={{ fontSize: "15px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 6px" }}>{task.title}</h4>
                      {task.description && (
                        <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 12px", lineHeight: "1.5", whiteSpace: "pre-line" }}>{task.description}</p>
                      )}
                      
                      <div className="d-flex align-items-center gap-4 flex-wrap" style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>
                        <div className="d-flex align-items-center gap-2">
                          <i className="bi bi-person-circle text-muted" style={{ fontSize: "14px" }}></i>
                          <span style={{ color: "var(--crm-primary)" }}>{task.assignedTo || "Unassigned"}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <i className="bi bi-calendar-event text-muted" style={{ fontSize: "14px" }}></i>
                          <span>Due: {formatDate(task.dueDate)}</span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <i className="bi bi-clock-history text-muted" style={{ fontSize: "14px" }}></i>
                          <span>Created: {formatDate(task.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex gap-2 align-items-center">
                      <button title="Change Status" onClick={(e) => handleToggleStatus(task, e)} style={{ padding: "6px 12px", background: "#f8fafc", color: "#475569", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "12px", fontWeight: "700", cursor: "pointer", whiteSpace: "nowrap" }}>
                         <i className="bi bi-arrow-repeat"></i> Update Status
                      </button>
                      <button title="Edit" onClick={() => { setTaskForm(task); setSelectedTask(task); setShowAddModal(true); }} style={{ padding: "6px 12px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: "6px", fontSize: "12px", fontWeight: "700", cursor: "pointer", whiteSpace: "nowrap" }}>
                         <i className="bi bi-pencil"></i> Edit
                      </button>
                      <button title="Delete" onClick={() => handleDelete(task.id)} style={{ padding: "6px 12px", background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", borderRadius: "6px", fontSize: "12px", fontWeight: "700", cursor: "pointer", whiteSpace: "nowrap" }}>
                         <i className="bi bi-trash3"></i> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL: Create / Edit Task */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 1200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="dashboard-card-flat" style={{ width: "540px", maxWidth: "95%", maxHeight: "90vh", overflowY: "auto" }}>
            <div className="card-flat-title-bar">
              <h3><i className={`bi ${selectedTask ? "bi-pencil-square" : "bi-plus-circle"}`}></i> {selectedTask ? "Edit Task" : "Create New Task"}</h3>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ border: "none", background: "transparent", cursor: "pointer", fontSize: "16px", color: "#64748b" }}><i className="bi bi-x-lg"></i></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Task Title</label>
                  <input type="text" placeholder="Enter task title..." value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
                </div>
                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows={3} placeholder="Task details and instructions..." value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}></textarea>
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Assign To (Employee Name)</label>
                  <input type="text" placeholder="e.g. John Doe" value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Due Date</label>
                  <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} required />
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Priority</label>
                  <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Status</label>
                  <select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn-profile-primary">{selectedTask ? "Save Changes" : "Create Task"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------
// PLACEHOLDER PAGE COMPONENT
// ----------------------------------------------------
const PlaceholderPage = ({ icon, title, description }) => (
  <div className="dashboard-card-flat text-center py-5">
    <i className={`bi ${icon} text-muted`} style={{ fontSize: "48px", display: "block", marginBottom: "16px" }}></i>
    <h3 style={{ fontSize: "16px", fontWeight: "800", color: "var(--crm-dark)", marginBottom: "8px" }}>{title}</h3>
    <p className="text-muted" style={{ fontSize: "13px", maxWidth: "360px", margin: "0 auto" }}>{description}</p>
  </div>
);

// ----------------------------------------------------
// MAIN ADMIN DASHBOARD COMPONENT
// ----------------------------------------------------
const AdminDashboard = () => {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarActive, setMobileSidebarActive] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("admin_profile_v1");
      return saved ? { ...defaultAdminProfile, ...JSON.parse(saved) } : { ...defaultAdminProfile };
    } catch { return { ...defaultAdminProfile }; }
  });

  const handleSaveProfile = (data) => {
    const updated = { ...profile, ...data };
    setProfile(updated);
    localStorage.setItem("admin_profile_v1", JSON.stringify(updated));
  };

  const handleSaveSettings = (data) => {
    const updated = { ...profile, ...data };
    setProfile(updated);
    localStorage.setItem("admin_profile_v1", JSON.stringify(updated));
  };

  const handleLogout = () => { window.location.href = "/"; };

  const [companySettings, setCompanySettings] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_settings_v1");
      return saved ? JSON.parse(saved) : { companyName: "CRM Platform", companyLogo: "" };
    } catch (e) {
      return { companyName: "CRM Platform", companyLogo: "" };
    }
  });

  useEffect(() => {
    const onSettingsUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_settings_v1");
        setCompanySettings(saved ? JSON.parse(saved) : { companyName: "CRM Platform", companyLogo: "" });
      } catch(e) {}
    };
    window.addEventListener("crm_settings_updated", onSettingsUpdate);
    return () => window.removeEventListener("crm_settings_updated", onSettingsUpdate);
  }, []);

  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const adminDisplayName =
    profile?.displayName ||
    `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() ||
    "Admin";

  return (
    <>
      <style>{`
:root {
  --crm-primary: #2563eb; --crm-dark: #0f172a;
  --crm-bg: #f8fafc; --crm-card: #ffffff;
  --crm-border: #e2e8f0; --crm-hover: #eff6ff;
  --sidebar-w: 250px; --sidebar-collapsed-w: 72px; --topbar-h: 72px;
}
body { margin: 0; background-color: var(--crm-bg); color: var(--crm-dark); font-family: system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
.crm-top-navbar { position: fixed; top: 0; right: 0; left: 0; height: var(--topbar-h); background: var(--crm-card); border-bottom: 1px solid var(--crm-border); display: flex; align-items: center; justify-content: space-between; padding: 0 20px; z-index: 1000; }
.brand-section { display: flex; align-items: center; gap: 12px; }
.nav-hamburger-btn { background: transparent; border: none; color: var(--crm-dark); font-size: 20px; cursor: pointer; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%; transition: background 0.2s ease; }
.nav-hamburger-btn:hover { background: var(--crm-hover); color: var(--crm-primary); }
.nav-right-controls { display: flex; align-items: center; gap: 6px; }
.profile-trigger { display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: 6px; cursor: pointer; position: relative; }
.profile-trigger:hover { background: var(--crm-hover); }
.avatar-circle { width: 30px; height: 30px; border-radius: 50%; background: #e2e8f0; color: var(--crm-primary); font-weight: 700; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.profile-name-text { font-size: 13px; font-weight: 600; }
.controls-dropdown-panel { position: absolute; top: 52px; background: var(--crm-card); border: 1px solid var(--crm-border); border-radius: 8px; box-shadow: 0 4px 12px rgba(15,23,42,0.05); padding: 6px; display: flex; flex-direction: column; z-index: 1100; }
.controls-dropdown-panel.profile { right: 20px; width: 180px; }
.dropdown-header-label { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.03em; padding: 6px 10px; border-bottom: 1px solid var(--crm-border); }
.dropdown-row-link { display: flex; gap: 10px; padding: 8px 10px; border-radius: 6px; text-decoration: none; color: var(--crm-dark); font-size: 12px; transition: background 0.1s ease; }
.dropdown-row-link:hover { background: var(--crm-hover); }
.dropdown-row-link.logout-btn { color: #ef4444; }
.dropdown-row-link.logout-btn:hover { background: #fef2f2; }
.crm-sidebar-menu { position: fixed; top: var(--topbar-h); bottom: 0; left: 0; width: var(--sidebar-w); background: #ffffff; border-right: 1px solid #E5E7EB; box-shadow: 0 2px 8px rgba(0,0,0,0.05); padding: 8px 0; z-index: 999; display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden; transition: width 300ms ease; }
.sidebar-links-stack { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; flex: 1; }
.sidebar-links-stack li { width: 100%; position: relative; }
.sidebar-links-stack li button { display: flex; align-items: center; gap: 16px; width: 100%; height: 58px; padding: 0 0 0 22px; border: none; border-bottom: 1px solid #E5E7EB; border-radius: 0; background: #ffffff; color: #374151; font-weight: 500; font-size: 13.5px; cursor: pointer; text-align: left; white-space: nowrap; transition: background 0.2s ease, color 0.2s ease; }
.sidebar-links-stack li button i { font-size: 17px; color: #9CA3AF; flex-shrink: 0; width: 20px; text-align: center; transition: color 0.2s ease; }
.sidebar-nav-label { transition: opacity 300ms ease, width 300ms ease; overflow: hidden; white-space: nowrap; }
.sidebar-links-stack li button:hover { background: #EFF6FF; color: #1D4ED8; }
.sidebar-links-stack li button:hover i { color: #2563EB; }
.sidebar-links-stack li.active button { background: linear-gradient(135deg, #4F8DFD 0%, #2F6BFF 100%); color: #ffffff; font-weight: 600; border-bottom-color: transparent; }
.sidebar-links-stack li.active button i { color: #ffffff; }
.sidebar-logout-item { margin-top: auto !important; border-top: 2px solid #E5E7EB; }
.sidebar-logout-item button { color: #EF4444 !important; }
.sidebar-logout-item button i { color: #EF4444 !important; }
.sidebar-logout-item button:hover { background: #FEF2F2 !important; color: #DC2626 !important; }
.sidebar-logout-item button:hover i { color: #DC2626 !important; }
.crm-dashboard-layout.collapsed-sidebar .crm-sidebar-menu { width: var(--sidebar-collapsed-w); }
.crm-dashboard-layout.collapsed-sidebar .sidebar-nav-label { opacity: 0; width: 0; pointer-events: none; }
.crm-dashboard-layout.collapsed-sidebar .sidebar-links-stack li button[title]:hover::after { content: attr(title); position: absolute; left: calc(var(--sidebar-collapsed-w) + 8px); top: 50%; transform: translateY(-50%); background: #1E293B; color: #ffffff; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; z-index: 9999; pointer-events: none; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.crm-viewport-content { flex: 1; margin-top: var(--topbar-h); margin-left: var(--sidebar-w); padding: 24px; min-height: calc(100vh - var(--topbar-h)); transition: margin-left 300ms ease; display: flex; flex-direction: column; gap: 24px; }
.crm-dashboard-layout.collapsed-sidebar .crm-viewport-content { margin-left: var(--sidebar-collapsed-w); }
.dashboard-card-flat { background: var(--crm-card); border: 1px solid var(--crm-border); border-radius: 16px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.card-flat-title-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
.card-flat-title-bar h3 { font-size: 13.5px; font-weight: 750; margin: 0; text-transform: uppercase; letter-spacing: 0.03em; display: flex; align-items: center; gap: 8px; color: var(--crm-dark); }
.modal-form-group label { display: block; font-size: 11px; font-weight: 755; color: #475569; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 5px; }
.modal-form-group input, .modal-form-group select, .modal-form-group textarea { display: block; width: 100%; padding: 8px 12px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; background: #f8fafc; color: var(--crm-dark); outline: none; transition: border-color 0.15s ease; box-sizing: border-box; }
.modal-form-group input:focus, .modal-form-group select:focus, .modal-form-group textarea:focus { border-color: var(--crm-primary); background: #ffffff; }
.btn-profile-primary { background: var(--crm-primary); color: #ffffff; border: none; border-radius: 8px; padding: 8px 20px; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: background 0.2s ease; text-decoration: none; }
.btn-profile-primary:hover { background: #1d4ed8; }
.btn-profile-secondary { background: #f8fafc; color: var(--crm-dark); border: 1px solid var(--crm-border); border-radius: 8px; padding: 8px 16px; font-size: 13px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: background 0.2s ease; }
.btn-profile-secondary:hover { background: #e2e8f0; }
.empty-state-card { text-align: center; padding: 40px 20px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.empty-state-icon { font-size: 44px; color: #cbd5e1; margin-bottom: 8px; display: block; }
.crm-dashboard-layout { display: flex; flex-direction: column; min-height: 100vh; }
.mobile-drawer-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.25); z-index: 998; }
@media (max-width: 767px) {
  .crm-sidebar-menu { transform: translateX(-100%); transition: transform 300ms ease, width 300ms ease; }
  .crm-dashboard-layout.mobile-sidebar-active .crm-sidebar-menu { transform: translateX(0); }
  .crm-viewport-content { margin-left: 0 !important; padding: 16px; }
}
.ew-root { display: flex; gap: 20px; align-items: flex-start; padding: 24px; background: #f5f7fb; min-height: 100%; box-sizing: border-box; }
.ew-left { width: 280px; min-width: 260px; display: flex; flex-direction: column; gap: 14px; }
.ew-right { flex: 1; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ew-card { background: #ffffff; border-radius: 14px; box-shadow: 0 1px 6px rgba(15,23,42,0.06); border: 1px solid #eef0f6; overflow: hidden; }
.ew-profile-card { padding: 24px 20px 20px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.ew-avatar { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; background: linear-gradient(135deg, #2563eb, #60a5fa); display: flex; align-items: center; justify-content: center; font-size: 26px; font-weight: 800; color: #fff; letter-spacing: -1px; margin-bottom: 12px; flex-shrink: 0; }
.ew-profile-name { font-size: 15.5px; font-weight: 800; color: #0f172a; margin: 0 0 3px; line-height: 1.3; }
.ew-profile-designation { font-size: 12px; color: #2563eb; font-weight: 600; margin: 0 0 2px; }
.ew-profile-dept { font-size: 11.5px; color: #64748b; font-weight: 500; margin: 0 0 14px; }
.ew-status-badge { display: inline-flex; align-items: center; gap: 5px; background: #ecfdf5; color: #059669; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 20px; margin-bottom: 16px; }
.ew-status-dot { width: 7px; height: 7px; border-radius: 50%; background: #10b981; }
.ew-divider { width: 100%; height: 1px; background: #f1f5f9; margin: 4px 0 14px; }
.ew-info-grid { width: 100%; text-align: left; display: flex; flex-direction: column; gap: 9px; }
.ew-info-row { display: flex; flex-direction: column; gap: 1px; }
.ew-info-label { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
.ew-info-value { font-size: 12.5px; color: #334155; font-weight: 500; word-break: break-word; }
.ew-info-value.empty { color: #cbd5e1; font-style: italic; }
.ew-mini-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ew-mini-card { background: #ffffff; border-radius: 12px; box-shadow: 0 1px 5px rgba(15,23,42,0.05); border: 1px solid #eef0f6; padding: 13px 12px; display: flex; flex-direction: column; gap: 4px; }
.ew-mini-label { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; }
.ew-mini-value { font-size: 22px; font-weight: 800; color: #0f172a; line-height: 1; }
.ew-summary-card { padding: 20px 24px; }
.ew-summary-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.ew-summary-title { font-size: 14px; font-weight: 800; color: #0f172a; margin: 0; }
.ew-summary-date { font-size: 12px; color: #64748b; font-weight: 500; }
.ew-summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.ew-summary-item { background: #f8fafc; border-radius: 10px; padding: 13px 14px; border: 1px solid #f1f5f9; }
.ew-summary-item-label { font-size: 10.5px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 5px; }
.ew-summary-item-value { font-size: 24px; font-weight: 800; color: #0f172a; line-height: 1; }
.ew-progress-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.ew-progress-card { padding: 20px 22px; }
.ew-progress-title { font-size: 13.5px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
.ew-progress-sub { font-size: 11px; color: #94a3b8; font-weight: 500; margin: 0 0 16px; }
.ew-progress-bar-wrap { height: 8px; background: #f1f5f9; border-radius: 99px; overflow: hidden; margin-bottom: 8px; }
.ew-progress-bar-fill { height: 100%; border-radius: 99px; transition: width 0.4s ease; }
.ew-progress-pct { font-size: 13px; font-weight: 700; color: #334155; }
.ew-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.ew-leave-card { padding: 18px 22px; min-height: 160px; }
.ew-leave-title { font-size: 13.5px; font-weight: 800; color: #0f172a; margin: 0 0 16px; }
.ew-empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px 0 8px; }
.ew-empty-icon { width: 44px; height: 44px; background: #f1f5f9; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #94a3b8; font-size: 20px; }
.ew-empty-text { font-size: 12px; color: #94a3b8; font-weight: 500; text-align: center; }
.ew-events-card { padding: 20px 24px; }
.ew-events-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.ew-events-title { font-size: 13.5px; font-weight: 800; color: #0f172a; margin: 0; }
.ew-events-sub { font-size: 11px; color: #94a3b8; margin: 0 0 16px; }
.ew-btn-outline { background: transparent; color: #2563eb; border: 1.5px solid #2563eb; border-radius: 8px; padding: 7px 16px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
.ew-btn-outline:hover:not(:disabled) { background: #2563eb; color: #fff; }
.ew-btn-outline:disabled { color: #cbd5e1; border-color: #e2e8f0; cursor: not-allowed; }
.profile-view-link { font-size: 12px; color: var(--crm-primary); font-weight: 700; text-decoration: none; background: transparent; border: none; cursor: pointer; }
.profile-view-link:hover { text-decoration: underline; }
@media (max-width: 900px) {
  .ew-root { flex-direction: column; }
  .ew-left { width: 100%; }
  .ew-summary-grid { grid-template-columns: repeat(2, 1fr); }
  .ew-progress-row, .ew-two-col { grid-template-columns: 1fr; }
}
`}</style>

      <div className={`crm-dashboard-layout ${sidebarCollapsed ? "collapsed-sidebar" : ""} ${mobileSidebarActive ? "mobile-sidebar-active" : ""}`}>
        {mobileSidebarActive && <div className="mobile-drawer-overlay" onClick={() => setMobileSidebarActive(false)}></div>}

        {/* TOP NAVIGATION */}
        <header className="crm-top-navbar" style={{ height: "72px", borderBottom: "1px solid var(--crm-border)", boxShadow: "0 1px 3px rgba(15,23,42,0.05)", background: "var(--crm-card)" }}>
          <div className="brand-section" style={{ display: "flex", alignItems: "center", gap: "16px", paddingLeft: "24px" }}>
            <button className="nav-hamburger-btn" style={{ background: "transparent", border: "none", width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--crm-dark)", transition: "background 0.2s" }} onClick={() => { setSidebarCollapsed(!sidebarCollapsed); setMobileSidebarActive(!mobileSidebarActive); }}>
              <i className={`bi ${sidebarCollapsed ? "bi-list" : "bi-x-lg"} d-none d-md-inline-block`} style={{ fontSize: "22px", lineHeight: 1 }}></i>
              <i className={`bi ${mobileSidebarActive ? "bi-x-lg" : "bi-list"} d-inline-block d-md-none`} style={{ fontSize: "22px", lineHeight: 1 }}></i>
            </button>
            <span style={{ fontSize: "28px", fontWeight: "700", display: "flex", alignItems: "center", lineHeight: 1, letterSpacing: "-0.02em" }}>
              {companySettings?.companyLogo && (
                <img src={companySettings.companyLogo} alt="Logo" style={{ width: "32px", height: "32px", objectFit: "contain", marginRight: "8px", borderRadius: "4px" }} />
              )}
              <span style={{ color: "#2563eb" }}>{companySettings?.companyName ? companySettings.companyName.split(" ")[0] : "CRM"}</span>
              <span style={{ color: "var(--crm-dark)", marginLeft: "4px" }}>
                {companySettings?.companyName ? companySettings.companyName.substring(companySettings.companyName.split(" ")[0].length).trim() : "Platform"}
              </span>
            </span>
          </div>

          <div className="nav-right-controls" style={{ display: "flex", alignItems: "center", gap: "16px", paddingRight: "24px" }}>
            <div className="profile-trigger" onClick={() => setShowProfileMenu(!showProfileMenu)} style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", height: "40px" }}>
              <div className="avatar-circle" style={{ width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "700", background: "var(--crm-hover)", color: "var(--crm-primary)", overflow: "hidden" }}>
                {profile?.avatar ? <img src={profile.avatar} alt="Profile" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }} /> : `${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}`}
              </div>
              <div className="profile-name-text d-none d-lg-block" style={{ fontSize: "13.5px", fontWeight: "700", color: "var(--crm-dark)" }}>{adminDisplayName}</div>
              <i className="bi bi-chevron-down d-none d-sm-inline-block" style={{ fontSize: "11px", color: "#94a3b8" }}></i>
              {showProfileMenu && (
                <div className="controls-dropdown-panel profile" style={{ top: "60px", right: "24px" }}>
                  <div className="dropdown-header-label">Account Options</div>
                  <button className="dropdown-row-link" onClick={() => { setActiveMenu("me"); setShowProfileMenu(false); }} style={{ border: "none", background: "transparent", width: "100%", textAlign: "left" }}><i className="bi bi-person"></i> My Profile</button>
                  <button className="dropdown-row-link" onClick={() => { setActiveMenu("settings"); setShowProfileMenu(false); }} style={{ border: "none", background: "transparent", width: "100%", textAlign: "left" }}><i className="bi bi-gear"></i> Settings</button>
                  <button className="dropdown-row-link logout-btn" onClick={handleLogout} style={{ border: "none", background: "transparent", width: "100%", textAlign: "left" }}><i className="bi bi-box-arrow-right"></i> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* SIDEBAR */}
        <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} onLogout={handleLogout} setMobileActive={setMobileSidebarActive} />

        {/* MAIN VIEWPORT */}
        <main className="crm-viewport-content">

          {/* DASHBOARD HOME */}
          {activeMenu === "dashboard" && (
            <div className="ew-root">
              <div className="ew-left">
                <div className="ew-card ew-profile-card">
                  {profile?.avatar ? <img src={profile.avatar} alt="avatar" className="ew-avatar" style={{ display: "flex" }} /> : <div className="ew-avatar">{`${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}` || "A"}</div>}
                  <p className="ew-profile-name">{adminDisplayName}</p>
                  <p className="ew-profile-designation">{profile?.designation || "System Administrator"}</p>
                  <p className="ew-profile-dept">{profile?.company || "—"}</p>
                  <div className="ew-status-badge"><span className="ew-status-dot" />{profile?.adminStatus || "Active"}</div>
                  <div className="ew-divider" />
                  <div className="ew-info-grid">
                    {[
                      { label: "Admin ID",       value: profile?.adminId },
                      { label: "Company",         value: profile?.company },
                      { label: "Office Location", value: profile?.officeLocation },
                      { label: "Official Email",  value: profile?.officialEmail },
                      { label: "Phone Number",    value: profile?.phoneNumber },
                      { label: "Status",          value: profile?.adminStatus },
                    ].map(({ label, value }) => (
                      <div className="ew-info-row" key={label}>
                        <span className="ew-info-label">{label}</span>
                        <span className={`ew-info-value ${!value ? "empty" : ""}`}>{value || "Not set"}</span>
                      </div>
                    ))}
                  </div>
                  <button className="profile-view-link mt-3" onClick={() => setActiveMenu("me")}>Edit Profile →</button>
                </div>
                <div className="ew-mini-stats">
                  {[
                    { label: "Total Employees",   value: 0 },
                    { label: "Departments",        value: 0 },
                    { label: "Open Documents",     value: 0 },
                    { label: "Pending Approvals",  value: 0 },
                  ].map(({ label, value }) => (
                    <div className="ew-mini-card" key={label}><span className="ew-mini-label">{label}</span><span className="ew-mini-value">{value}</span></div>
                  ))}
                </div>
              </div>

              <div className="ew-right">
                <div className="ew-card ew-summary-card">
                  <div className="ew-summary-header">
                    <h3 className="ew-summary-title">Today's Admin Summary</h3>
                    <span className="ew-summary-date">{todayStr}</span>
                  </div>
                  <div className="ew-summary-grid">
                    {[
                      { label: "Total Employees",  value: 0 },
                      { label: "Active Employees", value: 0 },
                      { label: "Today's Tasks",    value: 0 },
                      { label: "Upcoming Events",  value: 0 },
                      { label: "Notifications",    value: 0 },
                      { label: "News Posts",       value: 0 },
                    ].map(({ label, value }) => (
                      <div className="ew-summary-item" key={label}><div className="ew-summary-item-label">{label}</div><div className="ew-summary-item-value">{value}</div></div>
                    ))}
                  </div>
                </div>

                <div className="ew-progress-row">
                  <div className="ew-card ew-progress-card">
                    <p className="ew-progress-title">System Overview</p>
                    <p className="ew-progress-sub">Overall platform health score</p>
                    <div className="ew-progress-bar-wrap"><div className="ew-progress-bar-fill" style={{ width: "0%", background: "#2563eb" }} /></div>
                    <span className="ew-progress-pct">0%</span>
                  </div>
                  <div className="ew-card ew-progress-card">
                    <p className="ew-progress-title">Employee Activity</p>
                    <p className="ew-progress-sub">Active employee engagement rate</p>
                    <div className="ew-progress-bar-wrap"><div className="ew-progress-bar-fill" style={{ width: "0%", background: "#10b981" }} /></div>
                    <span className="ew-progress-pct">0%</span>
                  </div>
                </div>

                <div className="ew-two-col">
                  <div className="ew-card ew-leave-card">
                    <h4 className="ew-leave-title">Pending Approvals</h4>
                    <div className="ew-empty-state"><div className="ew-empty-icon"><i className="bi bi-clipboard-check" /></div><span className="ew-empty-text">No pending approvals</span></div>
                  </div>
                  <div className="ew-card ew-leave-card">
                    <h4 className="ew-leave-title">Team Status</h4>
                    <div className="ew-empty-state"><div className="ew-empty-icon"><i className="bi bi-people" /></div><span className="ew-empty-text">No team members added yet</span></div>
                  </div>
                </div>

                <div className="ew-two-col">
                  <div className="ew-card ew-leave-card">
                    <h4 className="ew-leave-title">Recent Notifications</h4>
                    <div className="ew-empty-state"><div className="ew-empty-icon"><i className="bi bi-bell" /></div><span className="ew-empty-text">No new notifications</span></div>
                  </div>
                  <div className="ew-card ew-leave-card">
                    <h4 className="ew-leave-title">Recent Activity</h4>
                    <div className="ew-empty-state"><div className="ew-empty-icon"><i className="bi bi-activity" /></div><span className="ew-empty-text">No recent activity recorded</span></div>
                  </div>
                </div>

                <div className="ew-card ew-events-card">
                  <div className="ew-events-header"><h4 className="ew-events-title">Upcoming Events</h4><button className="ew-btn-outline" disabled>Schedule Event</button></div>
                  <p className="ew-events-sub">Track scheduled meetings, reviews, and system events</p>
                  <div className="ew-empty-state" style={{ paddingBottom: "16px" }}><div className="ew-empty-icon"><i className="bi bi-calendar2-event" /></div><span className="ew-empty-text">No upcoming events scheduled</span></div>
                </div>
              </div>
            </div>
          )}

          {/* ME TAB */}
          {activeMenu === "me" && <AdminMeProfile profile={profile} onSave={handleSaveProfile} onCancel={() => setActiveMenu("dashboard")} />}

          {/* NEWS TAB — Admin CRUD */}
          {activeMenu === "news" && <AdminNewsPage adminName={adminDisplayName} />}

          {/* SETTINGS TAB */}
          {activeMenu === "settings" && <AdminSettingsPage />}

          {/* TASKS TAB */}
          {activeMenu === "tasks" && <AdminTasksPage adminName={adminDisplayName} />}

          {/* CALENDAR TAB */}
          {activeMenu === "calendar" && <AdminCalendarPage adminName={adminDisplayName} />}

          {/* DOCUMENTS TAB */}
          {activeMenu === "documents" && <AdminDocumentsPage adminName={adminDisplayName} />}

          {/* NOTIFICATIONS TAB */}
          {activeMenu === "notifications" && <AdminNotificationsPage />}

          {/* FALLBACK */}
          {!["dashboard","me","news","settings","tasks","calendar","documents","notifications"].includes(activeMenu) && (
            <div className="dashboard-card-flat text-center py-5">
              <h3><i className="bi bi-lock-fill text-muted"></i> {activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)} Section</h3>
              <p className="text-muted mt-2">This module is coming soon.</p>
            </div>
          )}

        </main>
      </div>
    </>
  );
};

export default AdminDashboard;
