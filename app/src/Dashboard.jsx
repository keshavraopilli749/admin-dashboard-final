import React, { useState } from "react";
import keshavAvatar from "./assets/images/keshav_avatar.jpg";

// ----------------------------------------------------
// Mock Datasets (Static elements)
// ----------------------------------------------------
import Sidebar from "./Sidebar";
import MeProfile from "./MeProfile";
import SettingsPage from "./SettingsPage";
import CalendarPage from "./CalendarPage";
import TasksPage from "./TasksPage";
import TeamPage from "./TeamPage";
import NotificationsPage from "./NotificationsPage";
import DocumentsPage from "./DocumentsPage";
import NewsPage from "./NewsPage";
const initialTasks = [];
const mockNotifications = [{
  id: 1,
  text: "Contract signed by Stark Corp",
  time: "5 mins ago",
  icon: "bi-file-earmark-check",
  color: "text-success"
}, {
  id: 2,
  text: "Payment received from Google",
  time: "30 mins ago",
  icon: "bi-wallet2",
  color: "text-success"
}, {
  id: 3,
  text: "Lead assigned: Amazon Web Services",
  time: "1 hour ago",
  icon: "bi-person-badge",
  color: "text-info"
}];
const mockMessages = [{
  id: 1,
  sender: "Sarah Connor",
  excerpt: "Can you review the Amazon budget outline?",
  time: "9:40 AM"
}, {
  id: 2,
  sender: "John Doe",
  excerpt: "Tesla proposal looks ready to close.",
  time: "Yesterday"
}];

// Default profile information (Single source of truth)
const defaultProfileData = {
  firstName: "",
  lastName: "",
  displayName: "",
  dob: "",
  gender: "",
  nationality: "",
  employeeId: "SH100332",
  designation: "",
  department: "",
  company: "SHNOOR International LLC",
  officeLocation: "",
  employmentType: "",
  joiningDate: "2026-07-14",
  reportingManager: "",
  employmentStatus: "Active",
  officialEmail: "",
  personalEmail: "",
  phoneNumber: "",
  alternatePhone: "",
  emergencyContact: "",
  emergencyPhone: "",
  address: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",
  bio: "",
  skills: "",
  experience: "",
  languagesKnown: "",
  avatar: "",
  linkedin: "",
  portfolio: "",
  github: "",
  website: "",
  // CRM Preferences
  defaultDashboard: "Sales",
  defaultPipeline: "Standard",
  currency: "INR (₹)",
  dateFormat: "DD/MM/YYYY",
  timeFormat: "12-hour",
  notificationPreference: "Email & Push Alerts",
  // Account Info
  username: "keshav_pilli",
  role: "Software Developer Intern",
  accountStatus: "Active",
  lastLogin: "14/07/2026 09:30 AM",
  createdOn: "23/06/2026",
  // Settings preferences
  theme: "Light",
  language: "English",
  timeZone: "GMT+5:30 (IST)",
  notifEmail: true,
  notifPush: true
};

// Initial Events List (Single Source of Truth)
const initialEvents = [];

// Helper to resolve color style depending on Type & Status
const getEventColor = (type, status) => {
  if (status === "Completed") return "#10b981"; // Green (Completed)
  if (status === "Missed") return "#ef4444"; // Red (Missed)
  switch (type) {
    case "Meeting":
      return "#2563eb";
    // Blue
    case "Reminder":
      return "#eab308";
    // Yellow
    case "Follow-up":
      return "#f97316";
    // Orange
    case "Demo":
      return "#a855f7";
    // Purple
    case "Call":
      return "#f97316";
    // Orange (Calls)
    default:
      return "#64748b";
    // Gray
  }
};
const getEventBootstrapIcon = type => {
  switch (type) {
    case "Meeting":
      return "bi-people";
    case "Reminder":
      return "bi-alarm";
    case "Follow-up":
      return "bi-journal-check";
    case "Demo":
      return "bi-laptop";
    case "Call":
      return "bi-telephone";
    default:
      return "bi-calendar-event";
  }
};

// ----------------------------------------------------
// SALES ANALYTICS CHART COMPONENT (Dependency-free Responsive SVG)
// ----------------------------------------------------
const SalesChartComponent = () => {
  return <div style={{
    height: "240px",
    width: "100%",
    position: "relative",
    padding: "10px 0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  }}>
      <div className="text-center text-muted" style={{
      padding: "40px"
    }}>
        <i className="bi bi-graph-up-arrow text-secondary mb-3" style={{
        fontSize: "40px",
        display: "block"
      }}></i>
        <h5 style={{
        fontSize: "14px",
        fontWeight: "750",
        color: "var(--crm-dark)",
        margin: "0 0 6px 0"
      }}>No Sales Data Available</h5>
        <p style={{
        fontSize: "12px",
        maxWidth: "280px",
        margin: "0 auto"
      }}>Create custom customer deals or log transactions to view sales revenue curves.</p>
      </div>
    </div>;
};

// ----------------------------------------------------
// SIDEBAR MENU
// ----------------------------------------------------

// Helper for rendering circular image initials avatar
const AvatarRenderer = ({
  profile,
  size
}) => {
  if (profile && profile.avatar) {
    return <img src={profile.avatar} alt="Profile" style={{
      width: size,
      height: size,
      borderRadius: "50%",
      objectFit: "cover"
    }} />;
  }
  const initials = `${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}`.toUpperCase();
  return <div style={{
    width: size,
    height: size,
    borderRadius: "50%",
    backgroundColor: "#e2e8f0",
    color: "var(--crm-primary)",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: size > 60 ? "24px" : "12px"
  }}>
      {initials || "U"}
    </div>;
};

// ----------------------------------------------------
// ME PROFILE PAGE COMPONENT (EDITABLE FORM)
// ----------------------------------------------------

// ----------------------------------------------------
// NEWS / ANNOUNCEMENTS PAGE
// ----------------------------------------------------
const ADMIN_NEWS_KEY = "crm_admin_news_v1";
// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------
const Dashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarActive, setMobileSidebarActive] = useState(false);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");

  // Dropdowns
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showMsgMenu, setShowMsgMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Single Source of Truth Profile State (synchronized via LocalStorage)
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_profile_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          return {
            ...defaultProfileData,
            ...parsed
          };
        }
      }
    } catch (e) {
      console.error("Error reading crm_profile_v2", e);
    }
    return defaultProfileData;
  });
  const [companySettings, setCompanySettings] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_settings_v1");
      return saved ? JSON.parse(saved) : {
        companyName: "CRM Platform",
        companyLogo: ""
      };
    } catch (e) {
      return {
        companyName: "CRM Platform",
        companyLogo: ""
      };
    }
  });
  useEffect(() => {
    const onSettingsUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_settings_v1");
        setCompanySettings(saved ? JSON.parse(saved) : {
          companyName: "CRM Platform",
          companyLogo: ""
        });
      } catch (e) {}
    };
    window.addEventListener("crm_settings_updated", onSettingsUpdate);
    return () => window.removeEventListener("crm_settings_updated", onSettingsUpdate);
  }, []);

  // ── Employee Workspace Dashboard State (backend-ready, all default to 0) ──
  // TODO: Replace each null with an API call (e.g. useEffect → fetch/axios)
  const [employeeStats, setEmployeeStats] = useState(null);
  // Shape: { leavesThisYear: 0, overdueTasks: 0, overtimeHours: 0, projects: 0 }

  const [workSummary, setWorkSummary] = useState(null);
  // Shape: { todaysMeetings: 0, pendingTasks: 0, openDeals: 0, upcomingEvents: 0, recentActivity: 0, notifications: 0 }

  const [productivity, setProductivity] = useState(null);
  // Shape: { weeklyPercent: 0 }

  const [attendance, setAttendance] = useState(null);
  // Shape: { monthlyPercent: 0 }

  const [leaveData, setLeaveData] = useState(null);
  // Shape: { teamOnLeave: [], requests: [] }

  const [leaveBalance, setLeaveBalance] = useState(null);
  // Shape: { remainingLeave: 0, earnedLeave: 0 }

  const [otherEvents, setOtherEvents] = useState([]);
  // Shape: Array of event objects

  // Single Source of Truth Events State (synchronized via LocalStorage)
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_events_v1");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  React.useEffect(() => {
    const onEventsUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_events_v1");
        setEvents(saved ? JSON.parse(saved) : []);
      } catch (e) {}
    };
    window.addEventListener("crm_events_updated", onEventsUpdate);
    return () => window.removeEventListener("crm_events_updated", onEventsUpdate);
  }, []);

  // Today's tasks checklist state (Reads from Admin Tasks)
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_tasks_v1");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error reading crm_admin_tasks_v1", e);
      return [];
    }
  });
  React.useEffect(() => {
    const onTasksUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_tasks_v1");
        setTasks(saved ? JSON.parse(saved) : []);
      } catch (e) {}
    };
    window.addEventListener("crm_tasks_updated", onTasksUpdate);
    return () => window.removeEventListener("crm_tasks_updated", onTasksUpdate);
  }, []);
  const [aiExpanded, setAiExpanded] = useState(false);
  const handleSaveProfile = updatedProfile => {
    setProfile(updatedProfile);
    localStorage.setItem("crm_profile_v2", JSON.stringify(updatedProfile));
    triggerNotification("Profile Updated", "Your personal CRM profile details were modified successfully.", "Low", "Profile Updated");
  };
  const handleSaveSettings = settingsData => {
    const updatedProfile = {
      ...profile,
      ...settingsData
    };
    setProfile(updatedProfile);
    localStorage.setItem("crm_profile_v2", JSON.stringify(updatedProfile));
    triggerNotification("Settings Saved", "System and notification preferences have been saved.", "Low", "System Update");
  };
  const handleAddEvent = newEvent => {
    const updatedEvents = [...(events || []), newEvent];
    setEvents(updatedEvents);
    localStorage.setItem("crm_admin_events_v1", JSON.stringify(updatedEvents));
    window.dispatchEvent(new Event("crm_events_updated"));
    triggerNotification("Calendar Event Created", `Event "${newEvent.title}" has been scheduled for ${newEvent.date} at ${newEvent.startTime}.`, "Medium", "Calendar Event");
  };
  const handleUpdateEvent = updatedEvent => {
    const updatedEvents = (events || []).map(ev => ev.id === updatedEvent.id ? updatedEvent : ev);
    setEvents(updatedEvents);
    localStorage.setItem("crm_admin_events_v1", JSON.stringify(updatedEvents));
    window.dispatchEvent(new Event("crm_events_updated"));
  };
  const handleDeleteEvent = eventId => {
    const updatedEvents = (events || []).filter(ev => ev.id !== eventId);
    setEvents(updatedEvents);
    localStorage.setItem("crm_admin_events_v1", JSON.stringify(updatedEvents));
    window.dispatchEvent(new Event("crm_events_updated"));
  };

  // Employee task actions (they still write back so Admin sees status changes)
  const handleAddTask = newTask => {
    const updated = [...(tasks || []), newTask];
    setTasks(updated);
    localStorage.setItem("crm_admin_tasks_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_tasks_updated"));
    triggerNotification("Task Assigned", `Task "${newTask.title}" has been assigned to ${newTask.assignedTo || "yourself"}.`, newTask.priority === "High" ? "High" : "Medium", "Task Assigned");
  };
  const handleUpdateTask = updatedTask => {
    const updated = (tasks || []).map(t => t.id === updatedTask.id ? updatedTask : t);
    setTasks(updated);
    localStorage.setItem("crm_admin_tasks_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_tasks_updated"));
  };
  const handleDeleteTask = taskId => {
    const updated = (tasks || []).filter(t => t.id !== taskId);
    setTasks(updated);
    localStorage.setItem("crm_admin_tasks_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_tasks_updated"));
  };

  // Single Source of Truth Team Members State (starts empty by default for production CRM style)
  const [teamMembers, setTeamMembers] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_team_members_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error reading crm_team_members_v2", e);
    }
    return [];
  });
  const handleAddMember = newMember => {
    const updated = [...(teamMembers || []), newMember];
    setTeamMembers(updated);
    localStorage.setItem("crm_team_members_v2", JSON.stringify(updated));
    triggerNotification("Team Invitation Sent", `Invitation sent to ${newMember.firstName} ${newMember.lastName} as ${newMember.designation} in ${newMember.department}.`, "Medium", "Team Invitation");
  };
  const handleUpdateMember = updatedMember => {
    const updated = (teamMembers || []).map(m => m.id === updatedMember.id ? updatedMember : m);
    setTeamMembers(updated);
    localStorage.setItem("crm_team_members_v2", JSON.stringify(updated));
  };
  const handleDeleteMember = memberId => {
    const updated = (teamMembers || []).filter(m => m.id !== memberId);
    setTeamMembers(updated);
    localStorage.setItem("crm_team_members_v2", JSON.stringify(updated));
  };

  // Single Source of Truth Notifications State (starts empty by default for production CRM style)
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_notifications_v1");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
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
  const triggerNotification = (title, desc, priority = "Medium", type = "System Update") => {
    const newNotif = {
      id: Date.now().toString(),
      title,
      description: desc,
      time: "Just now",
      date: new Date().toISOString().split("T")[0],
      status: "Active",
      unread: true,
      archived: false,
      priority,
      type
    };
    setNotifications(prev => {
      const updated = [newNotif, ...(prev || [])];
      localStorage.setItem("crm_admin_notifications_v1", JSON.stringify(updated));
      window.dispatchEvent(new Event("crm_notifications_updated"));
      return updated;
    });
  };
  const handleMarkAllNotifsRead = () => {
    const updated = (notifications || []).map(n => ({
      ...n,
      unread: false
    }));
    setNotifications(updated);
    localStorage.setItem("crm_admin_notifications_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_notifications_updated"));
  };
  const handleUpdateNotification = updatedNotif => {
    const updated = (notifications || []).map(n => n.id === updatedNotif.id ? updatedNotif : n);
    setNotifications(updated);
    localStorage.setItem("crm_admin_notifications_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_notifications_updated"));
  };
  const handleDeleteNotification = notifId => {
    const updated = (notifications || []).filter(n => n.id !== notifId);
    setNotifications(updated);
    localStorage.setItem("crm_admin_notifications_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_notifications_updated"));
  };

  // Single Source of Truth Documents State (starts empty by default for production CRM style)
  const [documents, setDocuments] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_documents_v1");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  React.useEffect(() => {
    const onDocsUpdate = () => {
      try {
        const saved = localStorage.getItem("crm_admin_documents_v1");
        setDocuments(saved ? JSON.parse(saved) : []);
      } catch (e) {}
    };
    window.addEventListener("crm_documents_updated", onDocsUpdate);
    return () => window.removeEventListener("crm_documents_updated", onDocsUpdate);
  }, []);
  const handleUploadDocument = newDoc => {
    const updated = [...(documents || []), newDoc];
    setDocuments(updated);
    localStorage.setItem("crm_admin_documents_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_documents_updated"));
    triggerNotification("Document Uploaded", `"${newDoc.name}" was successfully added to ${newDoc.department}.`, "Low", "Document System");
  };
  const handleCreateFolder = newFolder => {
    const updated = [...(documents || []), newFolder];
    setDocuments(updated);
    localStorage.setItem("crm_admin_documents_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_documents_updated"));
  };
  const handleDeleteDocument = docId => {
    const updated = (documents || []).filter(d => d.id !== docId);
    setDocuments(updated);
    localStorage.setItem("crm_admin_documents_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_documents_updated"));
  };
  const handleUpdateDocument = updatedDoc => {
    const updated = (documents || []).map(d => d.id === updatedDoc.id ? updatedDoc : d);
    setDocuments(updated);
    localStorage.setItem("crm_admin_documents_v1", JSON.stringify(updated));
    window.dispatchEvent(new Event("crm_documents_updated"));
  };
  const handleLogout = () => {
    window.location.href = "/";
  };
  const completedTasksCount = (tasks || []).filter(t => t.status === "Completed").length;
  const pendingTasksCount = (tasks || []).filter(t => t.status !== "Completed").length;
  const taskProgressPercent = (tasks || []).length > 0 ? Math.round(completedTasksCount / (tasks || []).length * 100) : 0;

  // Sync dashboard stat card and schedules with the actual dynamic events list!
  const todaysEventsList = (events || []).filter(ev => ev.date === "2026-07-14").sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const activeDealsCount = (events || []).filter(e => e.type === "Demo" || e.type === "Meeting").length;
  const isFirstTime = (events || []).length === 0 && (tasks || []).length === 0 && (teamMembers || []).length === 0 && (!profile.firstName || profile.firstName.trim() === "");
  return <>
      <style>{`/* Styling layout resets for CRM dashboard & Me profile */

:root {
  --crm-primary: #2563eb;
  --crm-dark: #0f172a;
  --crm-bg: #f8fafc;
  --crm-card: #ffffff;
  --crm-border: #e2e8f0;
  --crm-hover: #eff6ff;
  --sidebar-w: 250px;
  --sidebar-collapsed-w: 72px;
  --topbar-h: 72px;
}

body {
  margin: 0;
  background-color: var(--crm-bg);
  color: var(--crm-dark);
  font-family: system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* TOP NAVBAR */
.crm-top-navbar {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  height: var(--topbar-h);
  background: var(--crm-card);
  border-bottom: 1px solid var(--crm-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-brand {
  text-decoration: none;
  font-weight: 700;
  font-size: 18px;
  color: var(--crm-dark);
  display: flex;
  align-items: center;
  gap: 6px;
}

.logo-brand i {
  color: var(--crm-primary);
  font-size: 20px;
}

.nav-hamburger-btn {
  background: transparent;
  border: none;
  color: var(--crm-dark);
  font-size: 20px;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background 0.2s ease, transform 0.1s ease;
}

.nav-hamburger-btn:hover {
  background: var(--crm-hover);
  color: var(--crm-primary);
}

.theme-toggle-navbar-btn:hover {
  background: var(--crm-hover) !important;
}

.nav-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f1f5f9;
  border: 1px solid transparent;
  border-radius: 6px;
  padding: 6px 12px;
  width: 300px;
}

.nav-search-bar i {
  color: #94a3b8;
  font-size: 13px;
}

.nav-search-input {
  border: none;
  background: transparent;
  outline: none;
  width: 100%;
  font-size: 13px;
  color: var(--crm-dark);
}

.nav-right-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-icon-control {
  background: transparent;
  border: none;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 16px;
  border-radius: 50%;
  cursor: pointer;
  position: relative;
}

.nav-icon-control:hover {
  background: var(--crm-hover);
  color: var(--crm-primary);
}

.control-badge-dot {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #ef4444;
  color: #ffffff;
  font-size: 8px;
  font-weight: 700;
  border-radius: 50%;
  width: 13px;
  height: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ffffff;
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
}

.profile-trigger:hover {
  background: var(--crm-hover);
}

.avatar-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #e2e8f0;
  color: var(--crm-primary);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.profile-name-text {
  font-size: 13px;
  font-weight: 600;
}

/* Dropdown Overlay Panels */
.controls-dropdown-panel {
  position: absolute;
  top: 52px;
  background: var(--crm-card);
  border: 1px solid var(--crm-border);
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
  padding: 6px;
  display: flex;
  flex-direction: column;
  z-index: 1100;
}

.controls-dropdown-panel.notifs { right: 140px; width: 280px; }
.controls-dropdown-panel.msgs { right: 100px; width: 260px; }
.controls-dropdown-panel.profile { right: 20px; width: 180px; }

.dropdown-header-label {
  font-size: 10px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 6px 10px;
  border-bottom: 1px solid var(--crm-border);
}

.dropdown-row-link {
  display: flex;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  text-decoration: none;
  color: var(--crm-dark);
  font-size: 12px;
  transition: background 0.1s ease;
}

.dropdown-row-link:hover {
  background: var(--crm-hover);
}

.dropdown-row-link.logout-btn {
  color: #ef4444;
}

.dropdown-row-link.logout-btn:hover {
  background: #fef2f2;
}

/* SIDEBAR STYLING */
/* =============================================
   ENTERPRISE CRM SIDEBAR — Zoho/ERP Style
   ============================================= */
.crm-sidebar-menu {
  position: fixed;
  top: var(--topbar-h);
  bottom: 0;
  left: 0;
  width: var(--sidebar-w);
  background: #ffffff;
  border-right: 1px solid #E5E7EB;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  padding: 8px 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  transition: width 300ms ease;
}

.sidebar-links-stack {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  flex: 1;
}

/* Every nav item — full-width stacked box */
.sidebar-links-stack li {
  width: 100%;
  position: relative;
}

.sidebar-links-stack li button {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  height: 58px;
  padding: 0 0 0 22px;
  border: none;
  border-bottom: 1px solid #E5E7EB;
  border-radius: 0;
  background: #ffffff;
  color: #374151;
  font-weight: 500;
  font-size: 13.5px;
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
  transition: background 0.2s ease, color 0.2s ease;
}

.sidebar-links-stack li button i {
  font-size: 17px;
  color: #9CA3AF;
  flex-shrink: 0;
  width: 20px;
  text-align: center;
  transition: color 0.2s ease;
}

.sidebar-nav-label {
  transition: opacity 300ms ease, width 300ms ease;
  overflow: hidden;
  white-space: nowrap;
}

/* Hover state */
.sidebar-links-stack li button:hover {
  background: #EFF6FF;
  color: #1D4ED8;
}

.sidebar-links-stack li button:hover i {
  color: #2563EB;
}

/* Active state — blue gradient */
.sidebar-links-stack li.active button {
  background: linear-gradient(135deg, #4F8DFD 0%, #2F6BFF 100%);
  color: #ffffff;
  font-weight: 600;
  border-bottom-color: transparent;
}

.sidebar-links-stack li.active button i {
  color: #ffffff;
}

/* Logout item separator */
.sidebar-logout-item {
  margin-top: auto !important;
  border-top: 2px solid #E5E7EB;
}

.sidebar-logout-item button {
  color: #EF4444 !important;
}

.sidebar-logout-item button i {
  color: #EF4444 !important;
}

.sidebar-logout-item button:hover {
  background: #FEF2F2 !important;
  color: #DC2626 !important;
}

.sidebar-logout-item button:hover i {
  color: #DC2626 !important;
}

/* =============================================
   COLLAPSED SIDEBAR
   ============================================= */
.crm-dashboard-layout.collapsed-sidebar .crm-sidebar-menu {
  width: var(--sidebar-collapsed-w);
}

.crm-dashboard-layout.collapsed-sidebar .sidebar-nav-label {
  opacity: 0;
  width: 0;
  pointer-events: none;
}

/* Tooltip on hover when collapsed */
.crm-dashboard-layout.collapsed-sidebar .sidebar-links-stack li button[title]:hover::after {
  content: attr(title);
  position: absolute;
  left: calc(var(--sidebar-collapsed-w) + 8px);
  top: 50%;
  transform: translateY(-50%);
  background: #1E293B;
  color: #ffffff;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  z-index: 9999;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* MAIN VIEWPORT */
.crm-viewport-content {
  flex: 1;
  margin-top: var(--topbar-h);
  margin-left: var(--sidebar-w);
  padding: 24px;
  min-height: calc(100vh - var(--topbar-h));
  transition: margin-left 300ms ease;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.crm-dashboard-layout.collapsed-sidebar .crm-viewport-content {
  margin-left: var(--sidebar-collapsed-w);
}

/* COMPACT WELCOME CARD */
.compact-welcome-box {
  background: var(--crm-card);
  border: 1px solid var(--crm-border);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.welcome-focus-badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 11px;
}

.welcome-bullet-item {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.welcome-bullet-dot {
  color: #2563eb;
  margin-right: 4px;
}

@media (min-width: 768px) {
  .border-start-custom {
    border-left: 1px solid var(--crm-border);
  }
}

/* COMPACT PROFILE WIDGET */
.compact-profile-widget {
  background: var(--crm-card);
  border: 1px solid var(--crm-border);
  border-radius: 16px;
  padding: 16px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.profile-widget-name {
  font-size: 14px;
  font-weight: 800;
  margin: 0 0 2px 0;
  color: var(--crm-dark);
}

.profile-widget-desc {
  font-size: 11.5px;
  color: #64748b;
  margin: 0;
}

.profile-widget-dept {
  font-size: 11px;
  font-weight: 600;
  color: #475569;
  margin: 2px 0 6px 0;
}

.profile-status-dot {
  font-size: 11px;
  font-weight: 750;
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.profile-view-link {
  font-size: 12px;
  color: var(--crm-primary);
  font-weight: 700;
  text-decoration: none;
  background: transparent;
  border: none;
  cursor: pointer;
}

.profile-view-link:hover {
  text-decoration: underline;
}

/* STAT CARD COMPACT */
.stat-card-compact {
  background: var(--crm-card);
  border: 1px solid var(--crm-border);
  border-radius: 16px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.stat-label-compact {
  font-size: 12.5px;
  font-weight: 700;
  color: #64748b;
}

.stat-value-compact {
  font-size: 26px;
  font-weight: 850;
  color: var(--crm-dark);
  margin: 6px 0;
}

.stat-footer-compact {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
}

/* TODAY'S SCHEDULE CARD */
.schedule-item-row {
  display: flex;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #f1f5f9;
}

.schedule-item-row:last-child {
  border-bottom: none;
}

.schedule-time {
  font-size: 12.5px;
  font-weight: 750;
  color: var(--crm-primary);
  min-width: 45px;
}

.schedule-desc {
  display: flex;
  flex-direction: column;
}

.schedule-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--crm-dark);
}

.schedule-company {
  font-size: 11px;
  color: #64748b;
  font-weight: 600;
}

/* PIPELINE FUNNEL CARD */
.pipeline-funnel-container {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 10px;
}

.pipeline-funnel-stage {
  flex: 1;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 12px;
  text-align: center;
}

.pipeline-funnel-stage.active {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.pipeline-stage-lbl {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}

.pipeline-stage-val {
  font-size: 16px;
  font-weight: 800;
  color: var(--crm-dark);
  margin-top: 2px;
}

.funnel-arrow-connector {
  color: #cbd5e1;
  font-size: 14px;
}

/* WIDGET DESIGNS */
.dashboard-card-flat {
  background: var(--crm-card);
  border: 1px solid var(--crm-border);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card-flat-title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 8px;
}

.card-flat-title-bar h3 {
  font-size: 13.5px;
  font-weight: 750;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--crm-dark);
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-flat-title-bar h3 i {
  color: var(--crm-primary);
  font-size: 14px;
}

/* Timeline layout */
.crm-timeline-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  padding-left: 12px;
}

.crm-timeline-stack::before {
  content: "";
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 3px;
  width: 1px;
  background: #e2e8f0;
}

.timeline-row-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  position: relative;
}

.timeline-dot-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--crm-primary);
  margin-top: 5px;
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.timeline-detail-body {
  font-size: 12.5px;
  color: #475569;
  flex: 1;
}

.timeline-detail-body strong {
  color: var(--crm-dark);
}

.timeline-time-meta {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
  margin-top: 1px;
}

/* Smart Recommendations */
.ai-panel-flat {
  border: 1px solid #bfdbfe;
  background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%);
  position: relative;
  overflow: hidden;
}

.ai-panel-flat::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 4px;
  background: var(--crm-primary);
}

.ai-suggestion-badge {
  background: #dbeafe;
  color: #1e40af;
  font-size: 10px;
  font-weight: 750;
  padding: 2px 8px;
  border-radius: 4px;
}

.ai-list-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 14px 0;
}

.ai-row-bullet {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #475569;
}

.ai-row-bullet i {
  color: var(--crm-primary);
  font-size: 14px;
}

.btn-ai-insights {
  width: 100%;
  padding: 10px;
  border-radius: 8px;
  background: var(--crm-primary);
  color: #ffffff;
  border: none;
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-ai-insights:hover {
  background: #1d4ed8;
}

.ai-expandable-box {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed #bfdbfe;
  font-size: 12px;
  color: #1e40af;
  line-height: 1.4;
}

/* Interactive Calendar Page styling */
.calendar-grid-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-weight: 700;
  font-size: 12.5px;
  color: #64748b;
  margin-bottom: 8px;
}

.calendar-grid-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(6, 1fr);
  border-top: 1px solid var(--crm-border);
  border-left: 1px solid var(--crm-border);
}

.calendar-grid-cell {
  background: var(--crm-card);
  border-right: 1px solid var(--crm-border);
  border-bottom: 1px solid var(--crm-border);
  min-height: 95px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
  transition: background 0.1s ease;
}

.calendar-grid-cell:hover {
  background: var(--crm-hover);
}

.calendar-grid-cell.out-of-month {
  background: #f8fafc;
  color: #cbd5e1;
}

.calendar-day-num {
  font-size: 12px;
  font-weight: 750;
  color: var(--crm-dark);
}

.calendar-cell-event {
  font-size: 9px;
  font-weight: 750;
  padding: 2px 4px;
  border-radius: 4px;
  color: #ffffff;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* Me Profile specific inputs styling */
.profile-photo-upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border: 1px dashed var(--crm-border);
  border-radius: 12px;
  background: #f8fafc;
}

.read-only-input {
  background-color: #f1f5f9 !important;
  color: #64748b !important;
  cursor: not-allowed;
  font-weight: 600;
}

.modal-form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.modal-form-group label {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.modal-form-group input, .modal-form-group select, .modal-form-group textarea {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid var(--crm-border);
  font-size: 13px;
  outline: none;
  background-color: var(--crm-card);
  color: var(--crm-dark);
}

.modal-form-group input:focus, .modal-form-group select:focus, .modal-form-group textarea:focus {
  border-color: var(--crm-primary);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.btn-profile-primary {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--crm-primary);
  color: #ffffff;
  border: none;
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  text-align: center;
  transition: background 0.15s ease;
}

.btn-profile-primary:hover {
  background: #1d4ed8;
}

.btn-profile-secondary {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--crm-card);
  color: var(--crm-dark);
  border: 1px solid var(--crm-border);
  font-weight: 700;
  font-size: 12.5px;
  cursor: pointer;
  text-align: center;
  transition: all 0.15s ease;
}

.btn-profile-secondary:hover {
  background: var(--crm-hover);
  color: var(--crm-primary);
  border-color: var(--crm-primary);
}

/* Clean Footer styling */
.clean-dashboard-footer {
  text-align: center;
  padding: 16px 0;
  border-top: 1px solid var(--crm-border);
  font-size: 11px;
  color: #94a3b8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.clean-dashboard-footer span {
  font-weight: 600;
}

.clean-footer-links {
  display: flex;
  gap: 12px;
}

.clean-footer-links a {
  text-decoration: none;
  color: #94a3b8;
  font-weight: 600;
}

.clean-footer-links a:hover {
  color: var(--crm-primary);
}

/* Mobile Sidebar Drawer styling */
.hamburger-mobile-topbar {
  display: none;
  background: transparent;
  border: none;
  color: #64748b;
  font-size: 22px;
  cursor: pointer;
}

@media (max-width: 768px) {
  .hamburger-mobile-topbar {
    display: block;
  }
  
  .sidebar-toggle {
    display: none;
  }
  
  .crm-sidebar-menu {
    transform: translateX(-100%);
  }
  
  .crm-dashboard-layout.mobile-sidebar-active .crm-sidebar-menu {
    transform: translateX(0);
    box-shadow: 10px 0 25px rgba(15, 23, 42, 0.08);
  }
  
  .crm-viewport-content {
    margin-left: 0 !important;
    padding: 16px;
  }
  
  .nav-search-bar {
    display: none;
  }
}

.mobile-drawer-overlay {
  display: none;
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(15, 23, 42, 0.35);
  backdrop-filter: blur(1.5px);
  z-index: 998;
}
 
 @media (max-width: 768px) {
   .crm-dashboard-layout.mobile-sidebar-active .mobile-drawer-overlay {
     display: block;
   }
 }
 
 /* Tasks Sidebar and Card layout styling */
 .tasks-layout-wrapper {
   display: flex;
   gap: 24px;
   align-items: flex-start;
   margin-top: 16px;
 }
 
 .tasks-left-sidebar {
   width: 200px;
   flex-shrink: 0;
   display: flex;
   flex-direction: column;
   gap: 4px;
 }
 
 .tasks-sidebar-item {
   display: flex;
   justify-content: space-between;
   align-items: center;
   padding: 10px 14px;
   border-radius: 8px;
   color: #475569;
   font-weight: 700;
   font-size: 13px;
   background: transparent;
   border: none;
   cursor: pointer;
   width: 100%;
   text-align: left;
   transition: all 0.15s ease;
 }
 
 .tasks-sidebar-item:hover {
   background: var(--crm-hover);
   color: var(--crm-primary);
 }
 
 .tasks-sidebar-item.active {
   background: var(--crm-primary);
   color: #ffffff;
 }
 
 .tasks-sidebar-badge {
   font-size: 11px;
   font-weight: 750;
   padding: 2px 8px;
   border-radius: 999px;
   background: #f1f5f9;
   color: #475569;
 }
 
 .tasks-sidebar-item.active .tasks-sidebar-badge {
   background: rgba(255, 255, 255, 0.2);
   color: #ffffff;
 }
 
 .tasks-right-content {
   flex: 1;
   display: flex;
   flex-direction: column;
   gap: 16px;
 }
 
 .tasks-toolbar {
   background: var(--crm-card);
   border: 1px solid var(--crm-border);
   border-radius: 12px;
   padding: 12px;
   display: flex;
   gap: 10px;
   align-items: center;
   flex-wrap: wrap;
 }
 
 .task-row-card {
   background: var(--crm-card);
   border: 1px solid var(--crm-border);
   border-radius: 12px;
   padding: 16px;
   display: flex;
   align-items: center;
   gap: 16px;
   cursor: pointer;
   transition: all 0.15s ease;
 }
 
 .task-row-card:hover {
   border-color: var(--crm-primary);
   box-shadow: 0 4px 12px rgba(37, 99, 235, 0.05);
   background: var(--crm-hover);
 }
 
 .task-row-checkbox {
   width: 18px;
   height: 18px;
   border-radius: 4px;
   cursor: pointer;
   border: 2px solid #94a3b8;
   display: flex;
   align-items: center;
   justify-content: center;
   flex-shrink: 0;
   transition: all 0.1s ease;
 }
 
 .task-row-checkbox.completed {
   border-color: #10b981;
   background-color: #10b981;
 }
 
 .task-row-checkbox i {
   color: white;
   font-size: 12px;
 }
 
 .empty-state-card {
   display: flex;
   flex-direction: column;
   align-items: center;
   justify-content: center;
   padding: 60px 20px;
   text-align: center;
   border: 1px dashed var(--crm-border);
   border-radius: 16px;
   background: var(--crm-card);
   color: #64748b;
 }
 
 .empty-state-icon {
   font-size: 48px;
   color: #cbd5e1;
   margin-bottom: 16px;
 }
 
 @media (max-width: 768px) {
    .tasks-layout-wrapper {
      flex-direction: column;
    }
    .tasks-left-sidebar {
      width: 100%;
      flex-direction: row;
      flex-wrap: wrap;
    }
    .tasks-sidebar-item {
      width: auto;
      flex: 1 1 120px;
    }
  }
  
  /* Team Section layout styling */
  .team-layout-wrapper {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    margin-top: 16px;
  }
  
  .team-left-sidebar {
    width: 220px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  
  .team-dept-card {
    background: var(--crm-card);
    border: 1px solid var(--crm-border);
    border-radius: 12px;
    padding: 12px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  
  .team-dept-card:hover, .team-dept-card.active {
    border-color: var(--crm-primary);
    background: var(--crm-hover);
  }
  
  .team-dept-card.active {
    border-color: var(--crm-primary);
    background-color: var(--crm-hover);
    box-shadow: 0 0 0 1px var(--crm-primary);
  }
  
  .team-dept-name {
    font-weight: 700;
    font-size: 13px;
    color: var(--crm-dark);
    margin-bottom: 2px;
  }
  
  .team-dept-count {
    font-size: 11px;
    color: #64748b;
    font-weight: 650;
  }
  
  .team-right-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .team-grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
  
  .team-member-card {
    background: var(--crm-card);
    border: 1px solid var(--crm-border);
    border-radius: 16px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    transition: all 0.15s ease;
    position: relative;
  }
  
  .team-member-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
    border-color: var(--crm-primary);
  }
  
  .member-card-photo {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    object-fit: cover;
    margin-bottom: 12px;
  }
  
  .member-card-initials {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    background: #eff6ff;
    color: var(--crm-primary);
    font-size: 24px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
    border: 2px solid var(--crm-primary);
  }
  
  .member-card-name {
    font-size: 15px;
    font-weight: 800;
    color: var(--crm-dark);
    margin-bottom: 4px;
  }
  
  .member-card-designation {
    font-size: 12px;
    font-weight: 700;
    color: var(--crm-primary);
    margin-bottom: 2px;
  }
  
  .member-card-dept {
    font-size: 11.5px;
    color: #64748b;
    font-weight: 600;
    margin-bottom: 10px;
  }
  
  .member-card-meta {
    font-size: 11px;
    color: #475569;
    font-weight: 600;
    margin-bottom: 12px;
    width: 100%;
    border-top: 1px solid #f1f5f9;
    padding-top: 10px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .member-status-indicator {
    font-size: 11px;
    font-weight: 750;
    display: flex;
    align-items: center;
    gap: 4px;
    justify-content: center;
    margin-bottom: 12px;
  }
  
  .member-status-indicator.online { color: #10b981; }
  .member-status-indicator.away { color: #eab308; }
  .member-status-indicator.offline { color: #64748b; }
  
  @media (max-width: 768px) {
    .team-layout-wrapper {
      flex-direction: column;
    }
    .team-left-sidebar {
      width: 100%;
      flex-direction: row;
      flex-wrap: wrap;
    }
  }

  /* Split Calendar Layout Styles */
  .calendar-layout-wrapper {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    margin-top: 16px;
  }
  
  .calendar-left-main {
    flex: 7;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  
  .calendar-right-side {
    flex: 3;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }

  .border-start-custom {
    border-left-width: 4px !important;
  }

  @media (max-width: 992px) {
    .calendar-layout-wrapper {
      flex-direction: column;
    }
    .calendar-left-main,
    .calendar-right-side {
      width: 100%;
      flex: none;
    }
  }

  /* Notifications Layout Styles */
  .notif-layout-wrapper {
    display: flex;
    gap: 24px;
    align-items: flex-start;
    margin-top: 16px;
  }
  
  .notif-main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  .notif-side-summary {
    width: 260px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  
  .notif-filter-tabs {
    display: flex;
    gap: 8px;
    border-bottom: 1px solid var(--crm-border);
    padding-bottom: 8px;
    flex-wrap: wrap;
  }
  
  .notif-filter-tab {
    background: transparent;
    border: none;
    padding: 8px 16px;
    font-weight: 700;
    font-size: 13px;
    color: #64748b;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.15s ease;
  }
  
  .notif-filter-tab:hover {
    background: var(--crm-hover);
    color: var(--crm-primary);
  }
  
  .notif-filter-tab.active {
    background: var(--crm-primary);
    color: #ffffff;
  }
  
  .notif-badge-blue {
    background: var(--crm-primary);
    color: #ffffff;
    font-size: 10px;
    font-weight: 800;
    padding: 1px 6px;
    border-radius: 999px;
    display: inline-block;
  }
  
  .notif-filter-tab.active .notif-badge-blue {
    background: rgba(255, 255, 255, 0.2);
  }
  
  .notif-card-item {
    background: var(--crm-card);
    border: 1px solid var(--crm-border);
    border-radius: 12px;
    padding: 16px;
    display: flex;
    gap: 16px;
    align-items: flex-start;
    transition: all 0.15s ease;
  }
  
  .notif-card-item:hover {
    border-color: var(--crm-primary);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.03);
  }
  
  .notif-card-item.unread {
    background: #f8fafc;
    border-left: 4px solid var(--crm-primary);
  }
  
  .notif-icon-box {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }
  
  .notif-card-body {
    flex: 1;
  }
  
  .notif-card-title {
    font-size: 13.5px;
    font-weight: 800;
    color: var(--crm-dark);
    margin-bottom: 4px;
  }
  
  .notif-card-desc {
    font-size: 12.5px;
    color: #475569;
    line-height: 1.5;
    margin-bottom: 8px;
  }
  
  .notif-card-meta {
    display: flex;
    gap: 12px;
    align-items: center;
    font-size: 11px;
    color: #64748b;
    font-weight: 650;
  }
  
  .notif-priority-badge {
    font-size: 9px;
    font-weight: 850;
    text-transform: uppercase;
    padding: 1px 6px;
    border-radius: 4px;
  }
  
  .notif-priority-badge.high { background: #fee2e2; color: #ef4444; }
  .notif-priority-badge.medium { background: #fef3c7; color: #d97706; }
  .notif-priority-badge.low { background: #f1f5f9; color: #64748b; }
  
  .notif-actions-panel {
    display: flex;
    gap: 6px;
    margin-left: auto;
  }
  
  .notif-action-btn {
    background: transparent;
    border: 1px solid var(--crm-border);
    width: 28px;
    height: 28px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-size: 13px;
    transition: all 0.1s ease;
  }
  
  .notif-action-btn:hover {
    background: var(--crm-hover);
    color: var(--crm-primary);
    border-color: var(--crm-primary);
  }
  
  .notif-action-btn.btn-delete:hover {
    color: #ef4444;
    border-color: #fee2e2;
    background: #fff5f5;
  }
  
  }
  
  /* Light theme only — dark mode removed */
  
  @media (max-width: 768px) {
    .notif-layout-wrapper {
      flex-direction: column;
    }
    .notif-side-summary {
      width: 100%;
    }
  }
`}</style>

      <div className={`crm-dashboard-layout ${sidebarCollapsed ? "collapsed-sidebar" : ""} ${mobileSidebarActive ? "mobile-sidebar-active" : ""}`}>
        
        {/* Backdrop for mobile */}
        {mobileSidebarActive && <div className="mobile-drawer-overlay" onClick={() => setMobileSidebarActive(false)}></div>}

        {/* 1. TOP NAVIGATION */}
        <header className="crm-top-navbar" style={{
        height: "72px",
        borderBottom: "1px solid var(--crm-border)",
        boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
        background: "var(--crm-card)"
      }}>
          <div className="brand-section" style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          paddingLeft: "24px"
        }}>
            <button className="nav-hamburger-btn" style={{
            background: "transparent",
            border: "none",
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "var(--crm-dark)",
            transition: "background 0.2s"
          }} onClick={() => {
            setSidebarCollapsed(!sidebarCollapsed);
            setMobileSidebarActive(!mobileSidebarActive);
          }}>
              <i className={`bi ${sidebarCollapsed ? "bi-list" : "bi-x-lg"} d-none d-md-inline-block`} style={{
              fontSize: "22px",
              lineHeight: 1
            }}></i>
              <i className={`bi ${mobileSidebarActive ? "bi-x-lg" : "bi-list"} d-inline-block d-md-none`} style={{
              fontSize: "22px",
              lineHeight: 1
            }}></i>
            </button>
            <span style={{
            fontSize: "28px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            lineHeight: 1,
            letterSpacing: "-0.02em"
          }}>
              {companySettings?.companyLogo && <img src={companySettings.companyLogo} alt="Logo" style={{
              width: "32px",
              height: "32px",
              objectFit: "contain",
              marginRight: "8px",
              borderRadius: "4px"
            }} />}
              <span style={{
              color: "#2563eb"
            }}>{companySettings?.companyName ? companySettings.companyName.split(" ")[0] : "CRM"}</span>
              <span style={{
              color: "var(--crm-dark)",
              marginLeft: "4px"
            }}>
                {companySettings?.companyName ? companySettings.companyName.substring(companySettings.companyName.split(" ")[0].length).trim() : "Platform"}
              </span>
            </span>
          </div>

          <div className="nav-right-controls" style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          paddingRight: "24px"
        }}>

            {/* Admin profile widget - dynamically binds from unified profile state */}
            <div className="profile-trigger" onClick={() => setShowProfileMenu(!showProfileMenu)} style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            height: "40px"
          }}>
              <div className="avatar-circle" style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: "700",
              background: "var(--crm-hover)",
              color: "var(--crm-primary)",
              overflow: "hidden"
            }}>
                {profile && profile.avatar ? <img src={profile.avatar} alt="Profile" style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                objectFit: "cover"
              }} /> : `${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}`}
              </div>
              <div className="profile-name-text d-none d-lg-block" style={{
              fontSize: "13.5px",
              fontWeight: "700",
              color: "var(--crm-dark)"
            }}>
                {profile?.displayName || `${profile?.firstName || ""} ${profile?.lastName || ""}`}
              </div>
              <i className="bi bi-chevron-down d-none d-sm-inline-block" style={{
              fontSize: "11px",
              color: "#94a3b8"
            }}></i>

              {showProfileMenu && <div className="controls-dropdown-panel profile" style={{
              top: "60px",
              right: "24px"
            }}>
                  <div className="dropdown-header-label">Account Options</div>
                  <button className="dropdown-row-link" onClick={() => {
                setActiveMenu("me");
                setShowProfileMenu(false);
              }} style={{
                border: "none",
                background: "transparent",
                width: "100%",
                textAlign: "left"
              }}>
                    <i className="bi bi-person"></i> My Profile
                  </button>
                  <button className="dropdown-row-link" onClick={() => {
                setActiveMenu("settings");
                setShowProfileMenu(false);
              }} style={{
                border: "none",
                background: "transparent",
                width: "100%",
                textAlign: "left"
              }}>
                    <i className="bi bi-gear"></i> Settings
                  </button>
                  <button className="dropdown-row-link" onClick={() => {
                alert("CRM Support Help Center: Contact support at support@crmplatform.internal or dial 1-800-CRM-PLATFORM.");
                setShowProfileMenu(false);
              }} style={{
                border: "none",
                background: "transparent",
                width: "100%",
                textAlign: "left"
              }}>
                    <i className="bi bi-question-circle"></i> Help
                  </button>
                  <button className="dropdown-row-link logout-btn" onClick={handleLogout} style={{
                border: "none",
                background: "transparent",
                width: "100%",
                textAlign: "left"
              }}>
                    <i className="bi bi-box-arrow-right"></i> Logout
                  </button>
                </div>}
            </div>
          </div>
        </header>

        {/* 2. LEFT SIDEBAR */}
        <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} onLogout={handleLogout} setMobileActive={setMobileSidebarActive} />

        {/* MAIN VIEWPORT */}
        <main className="crm-viewport-content">

          {/* VIEW: DASHBOARD TAB — Employee Workspace */}
          {activeMenu === "dashboard" && <>
              <style>{`
                /* ── Employee Workspace Dashboard ── */
                .ew-root {
                  display: flex;
                  gap: 20px;
                  align-items: flex-start;
                  padding: 24px;
                  background: #f5f7fb;
                  min-height: 100%;
                  box-sizing: border-box;
                }

                /* LEFT COLUMN */
                .ew-left {
                  width: 280px;
                  min-width: 260px;
                  display: flex;
                  flex-direction: column;
                  gap: 14px;
                }

                /* RIGHT COLUMN */
                .ew-right {
                  flex: 1;
                  display: flex;
                  flex-direction: column;
                  gap: 16px;
                  min-width: 0;
                }

                /* Card base */
                .ew-card {
                  background: #ffffff;
                  border-radius: 14px;
                  box-shadow: 0 1px 6px rgba(15,23,42,0.06);
                  border: 1px solid #eef0f6;
                  overflow: hidden;
                }

                /* ── Profile Card ── */
                .ew-profile-card {
                  padding: 24px 20px 20px;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  text-align: center;
                }
                .ew-avatar {
                  width: 80px;
                  height: 80px;
                  border-radius: 50%;
                  object-fit: cover;
                  background: linear-gradient(135deg, #2563eb, #60a5fa);
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 26px;
                  font-weight: 800;
                  color: #fff;
                  letter-spacing: -1px;
                  margin-bottom: 12px;
                  flex-shrink: 0;
                }
                .ew-profile-name {
                  font-size: 15.5px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0 0 3px;
                  line-height: 1.3;
                }
                .ew-profile-designation {
                  font-size: 12px;
                  color: #2563eb;
                  font-weight: 600;
                  margin: 0 0 2px;
                }
                .ew-profile-dept {
                  font-size: 11.5px;
                  color: #64748b;
                  font-weight: 500;
                  margin: 0 0 14px;
                }
                .ew-status-badge {
                  display: inline-flex;
                  align-items: center;
                  gap: 5px;
                  background: #ecfdf5;
                  color: #059669;
                  font-size: 11px;
                  font-weight: 700;
                  padding: 3px 10px;
                  border-radius: 20px;
                  margin-bottom: 16px;
                }
                .ew-status-dot {
                  width: 7px;
                  height: 7px;
                  border-radius: 50%;
                  background: #10b981;
                }
                .ew-divider {
                  width: 100%;
                  height: 1px;
                  background: #f1f5f9;
                  margin: 4px 0 14px;
                }
                .ew-info-grid {
                  width: 100%;
                  text-align: left;
                  display: flex;
                  flex-direction: column;
                  gap: 9px;
                }
                .ew-info-row {
                  display: flex;
                  flex-direction: column;
                  gap: 1px;
                }
                .ew-info-label {
                  font-size: 10px;
                  color: #94a3b8;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.5px;
                }
                .ew-info-value {
                  font-size: 12.5px;
                  color: #334155;
                  font-weight: 500;
                  word-break: break-word;
                }
                .ew-info-value.empty {
                  color: #cbd5e1;
                  font-style: italic;
                }

                /* ── Mini Stat Cards (2x2 grid) ── */
                .ew-mini-stats {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 10px;
                }
                .ew-mini-card {
                  background: #ffffff;
                  border-radius: 12px;
                  box-shadow: 0 1px 5px rgba(15,23,42,0.05);
                  border: 1px solid #eef0f6;
                  padding: 13px 12px;
                  display: flex;
                  flex-direction: column;
                  gap: 4px;
                }
                .ew-mini-label {
                  font-size: 10px;
                  color: #94a3b8;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.4px;
                }
                .ew-mini-value {
                  font-size: 22px;
                  font-weight: 800;
                  color: #0f172a;
                  line-height: 1;
                }

                /* ── Work Summary Card ── */
                .ew-summary-card {
                  padding: 20px 24px;
                }
                .ew-summary-header {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 18px;
                }
                .ew-summary-title {
                  font-size: 14px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0;
                }
                .ew-summary-date {
                  font-size: 12px;
                  color: #64748b;
                  font-weight: 500;
                }
                .ew-summary-grid {
                  display: grid;
                  grid-template-columns: repeat(3, 1fr);
                  gap: 14px;
                }
                .ew-summary-item {
                  background: #f8fafc;
                  border-radius: 10px;
                  padding: 13px 14px;
                  border: 1px solid #f1f5f9;
                }
                .ew-summary-item-label {
                  font-size: 10.5px;
                  color: #94a3b8;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.4px;
                  margin-bottom: 5px;
                }
                .ew-summary-item-value {
                  font-size: 24px;
                  font-weight: 800;
                  color: #0f172a;
                  line-height: 1;
                }

                /* ── Progress Row ── */
                .ew-progress-row {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 16px;
                }
                .ew-progress-card {
                  padding: 20px 22px;
                }
                .ew-progress-title {
                  font-size: 13.5px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0 0 4px;
                }
                .ew-progress-sub {
                  font-size: 11px;
                  color: #94a3b8;
                  font-weight: 500;
                  margin: 0 0 16px;
                }
                .ew-progress-bar-wrap {
                  height: 8px;
                  background: #f1f5f9;
                  border-radius: 99px;
                  overflow: hidden;
                  margin-bottom: 8px;
                }
                .ew-progress-bar-fill {
                  height: 100%;
                  border-radius: 99px;
                  transition: width 0.4s ease;
                }
                .ew-progress-pct {
                  font-size: 13px;
                  font-weight: 700;
                  color: #334155;
                }

                /* ── Leave / Team Row ── */
                .ew-two-col {
                  display: grid;
                  grid-template-columns: 1fr 1fr;
                  gap: 16px;
                }
                .ew-leave-card {
                  padding: 18px 22px;
                  min-height: 160px;
                }
                .ew-leave-title {
                  font-size: 13.5px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0 0 16px;
                }
                .ew-empty-state {
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  gap: 8px;
                  padding: 24px 0 8px;
                }
                .ew-empty-icon {
                  width: 44px;
                  height: 44px;
                  background: #f1f5f9;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: #94a3b8;
                  font-size: 20px;
                }
                .ew-empty-text {
                  font-size: 12px;
                  color: #94a3b8;
                  font-weight: 500;
                  text-align: center;
                }

                /* ── Holiday Card ── */
                .ew-holiday-card {
                  padding: 20px 24px;
                  display: flex;
                  align-items: center;
                  gap: 28px;
                }
                .ew-circle-wrap {
                  position: relative;
                  width: 90px;
                  height: 90px;
                  flex-shrink: 0;
                }
                .ew-circle-bg {
                  fill: none;
                  stroke: #e2e8f0;
                  stroke-width: 8;
                }
                .ew-circle-fill {
                  fill: none;
                  stroke: #2563eb;
                  stroke-width: 8;
                  stroke-linecap: round;
                  stroke-dasharray: 220;
                  stroke-dashoffset: 220;
                  transition: stroke-dashoffset 0.6s ease;
                  transform: rotate(-90deg);
                  transform-origin: center;
                }
                .ew-circle-label {
                  position: absolute;
                  inset: 0;
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                }
                .ew-circle-num {
                  font-size: 20px;
                  font-weight: 800;
                  color: #0f172a;
                  line-height: 1;
                }
                .ew-circle-sub {
                  font-size: 9px;
                  color: #94a3b8;
                  font-weight: 600;
                  text-transform: uppercase;
                  letter-spacing: 0.4px;
                }
                .ew-holiday-info {
                  flex: 1;
                }
                .ew-holiday-title {
                  font-size: 14px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0 0 10px;
                }
                .ew-holiday-stats {
                  display: flex;
                  gap: 20px;
                  margin-bottom: 14px;
                }
                .ew-holiday-stat {
                  display: flex;
                  flex-direction: column;
                  gap: 2px;
                }
                .ew-holiday-stat-label {
                  font-size: 10px;
                  color: #94a3b8;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.4px;
                }
                .ew-holiday-stat-val {
                  font-size: 18px;
                  font-weight: 800;
                  color: #0f172a;
                }
                .ew-btn-primary {
                  background: #2563eb;
                  color: #fff;
                  border: none;
                  border-radius: 8px;
                  padding: 8px 18px;
                  font-size: 12.5px;
                  font-weight: 700;
                  cursor: pointer;
                  transition: background 0.2s;
                }
                .ew-btn-primary:hover:not(:disabled) { background: #1d4ed8; }
                .ew-btn-primary:disabled {
                  background: #cbd5e1;
                  cursor: not-allowed;
                }

                /* ── Events Card ── */
                .ew-events-card {
                  padding: 20px 24px;
                }
                .ew-events-header {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  margin-bottom: 6px;
                }
                .ew-events-title {
                  font-size: 13.5px;
                  font-weight: 800;
                  color: #0f172a;
                  margin: 0;
                }
                .ew-events-sub {
                  font-size: 11px;
                  color: #94a3b8;
                  margin: 0 0 16px;
                }
                .ew-btn-outline {
                  background: transparent;
                  color: #2563eb;
                  border: 1.5px solid #2563eb;
                  border-radius: 8px;
                  padding: 7px 16px;
                  font-size: 12px;
                  font-weight: 700;
                  cursor: pointer;
                  transition: all 0.2s;
                }
                .ew-btn-outline:hover:not(:disabled) {
                  background: #2563eb;
                  color: #fff;
                }
                .ew-btn-outline:disabled {
                  color: #cbd5e1;
                  border-color: #e2e8f0;
                  cursor: not-allowed;
                }

                @media (max-width: 900px) {
                  .ew-root { flex-direction: column; }
                  .ew-left { width: 100%; }
                  .ew-summary-grid { grid-template-columns: repeat(2, 1fr); }
                  .ew-progress-row, .ew-two-col { grid-template-columns: 1fr; }
                  .ew-holiday-card { flex-direction: column; text-align: center; }
                }
              `}</style>

              <div className="ew-root">

                {/* ════════════ LEFT COLUMN ════════════ */}
                <div className="ew-left">

                  {/* Profile Card */}
                  <div className="ew-card ew-profile-card">
                    {/* Avatar */}
                    {profile?.avatar ? <img src={profile.avatar} alt="avatar" className="ew-avatar" style={{
                  display: "flex"
                }} /> : <div className="ew-avatar">
                        {`${profile?.firstName?.[0] || ""}${profile?.lastName?.[0] || ""}` || "U"}
                      </div>}

                    <p className="ew-profile-name">
                      {profile?.displayName || `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() || "Employee Name"}
                    </p>
                    <p className="ew-profile-designation">{profile?.designation || "—"}</p>
                    <p className="ew-profile-dept">{profile?.department || "—"}</p>

                    <div className="ew-status-badge">
                      <span className="ew-status-dot" />
                      {profile?.employmentStatus || "Active"}
                    </div>

                    <div className="ew-divider" />

                    <div className="ew-info-grid">
                      {[{
                    label: "Employee ID",
                    value: profile?.employeeId
                  }, {
                    label: "Company",
                    value: profile?.company
                  }, {
                    label: "Office Location",
                    value: profile?.officeLocation
                  }, {
                    label: "Official Email",
                    value: profile?.officialEmail
                  }, {
                    label: "Phone Number",
                    value: profile?.phoneNumber
                  }, {
                    label: "Joining Date",
                    value: profile?.joiningDate
                  }, {
                    label: "Reporting Manager",
                    value: profile?.reportingManager
                  }, {
                    label: "Employment Type",
                    value: profile?.employmentType
                  }].map(({
                    label,
                    value
                  }) => <div className="ew-info-row" key={label}>
                          <span className="ew-info-label">{label}</span>
                          <span className={`ew-info-value ${!value ? "empty" : ""}`}>
                            {value || "Not set"}
                          </span>
                        </div>)}
                    </div>
                  </div>

                  {/* 4 Mini Stat Cards */}
                  <div className="ew-mini-stats">
                    {[{
                  label: "Leaves This Year",
                  value: employeeStats?.leavesThisYear ?? 0
                }, {
                  label: "Overdue Tasks",
                  value: employeeStats?.overdueTasks ?? 0
                }, {
                  label: "Overtime (hrs)",
                  value: employeeStats?.overtimeHours ?? 0
                }, {
                  label: "Projects",
                  value: employeeStats?.projects ?? 0
                }].map(({
                  label,
                  value
                }) => <div className="ew-mini-card" key={label}>
                        <span className="ew-mini-label">{label}</span>
                        <span className="ew-mini-value">{value}</span>
                      </div>)}
                  </div>

                </div>

                {/* ════════════ RIGHT COLUMN ════════════ */}
                <div className="ew-right">

                  {/* ROW 1 — Today's Work Summary */}
                  <div className="ew-card ew-summary-card">
                    <div className="ew-summary-header">
                      <h3 className="ew-summary-title">Today's Work Summary</h3>
                      <span className="ew-summary-date">
                        {new Date().toLocaleDateString("en-IN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                      </span>
                    </div>
                    <div className="ew-summary-grid">
                      {[{
                    label: "Today's Meetings",
                    value: workSummary?.todaysMeetings ?? 0
                  }, {
                    label: "Pending Tasks",
                    value: workSummary?.pendingTasks ?? 0
                  }, {
                    label: "Open Deals",
                    value: workSummary?.openDeals ?? 0
                  }, {
                    label: "Upcoming Events",
                    value: workSummary?.upcomingEvents ?? 0
                  }, {
                    label: "Recent Activity",
                    value: workSummary?.recentActivity ?? 0
                  }, {
                    label: "Notifications",
                    value: workSummary?.notifications ?? 0
                  }].map(({
                    label,
                    value
                  }) => <div className="ew-summary-item" key={label}>
                          <div className="ew-summary-item-label">{label}</div>
                          <div className="ew-summary-item-value">{value}</div>
                        </div>)}
                    </div>
                  </div>

                  {/* ROW 2 — Productivity + Attendance */}
                  <div className="ew-progress-row">
                    <div className="ew-card ew-progress-card">
                      <p className="ew-progress-title">Productivity</p>
                      <p className="ew-progress-sub">Weekly performance score</p>
                      <div className="ew-progress-bar-wrap">
                        <div className="ew-progress-bar-fill" style={{
                      width: `${productivity?.weeklyPercent ?? 0}%`,
                      background: "#2563eb"
                    }} />
                      </div>
                      <span className="ew-progress-pct">{productivity?.weeklyPercent ?? 0}%</span>
                    </div>

                    <div className="ew-card ew-progress-card">
                      <p className="ew-progress-title">Attendance</p>
                      <p className="ew-progress-sub">Monthly attendance rate</p>
                      <div className="ew-progress-bar-wrap">
                        <div className="ew-progress-bar-fill" style={{
                      width: `${attendance?.monthlyPercent ?? 0}%`,
                      background: "#10b981"
                    }} />
                      </div>
                      <span className="ew-progress-pct">{attendance?.monthlyPercent ?? 0}%</span>
                    </div>
                  </div>

                  {/* ROW 3 — Team Members on Leave + Leave Requests */}
                  <div className="ew-two-col">
                    <div className="ew-card ew-leave-card">
                      <h4 className="ew-leave-title">Team Members On Leave</h4>
                      {!leaveData?.teamOnLeave || leaveData.teamOnLeave.length === 0 ? <div className="ew-empty-state">
                          <div className="ew-empty-icon"><i className="bi bi-people" /></div>
                          <span className="ew-empty-text">No employees on leave</span>
                        </div> : leaveData.teamOnLeave.map(m => <div key={m.id} style={{
                    fontSize: "13px",
                    padding: "6px 0",
                    borderBottom: "1px solid #f1f5f9"
                  }}>
                            {m.name} — <span style={{
                      color: "#94a3b8"
                    }}>{m.type}</span>
                          </div>)}
                    </div>

                    <div className="ew-card ew-leave-card">
                      <h4 className="ew-leave-title">Leave Requests</h4>
                      {!leaveData?.requests || leaveData.requests.length === 0 ? <div className="ew-empty-state">
                          <div className="ew-empty-icon"><i className="bi bi-calendar-x" /></div>
                          <span className="ew-empty-text">No leave requests</span>
                        </div> : leaveData.requests.map(r => <div key={r.id} style={{
                    fontSize: "13px",
                    padding: "6px 0",
                    borderBottom: "1px solid #f1f5f9"
                  }}>
                            {r.type} — <span style={{
                      color: "#94a3b8"
                    }}>{r.status}</span>
                          </div>)}
                    </div>
                  </div>

                  {/* ROW 4 — Holiday / Leave Balance */}
                  <div className="ew-card ew-holiday-card">
                    {/* Circular progress */}
                    <div className="ew-circle-wrap">
                      <svg viewBox="0 0 90 90" width="90" height="90">
                        <circle className="ew-circle-bg" cx="45" cy="45" r="35" />
                        <circle className="ew-circle-fill" cx="45" cy="45" r="35" style={{
                      strokeDashoffset: 220 - 220 * ((leaveBalance?.remainingLeave ?? 0) / Math.max(leaveBalance?.earnedLeave ?? 1, 1))
                    }} />
                      </svg>
                      <div className="ew-circle-label">
                        <span className="ew-circle-num">{leaveBalance?.remainingLeave ?? 0}</span>
                        <span className="ew-circle-sub">Left</span>
                      </div>
                    </div>

                    <div className="ew-holiday-info">
                      <h4 className="ew-holiday-title">Holiday & Leave Balance</h4>
                      <div className="ew-holiday-stats">
                        <div className="ew-holiday-stat">
                          <span className="ew-holiday-stat-label">Remaining Leave</span>
                          <span className="ew-holiday-stat-val">{leaveBalance?.remainingLeave ?? 0}</span>
                        </div>
                        <div className="ew-holiday-stat">
                          <span className="ew-holiday-stat-label">Earned Leave</span>
                          <span className="ew-holiday-stat-val">{leaveBalance?.earnedLeave ?? 0}</span>
                        </div>
                      </div>
                      <button className="ew-btn-primary" disabled>
                        Request Leave
                      </button>
                    </div>
                  </div>

                  {/* ROW 5 — Other Events */}
                  <div className="ew-card ew-events-card">
                    <div className="ew-events-header">
                      <h4 className="ew-events-title">Other Events</h4>
                      <button className="ew-btn-outline" disabled>Request Event</button>
                    </div>
                    <p className="ew-events-sub">Track your additional leave types and custom events</p>
                    {(!otherEvents || otherEvents.length === 0) && <div className="ew-empty-state" style={{
                  paddingBottom: "16px"
                }}>
                        <div className="ew-empty-icon"><i className="bi bi-calendar2-event" /></div>
                        <span className="ew-empty-text">No upcoming events</span>
                      </div>}
                  </div>

                </div>
              </div>
            </>}
          {/* VIEW: ME PROFILE TAB */}
          {activeMenu === "me" && <MeProfile profile={profile} onSave={handleSaveProfile} onCancel={() => setActiveMenu("dashboard")} />}

          {/* VIEW: NEWS TAB */}
          {activeMenu === "news" && <NewsPage />}

          {/* VIEW: CALENDAR TAB */}
          {activeMenu === "calendar" && <CalendarPage events={events} onAddEvent={handleAddEvent} onUpdateEvent={handleUpdateEvent} onDeleteEvent={handleDeleteEvent} profile={profile} />}

          {/* VIEW: SYSTEM SETTINGS TAB */}
          {activeMenu === "settings" && <SettingsPage profile={profile} onSaveSettings={handleSaveSettings} />}

          {/* VIEW: TASKS TAB */}
          {activeMenu === "tasks" && <TasksPage tasks={tasks} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask} onDeleteTask={handleDeleteTask} profile={profile} />}

          {/* VIEW: TEAM TAB */}
          {activeMenu === "team" && <TeamPage teamMembers={teamMembers} onAddMember={handleAddMember} onUpdateMember={handleUpdateMember} onDeleteMember={handleDeleteMember} />}

          {/* VIEW: NOTIFICATIONS TAB */}
          {activeMenu === "notifications" && <NotificationsPage notifications={notifications} onMarkAllRead={handleMarkAllNotifsRead} onUpdateNotification={handleUpdateNotification} onDeleteNotification={handleDeleteNotification} setActiveMenu={setActiveMenu} />}

          {/* VIEW: DOCUMENTS TAB */}
          {activeMenu === "documents" && <DocumentsPage documents={documents} onUpload={handleUploadDocument} onCreateFolder={handleCreateFolder} onDelete={handleDeleteDocument} onUpdate={handleUpdateDocument} profile={profile} />}

          {/* VIEW: OTHER WORKSPACE PLACEHOLDERS */}
          {activeMenu !== "dashboard" && activeMenu !== "me" && activeMenu !== "news" && activeMenu !== "settings" && activeMenu !== "calendar" && activeMenu !== "tasks" && activeMenu !== "team" && activeMenu !== "notifications" && activeMenu !== "documents" && <div className="dashboard-card-flat text-center py-5">
              <h3><i className="bi bi-lock-fill text-muted"></i> {activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)} Section</h3>
              <p className="text-muted mt-2">This module is coming soon.</p>
            </div>}
        </main>
      </div>
    </>;
};
export default Dashboard;