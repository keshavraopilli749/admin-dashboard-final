import React, { useState, useEffect } from "react";

const AdminNotificationsPage = () => {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_notifications_v1");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const persist = (items) => {
    setNotifications(items);
    localStorage.setItem("crm_admin_notifications_v1", JSON.stringify(items));
    window.dispatchEvent(new Event("crm_notifications_updated"));
  };

  useEffect(() => {
    const onNotifsUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_notifications_v1");
        setNotifications(saved ? JSON.parse(saved) : []);
      } catch (e) {}
    };
    window.addEventListener("crm_notifications_updated", onNotifsUpdate);
    return () => window.removeEventListener("crm_notifications_updated", onNotifsUpdate);
  }, []);

  const [filterTab, setFilterTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  const getEmptyForm = () => ({
    id: "",
    title: "",
    description: "",
    recipient: "All Employees",
    priority: "Medium",
    date: new Date().toISOString().split("T")[0],
    time: "09:00 AM",
    status: "Active",
    type: "System Update",
    unread: true,
    archived: false
  });
  
  const [formData, setFormData] = useState(getEmptyForm());

  const handleOpenCreate = () => {
    setFormData(getEmptyForm());
    setEditMode(false);
    setShowModal(true);
  };

  const handleOpenEdit = (notif) => {
    setFormData(notif);
    setEditMode(true);
    setShowModal(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) return;

    if (editMode) {
      persist(notifications.map(n => n.id === formData.id ? formData : n));
    } else {
      const newNotif = {
        ...formData,
        id: Date.now().toString()
      };
      persist([newNotif, ...notifications]);
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this notification?")) {
      persist(notifications.filter(n => n.id !== id));
    }
  };

  const handleToggleStatus = (notif) => {
    const updatedStatus = notif.status === "Active" ? "Inactive" : "Active";
    persist(notifications.map(n => n.id === notif.id ? { ...n, status: updatedStatus } : n));
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case "System Update": return "bi-hdd-network text-secondary";
      case "Alert": return "bi-shield-lock text-danger";
      case "Reminder": return "bi-calendar-event text-warning";
      case "Announcement": return "bi-megaphone text-primary";
      default: return "bi-bell text-secondary";
    }
  };

  // Dynamic counts calculations
  const totalCount = notifications.length;
  const activeCount = notifications.filter(n => n.status === "Active").length;
  const inactiveCount = notifications.filter(n => n.status === "Inactive").length;
  
  const todayStr = new Date().toISOString().split("T")[0];
  const todayCount = notifications.filter(n => n.date === todayStr).length;

  // Filter list
  const filteredList = notifications.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterTab === "Active") return matchesSearch && n.status === "Active";
    if (filterTab === "Inactive") return matchesSearch && n.status === "Inactive";
    return matchesSearch;
  });

  return (
    <div className="dashboard-card-flat">
      
      {/* Header Panel */}
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4 pb-3 border-bottom">
        <div>
          <h3 className="mb-1" style={{ fontSize: "16px", fontWeight: "800", textTransform: "uppercase", color: "var(--crm-dark)", letterSpacing: "0.02em" }}>
            Admin Notifications
          </h3>
          <p className="text-muted mb-0" style={{ fontSize: "12px" }}>
            Manage and broadcast notifications to employees.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button 
            type="button" 
            className="btn-profile-primary py-1.5 px-3" 
            style={{ fontSize: "12px", fontWeight: "700" }} 
            onClick={handleOpenCreate}
          >
            <i className="bi bi-plus-lg"></i> Create Notification
          </button>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="notif-layout-wrapper">
        
        {/* Main Content Area */}
        <div className="notif-main-content">
          
          {/* Tab Filters and Search */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-2">
            <div className="notif-filter-tabs">
              <button className={`notif-filter-tab ${filterTab === "All" ? "active" : ""}`} onClick={() => setFilterTab("All")}>
                All <span className="notif-badge-blue">{totalCount}</span>
              </button>
              <button className={`notif-filter-tab ${filterTab === "Active" ? "active" : ""}`} onClick={() => setFilterTab("Active")}>
                Active {activeCount > 0 && <span className="notif-badge-blue">{activeCount}</span>}
              </button>
              <button className={`notif-filter-tab ${filterTab === "Inactive" ? "active" : ""}`} onClick={() => setFilterTab("Inactive")}>
                Inactive <span className="notif-badge-blue">{inactiveCount}</span>
              </button>
            </div>

            <div className="nav-search-bar" style={{ width: "240px", background: "var(--crm-bg)", border: "1px solid var(--crm-border)" }}>
              <i className="bi bi-search"></i>
              <input 
                type="text" 
                className="nav-search-input" 
                placeholder="Search notifications..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Notifications Listing */}
          {filteredList.length > 0 ? (
            <div className="d-flex flex-column gap-3">
              {filteredList.map(notif => (
                <div key={notif.id} className="notif-card-item" style={{ opacity: notif.status === "Inactive" ? 0.6 : 1 }}>
                  <div className="notif-icon-box">
                    <i className={`bi ${getNotifIcon(notif.type)}`}></i>
                  </div>
                  <div className="notif-card-body">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h5 className="notif-card-title mb-0">{notif.title}</h5>
                      <span className={`badge ${notif.status === "Active" ? "bg-success" : "bg-secondary"}`} style={{ fontSize: "8px", fontWeight: "800" }}>{notif.status}</span>
                    </div>
                    <p className="notif-card-desc mb-2">{notif.description}</p>
                    <div className="notif-card-meta">
                      <span><i className="bi bi-person"></i> {notif.recipient}</span>
                      <span>•</span>
                      <span><i className="bi bi-clock"></i> {notif.date} {notif.time}</span>
                      <span>•</span>
                      <span className={`notif-priority-badge ${notif.priority.toLowerCase()}`}>
                        {notif.priority} Priority
                      </span>
                    </div>
                  </div>
                  <div className="notif-actions-panel">
                    <button 
                      type="button" 
                      className="notif-action-btn"
                      title={notif.status === "Active" ? "Mark Inactive" : "Mark Active"}
                      onClick={() => handleToggleStatus(notif)}
                    >
                      <i className={notif.status === "Active" ? "bi bi-toggle-on text-success" : "bi bi-toggle-off text-secondary"}></i>
                    </button>
                    <button 
                      type="button" 
                      className="notif-action-btn"
                      title="Edit"
                      onClick={() => handleOpenEdit(notif)}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button 
                      type="button" 
                      className="notif-action-btn btn-delete"
                      title="Delete"
                      onClick={() => handleDelete(notif.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state-card py-5 text-center" style={{ border: "1px dashed var(--crm-border)", borderRadius: "16px", background: "var(--crm-card)" }}>
              <i className="bi bi-bell-slash empty-state-icon text-muted" style={{ fontSize: "52px", marginBottom: "16px", display: "block" }}></i>
              <h4 style={{ fontSize: "15px", fontWeight: "800", color: "var(--crm-dark)", margin: "0 0 8px 0" }}>
                {searchQuery ? "No Matching Notifications" : "No notifications available."}
              </h4>
              <p className="text-muted mb-4" style={{ fontSize: "12.5px", maxWidth: "420px", margin: "0 auto 20px auto" }}>
                {searchQuery 
                  ? "Try refining your search terms or checking another filter tab." 
                  : "Create a notification to inform employees."}
              </p>
              {!searchQuery && (
                <button 
                  className="btn-profile-primary" 
                  style={{ padding: "10px 24px" }} 
                  onClick={handleOpenCreate}
                >
                  <i className="bi bi-plus-lg"></i> Create Notification
                </button>
              )}
            </div>
          )}

        </div>

        {/* Right Sidebar Summary */}
        <div className="notif-side-summary">
          <div className="p-3 border rounded-3 bg-light">
            <h4 style={{ fontSize: "12px", fontWeight: "800", textTransform: "uppercase", color: "#475569", letterSpacing: "0.02em", marginBottom: "12px" }}>
              Summary
            </h4>
            <div className="d-flex flex-column gap-3" style={{ fontSize: "12.5px" }}>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">Total Notifications</span>
                <strong>{totalCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center border-top pt-2">
                <span className="text-muted">Active (Live)</span>
                <strong className={activeCount > 0 ? "text-success" : ""}>{activeCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">Inactive (Draft/Past)</span>
                <strong>{inactiveCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center border-top pt-2">
                <span className="text-muted">Scheduled Today</span>
                <strong>{todayCount}</strong>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Modal for Create/Edit */}
      {showModal && (
        <div style={{
          position: "fixed", top: 0, right: 0, bottom: 0, left: 0,
          background: "rgba(15, 23, 42, 0.45)", backdropFilter: "blur(2px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1200
        }}>
          <div className="dashboard-card-flat" style={{ width: "500px", maxWidth: "95%" }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-bell"></i> {editMode ? "Edit Notification" : "Create Notification"}</h3>
              <button type="button" className="btn-close" style={{ fontSize: "12px", border: "none", background: "transparent" }} onClick={() => setShowModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-12 modal-form-group">
                  <label>Title</label>
                  <input type="text" placeholder="Enter title..." value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} required />
                </div>
                
                <div className="col-12 modal-form-group">
                  <label>Message / Description</label>
                  <textarea rows="3" placeholder="Enter message..." value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} required></textarea>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Recipient</label>
                  <input type="text" placeholder="e.g. All Employees" value={formData.recipient} onChange={(e) => setFormData(prev => ({ ...prev, recipient: e.target.value }))} required />
                </div>
                
                <div className="col-md-6 modal-form-group">
                  <label>Type</label>
                  <select value={formData.type} onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}>
                    <option value="System Update">System Update</option>
                    <option value="Alert">Alert</option>
                    <option value="Announcement">Announcement</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>

                <div className="col-md-4 modal-form-group">
                  <label>Date</label>
                  <input type="date" value={formData.date} onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))} required />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Time</label>
                  <input type="text" value={formData.time} onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))} required />
                </div>
                <div className="col-md-4 modal-form-group">
                  <label>Priority</label>
                  <select value={formData.priority} onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

              </div>
              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-profile-primary">{editMode ? "Save Changes" : "Create Notification"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminNotificationsPage;
