import React, { useState, useEffect, useRef } from "react";

// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------

// ----------------------------------------------------
// CRM NOTIFICATIONS PAGE COMPONENT
// ----------------------------------------------------
const NotificationsPage = ({
  notifications,
  onMarkAllRead,
  onUpdateNotification,
  onDeleteNotification,
  setActiveMenu
}) => {
  const [filterTab, setFilterTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };
  const getNotifIcon = type => {
    switch (type) {
      case "Lead Created":
      case "Customer Assigned":
      case "Lead Assigned":
        return "bi-person-plus-fill text-primary";
      case "Task Completed":
      case "Task Assigned":
        return "bi-check2-square text-success";
      case "Meeting Reminder":
      case "Calendar Event":
        return "bi-calendar-event text-warning";
      case "Deal Updated":
      case "Deal Won":
      case "Deal Lost":
        return "bi-cash-coin text-success";
      case "Invoice Paid":
      case "Payment Received":
        return "bi-credit-card text-success";
      case "Team Invitation":
        return "bi-envelope text-info";
      case "Comment Mention":
        return "bi-chat-text text-primary";
      case "Security Alert":
      case "Password Changed":
        return "bi-shield-lock text-danger";
      case "System Update":
      case "Profile Updated":
        return "bi-hdd-network text-secondary";
      case "CRM AI Suggestion":
        return "bi-stars text-primary";
      default:
        return "bi-bell text-secondary";
    }
  };

  // Dynamic counts calculations
  const totalCount = (notifications || []).length;
  const unreadCount = (notifications || []).filter(n => n.unread && !n.archived).length;
  const archivedCount = (notifications || []).filter(n => n.archived).length;
  const todayCount = (notifications || []).filter(n => n.date === "2026-07-14" && !n.archived).length;

  // Filter list
  const filteredList = (notifications || []).filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.description.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterTab === "Unread") return matchesSearch && n.unread && !n.archived;
    if (filterTab === "Mentions") return matchesSearch && n.type === "Comment Mention" && !n.archived;
    if (filterTab === "Archived") return matchesSearch && n.archived;
    return matchesSearch && !n.archived;
  });
  return <div className="dashboard-card-flat">
      
      {/* Header Panel */}
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4 pb-3 border-bottom">
        <div>
          <h3 className="mb-1" style={{
          fontSize: "16px",
          fontWeight: "800",
          textTransform: "uppercase",
          color: "var(--crm-dark)",
          letterSpacing: "0.02em"
        }}>
            Notifications
          </h3>
          <p className="text-muted mb-0" style={{
          fontSize: "12px"
        }}>
            Manage all system, customer, team and activity notifications in one place.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="btn-profile-secondary py-1.5 px-3" style={{
          fontSize: "12px",
          fontWeight: "700"
        }} onClick={onMarkAllRead} disabled={unreadCount === 0}>
            <i className="bi bi-check-all"></i> Mark All as Read
          </button>
          <button type="button" className="btn-profile-secondary py-1.5 px-3" style={{
          fontSize: "12px",
          fontWeight: "700"
        }} onClick={() => setActiveMenu("settings")}>
            <i className="bi bi-sliders"></i> Notification Settings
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
                All <span className="notif-badge-blue">{totalCount - archivedCount}</span>
              </button>
              <button className={`notif-filter-tab ${filterTab === "Unread" ? "active" : ""}`} onClick={() => setFilterTab("Unread")}>
                Unread {unreadCount > 0 && <span className="notif-badge-blue">{unreadCount}</span>}
              </button>
              <button className={`notif-filter-tab ${filterTab === "Mentions" ? "active" : ""}`} onClick={() => setFilterTab("Mentions")}>
                Mentions
              </button>
              <button className={`notif-filter-tab ${filterTab === "Archived" ? "active" : ""}`} onClick={() => setFilterTab("Archived")}>
                Archived <span className="notif-badge-blue">{archivedCount}</span>
              </button>
            </div>

            <div className="nav-search-bar" style={{
            width: "240px",
            background: "var(--crm-bg)",
            border: "1px solid var(--crm-border)"
          }}>
              <i className="bi bi-search"></i>
              <input type="text" className="nav-search-input" placeholder="Search notifications..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>

          {/* Notifications Listing */}
          {filteredList.length > 0 ? <div className="d-flex flex-column gap-3">
              {filteredList.map(notif => <div key={notif.id} className={`notif-card-item ${notif.unread ? "unread" : ""}`}>
                  <div className="notif-icon-box">
                    <i className={`bi ${getNotifIcon(notif.type)}`}></i>
                  </div>
                  <div className="notif-card-body">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h5 className="notif-card-title mb-0">{notif.title}</h5>
                      {notif.unread && <span className="badge bg-primary" style={{
                  fontSize: "8px",
                  fontWeight: "800"
                }}>NEW</span>}
                    </div>
                    <p className="notif-card-desc mb-2">{notif.description}</p>
                    <div className="notif-card-meta">
                      <span><i className="bi bi-clock"></i> {notif.time}</span>
                      <span>•</span>
                      <span className={`notif-priority-badge ${notif.priority.toLowerCase()}`}>
                        {notif.priority} Priority
                      </span>
                    </div>
                  </div>
                  <div className="notif-actions-panel">
                    <button type="button" className="notif-action-btn" title={notif.unread ? "Mark as Read" : "Mark as Unread"} onClick={() => onUpdateNotification({
                ...notif,
                unread: !notif.unread
              })}>
                      <i className={notif.unread ? "bi bi-envelope-open" : "bi bi-envelope"}></i>
                    </button>
                    <button type="button" className="notif-action-btn" title={notif.archived ? "Unarchive" : "Archive"} onClick={() => onUpdateNotification({
                ...notif,
                archived: !notif.archived
              })}>
                      <i className={notif.archived ? "bi bi-archive-fill" : "bi bi-archive"}></i>
                    </button>
                    <button type="button" className="notif-action-btn btn-delete" title="Delete" onClick={() => onDeleteNotification(notif.id)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>)}
            </div> : <div className="empty-state-card py-5">
              <i className="bi bi-bell-slash empty-state-icon" style={{
            fontSize: "52px"
          }}></i>
              <h4 style={{
            fontSize: "15px",
            fontWeight: "800",
            color: "var(--crm-dark)",
            margin: "0 0 8px 0"
          }}>
                {searchQuery ? "No Matching Notifications" : "No notifications yet"}
              </h4>
              <p className="text-muted mb-4" style={{
            fontSize: "12.5px",
            maxWidth: "420px",
            margin: "0 auto 20px auto"
          }}>
                {searchQuery ? "Try refining your search terms or checking another filter tab." : "You'll receive notifications here when important CRM activities, task assignments, or team invitations happen."}
              </p>
              <button className="btn-profile-primary" style={{
            padding: "10px 24px"
          }} onClick={handleRefresh} disabled={isRefreshing}>
                {isRefreshing ? <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Refreshing...
                  </> : <>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                  </>}
              </button>
            </div>}

        </div>

        {/* Right Sidebar Summary */}
        <div className="notif-side-summary">
          <div className="p-3 border rounded-3 bg-light">
            <h4 style={{
            fontSize: "12px",
            fontWeight: "800",
            textTransform: "uppercase",
            color: "#475569",
            letterSpacing: "0.02em",
            marginBottom: "12px"
          }}>
              Summary
            </h4>
            <div className="d-flex flex-column gap-3" style={{
            fontSize: "12.5px"
          }}>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">Unread Notifications</span>
                <strong className={unreadCount > 0 ? "text-primary" : ""}>{unreadCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">Today's Notifications</span>
                <strong>{todayCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted">This Week</span>
                <strong>{totalCount - archivedCount}</strong>
              </div>
              <div className="d-flex justify-content-between align-items-center border-top pt-2">
                <span className="text-muted">Archived</span>
                <strong>{archivedCount}</strong>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>;
};

// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------

// ----------------------------------------------------
// CRM DOCUMENTS COMPONENT (WITH FOLDER & FILE CRUD)
// ----------------------------------------------------

export default NotificationsPage;
