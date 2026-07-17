import React, { useState, useEffect, useRef } from "react";

const getEventColor = (type, status) => {
  if (status === "Completed") return "#10b981"; // Green (Completed)
  if (status === "Missed") return "#ef4444"; // Red (Missed)
  switch (type) {
    case "Meeting": return "#2563eb";
    case "Reminder": return "#eab308";
    case "Follow-up": return "#f97316";
    case "Demo": return "#a855f7";
    case "Call": return "#f97316";
    default: return "#64748b";
  }
};

const getEventBootstrapIcon = type => {
  switch (type) {
    case "Meeting": return "bi-people";
    case "Reminder": return "bi-alarm";
    case "Follow-up": return "bi-journal-check";
    case "Demo": return "bi-laptop";
    case "Call": return "bi-telephone";
    default: return "bi-calendar-event";
  }
};

// ----------------------------------------------------
// SIMPLE CRM INTERACTIVE CALENDAR COMPONENT (WITH CRUD)
// ----------------------------------------------------
const CalendarPage = ({
  events,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  profile
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");

  // Selection states
  const [selectedDay, setSelectedDay] = useState("2026-07-14");
  const [activeEvent, setActiveEvent] = useState(null);

  // Modal Visibility
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Forms States
  const [newEventForm, setNewEventForm] = useState({
    title: "",
    description: "",
    type: "Meeting",
    date: "2026-07-14",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    customer: "",
    priority: "Medium",
    status: "Pending",
    assignedTo: profile?.firstName ? `${profile.firstName} ${profile.lastName}` : "Pilli Keshav Rao",
    location: ""
  });
  const [editEventForm, setEditEventForm] = useState({
    title: "",
    description: "",
    type: "Meeting",
    date: "2026-07-14",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    customer: "",
    priority: "Medium",
    status: "Pending",
    assignedTo: "",
    location: ""
  });

  // Month structure generator (July 2026 Monthly Grid)
  const calendarCells = [];
  for (let i = 28; i <= 30; i++) {
    calendarCells.push({
      dayNum: i,
      dateStr: `2026-06-${i}`,
      inMonth: false
    });
  }
  for (let i = 1; i <= 31; i++) {
    const dayStr = i < 10 ? `0${i}` : `${i}`;
    calendarCells.push({
      dayNum: i,
      dateStr: `2026-07-${dayStr}`,
      inMonth: true
    });
  }
  for (let i = 1; i <= 8; i++) {
    calendarCells.push({
      dayNum: i,
      dateStr: `2026-08-0${i}`,
      inMonth: false
    });
  }

  // Handle Event Creation
  const handleCreateSubmit = e => {
    e.preventDefault();
    if (!newEventForm.title.trim()) return;
    onAddEvent({
      ...newEventForm,
      id: Date.now()
    });
    // Reset and close
    setNewEventForm({
      title: "",
      description: "",
      type: "Meeting",
      date: selectedDay,
      startTime: "09:00 AM",
      endTime: "10:00 AM",
      customer: "",
      priority: "Medium",
      status: "Pending",
      assignedTo: profile?.firstName ? `${profile.firstName} ${profile.lastName}` : "Pilli Keshav Rao",
      location: ""
    });
    setShowAddModal(false);
  };

  // Handle Event Update
  const handleEditSubmit = e => {
    e.preventDefault();
    if (!editEventForm.title.trim()) return;
    onUpdateEvent(editEventForm);
    setActiveEvent(editEventForm);
    setShowEditModal(false);
    setShowDetailsModal(true);
  };

  // Handle Event Deletion
  const handleDeleteConfirmSubmit = () => {
    if (activeEvent) {
      onDeleteEvent(activeEvent.id);
      setActiveEvent(null);
      setShowDeleteConfirm(false);
    }
  };

  // Toggle Completed status
  const handleToggleStatus = ev => {
    const updated = {
      ...ev,
      status: ev.status === "Completed" ? "Pending" : "Completed"
    };
    onUpdateEvent(updated);
    setActiveEvent(updated);
    setShowDetailsModal(false);
  };

  // Duplicate Event
  const handleDuplicateEvent = ev => {
    onAddEvent({
      ...ev,
      id: Date.now(),
      title: `${ev.title} (Copy)`
    });
    setShowDetailsModal(false);
  };

  // Quick Action triggers
  const triggerQuickAdd = type => {
    setNewEventForm(prev => ({
      ...prev,
      type,
      date: selectedDay
    }));
    setShowAddModal(true);
  };

  // Filter Logic (Search + Type dropdown)
  const filteredEvents = (events || []).filter(ev => {
    const matchesSearch = (ev.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || (ev.customer || "").toLowerCase().includes(searchQuery.toLowerCase()) || (ev.location || "").toLowerCase().includes(searchQuery.toLowerCase()) || (ev.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "All" || filterType === "Meetings" && ev.type === "Meeting" || filterType === "Calls" && ev.type === "Call" || filterType === "Demos" && ev.type === "Demo" || filterType === "Reminders" && ev.type === "Reminder" || filterType === "Follow-ups" && ev.type === "Follow-up";
    return matchesSearch && matchesFilter;
  });

  // Today's list (July 14, 2026)
  const todaysList = filteredEvents.filter(ev => ev.date === "2026-07-14").sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));

  // Upcoming list (after July 14, 2026)
  const upcomingList = filteredEvents.filter(ev => ev.date > "2026-07-14").sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  // Date Formatter helper: YYYY-MM-DD to "DD Month"
  const formatUpcomingDate = dateStr => {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const day = parseInt(parts[2], 10);
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthIdx = parseInt(parts[1], 10) - 1;
      return `${day} ${months[monthIdx] || ""}`;
    }
    return dateStr;
  };
  return <div className="dashboard-card-flat">
      
      {/* 1. Header & Controls */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-3 border-bottom">
        <div>
          <h3 className="mb-1" style={{
          fontSize: "16px",
          fontWeight: "800",
          textTransform: "uppercase",
          color: "var(--crm-dark)",
          letterSpacing: "0.02em"
        }}>
            Calendar
          </h3>
          <p className="text-muted mb-0" style={{
          fontSize: "12px"
        }}>
            Manage your meetings, follow-ups and reminders.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <div className="nav-search-bar" style={{
          width: "200px",
          background: "var(--crm-bg)",
          border: "1px solid var(--crm-border)"
        }}>
            <i className="bi bi-search"></i>
            <input type="text" className="nav-search-input" placeholder="Search Event..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          
          <select className="form-select btn-profile-secondary py-1 px-3" style={{
          width: "130px",
          fontSize: "12.5px",
          height: "36px",
          border: "1px solid var(--crm-border)"
        }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Meetings">Meetings</option>
            <option value="Calls">Calls</option>
            <option value="Demos">Demos</option>
            <option value="Reminders">Reminders</option>
            <option value="Follow-ups">Follow-ups</option>
          </select>

          <button className="btn-profile-primary" style={{
          padding: "8px 20px"
        }} onClick={() => {
          setNewEventForm(prev => ({
            ...prev,
            date: selectedDay
          }));
          setShowAddModal(true);
        }}>
            <i className="bi bi-plus-lg"></i> New Event
          </button>
        </div>
      </div>

      {/* 2. Split Workspace Layout */}
      <div className="calendar-layout-wrapper">
        
        {/* Left Hand Block: Grid Calendar (70%) */}
        <div className="calendar-left-main">
          <div className="calendar-grid-header">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="calendar-grid-body mb-4">
            {calendarCells.map((cell, idx) => {
            const dayEvents = filteredEvents.filter(ev => ev.date === cell.dateStr);
            const isSelected = selectedDay === cell.dateStr;
            const isToday = cell.dateStr === "2026-07-14";
            return <div key={idx} className={`calendar-grid-cell ${!cell.inMonth ? "out-of-month" : ""}`} style={isToday ? {
              border: "2px solid var(--crm-primary)",
              background: "rgba(37, 99, 235, 0.04)"
            } : isSelected ? {
              border: "1.5px dashed #cbd5e1"
            } : {}} onClick={() => {
              setSelectedDay(cell.dateStr);
              setNewEventForm(prev => ({
                ...prev,
                date: cell.dateStr
              }));
            }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="calendar-day-num" style={isToday ? {
                  fontWeight: "800",
                  color: "var(--crm-primary)"
                } : {}}>{cell.dayNum}</span>
                    {isToday && <span className="badge bg-primary" style={{
                  padding: "2px 5px",
                  fontSize: "8px",
                  fontWeight: "800"
                }}>TODAY</span>}
                  </div>
                  
                  {/* Event list rows inside cell */}
                  <div className="d-flex flex-column gap-1 overflow-hidden" style={{
                flex: 1
              }}>
                    {dayEvents.slice(0, 3).map(ev => <div key={ev.id} className="calendar-cell-event text-truncate" style={{
                  backgroundColor: ev.status === "Completed" ? "#e2e8f0" : getEventColor(ev.type, ev.status),
                  color: ev.status === "Completed" ? "#64748b" : "#ffffff",
                  textDecoration: ev.status === "Completed" ? "line-through" : "none",
                  cursor: "pointer"
                }} onClick={e => {
                  e.stopPropagation();
                  setActiveEvent(ev);
                  setShowDetailsModal(true);
                }}>
                        <i className={`bi ${getEventBootstrapIcon(ev.type)} me-1`}></i>
                        {ev.title}
                      </div>)}
                    {dayEvents.length > 3 && <span className="text-muted" style={{
                  fontSize: "8px",
                  fontWeight: "700"
                }}>+{dayEvents.length - 3} more</span>}
                  </div>
                </div>;
          })}
          </div>
        </div>

        {/* Right Hand Block: Schedule & Quick Controls (30%) */}
        <div className="calendar-right-side">
          
          {/* A. Upcoming Events list card */}
          <div className="p-3 border rounded-3 bg-light">
            <h4 style={{
            fontSize: "12px",
            fontWeight: "800",
            textTransform: "uppercase",
            color: "#475569",
            letterSpacing: "0.02em",
            marginBottom: "12px"
          }}>
              Upcoming Events
            </h4>
            <div className="d-flex flex-column gap-2">
              {upcomingList.length > 0 ? upcomingList.slice(0, 5).map(ev => <div key={ev.id} className="p-2 bg-white rounded border-start-custom border" style={{
              borderLeft: `4px solid ${getEventColor(ev.type, ev.status)}`,
              cursor: "pointer"
            }} onClick={() => {
              setActiveEvent(ev);
              setShowDetailsModal(true);
            }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <span style={{
                  fontSize: "11px",
                  fontWeight: "750"
                }} className="text-truncate">{ev.title}</span>
                      <span style={{
                  fontSize: "9px"
                }} className={`badge-priority ${ev.priority.toLowerCase()}`}>{ev.priority}</span>
                    </div>
                    <div className="d-flex justify-content-between mt-1 text-muted" style={{
                fontSize: "9.5px"
              }}>
                      <span><i className="bi bi-calendar"></i> {formatUpcomingDate(ev.date)}</span>
                      <span>{ev.startTime}</span>
                    </div>
                  </div>) : <div className="text-center py-3">
                  <p className="text-muted mb-2" style={{
                fontSize: "11.5px"
              }}>No upcoming events scheduled.</p>
                  <button type="button" className="btn-profile-primary py-1 px-3" style={{
                fontSize: "11px"
              }} onClick={() => {
                setNewEventForm(prev => ({
                  ...prev,
                  date: "2026-07-15"
                }));
                setShowAddModal(true);
              }}>
                    Create Event
                  </button>
                </div>}
            </div>
          </div>

          {/* B. Today's Schedule Card */}
          <div className="p-3 border rounded-3 bg-light">
            <h4 style={{
            fontSize: "12px",
            fontWeight: "800",
            textTransform: "uppercase",
            color: "#475569",
            letterSpacing: "0.02em",
            marginBottom: "12px"
          }}>
              Today's Schedule
            </h4>
            <div className="d-flex flex-column gap-2">
              {todaysList.length > 0 ? todaysList.map(ev => <div key={ev.id} className="p-2 bg-white rounded border" style={{
              borderLeft: `4px solid ${getEventColor(ev.type, ev.status)}`,
              cursor: "pointer"
            }} onClick={() => {
              setActiveEvent(ev);
              setShowDetailsModal(true);
            }}>
                    <div className="d-flex justify-content-between align-items-start">
                      <strong style={{
                  fontSize: "11.5px",
                  color: "var(--crm-dark)"
                }}>{ev.title}</strong>
                      <span style={{
                  fontSize: "9.5px",
                  fontWeight: "750",
                  color: "var(--crm-primary)"
                }}>{ev.startTime}</span>
                    </div>
                    <p className="text-muted mb-0 text-truncate" style={{
                fontSize: "10px"
              }}>{ev.description || "No description details"}</p>
                  </div>) : <p className="text-muted text-center py-2 mb-0" style={{
              fontSize: "11.5px"
            }}>No meetings scheduled today.</p>}
            </div>
          </div>

          {/* C. Quick Actions block */}
          <div className="p-3 border rounded-3 bg-light">
            <h4 style={{
            fontSize: "12px",
            fontWeight: "800",
            textTransform: "uppercase",
            color: "#475569",
            letterSpacing: "0.02em",
            marginBottom: "12px"
          }}>
              Quick Actions
            </h4>
            <div className="d-flex flex-column gap-2">
              <button type="button" className="btn-profile-secondary text-start py-1.5 px-3" style={{
              fontSize: "12px",
              fontWeight: "700"
            }} onClick={() => triggerQuickAdd("Meeting")}>
                <i className="bi bi-people text-primary me-2"></i> Create Meeting
              </button>
              <button type="button" className="btn-profile-secondary text-start py-1.5 px-3" style={{
              fontSize: "12px",
              fontWeight: "700"
            }} onClick={() => triggerQuickAdd("Reminder")}>
                <i className="bi bi-bell text-warning me-2"></i> Create Reminder
              </button>
              <button type="button" className="btn-profile-secondary text-start py-1.5 px-3" style={{
              fontSize: "12px",
              fontWeight: "700"
            }} onClick={() => triggerQuickAdd("Follow-up")}>
                <i className="bi bi-arrow-right-circle text-info me-2"></i> Create Follow-up
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* MODAL: Create New Event */}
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
        width: "500px",
        maxWidth: "90%",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-calendar-plus"></i> New Event</h3>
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
                
                <div className="col-12 modal-form-group">
                  <label>Event Title</label>
                  <input type="text" placeholder="Enter title..." value={newEventForm.title} onChange={e => setNewEventForm(prev => ({
                ...prev,
                title: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Category</label>
                  <select value={newEventForm.type} onChange={e => setNewEventForm(prev => ({
                ...prev,
                type: e.target.value
              }))}>
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                    <option value="Reminder">Reminder</option>
                    <option value="Demo">Demo</option>
                    <option value="Follow-up">Follow-up</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Date</label>
                  <input type="date" value={newEventForm.date} onChange={e => setNewEventForm(prev => ({
                ...prev,
                date: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Start Time</label>
                  <input type="text" value={newEventForm.startTime} onChange={e => setNewEventForm(prev => ({
                ...prev,
                startTime: e.target.value
              }))} placeholder="e.g. 09:00 AM" required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>End Time</label>
                  <input type="text" value={newEventForm.endTime} onChange={e => setNewEventForm(prev => ({
                ...prev,
                endTime: e.target.value
              }))} placeholder="e.g. 10:00 AM" required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Assign To</label>
                  <input type="text" placeholder="Employee name..." value={newEventForm.assignedTo} onChange={e => setNewEventForm(prev => ({
                ...prev,
                assignedTo: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Location</label>
                  <input type="text" placeholder="Location or online link..." value={newEventForm.location} onChange={e => setNewEventForm(prev => ({
                ...prev,
                location: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Customer (optional)</label>
                  <input type="text" placeholder="e.g. Amazon, Tesla" value={newEventForm.customer} onChange={e => setNewEventForm(prev => ({
                ...prev,
                customer: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Priority</label>
                  <select value={newEventForm.priority} onChange={e => setNewEventForm(prev => ({
                ...prev,
                priority: e.target.value
              }))}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows={2} value={newEventForm.description} onChange={e => setNewEventForm(prev => ({
                ...prev,
                description: e.target.value
              }))} placeholder="Describe the event..."></textarea>
                </div>

              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Event Details Viewer */}
      {showDetailsModal && activeEvent && <div style={{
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
        width: "450px",
        maxWidth: "90%"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-info-circle"></i> Event Details</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => setShowDetailsModal(false)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="d-flex flex-column gap-3 py-2">
              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10.5px",
              fontWeight: "700"
            }}>TITLE</span>
                <strong style={{
              fontSize: "15px",
              color: "var(--crm-dark)"
            }}>{activeEvent.title}</strong>
              </div>

              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10.5px",
              fontWeight: "700"
            }}>DESCRIPTION</span>
                <p className="mb-0" style={{
              fontSize: "12.5px",
              color: "#475569"
            }}>{activeEvent.description || "No description provided."}</p>
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>DATE</span>
                  <span style={{
                fontSize: "13px",
                fontWeight: "600"
              }}>{activeEvent.date}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>TIME</span>
                  <span style={{
                fontSize: "13px",
                fontWeight: "600"
              }}>{activeEvent.startTime} - {activeEvent.endTime}</span>
                </div>
                <div className="col-6 mt-2">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>ASSIGN TO</span>
                  <span style={{
                fontSize: "13px",
                fontWeight: "600"
              }}>{activeEvent.assignedTo || "Unassigned"}</span>
                </div>
                <div className="col-6 mt-2">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>LOCATION</span>
                  <span style={{
                fontSize: "13px",
                fontWeight: "600"
              }}>{activeEvent.location || "None"}</span>
                </div>
                <div className="col-6 mt-2">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>CUSTOMER</span>
                  <span style={{
                fontSize: "13px",
                fontWeight: "600"
              }}>{activeEvent.customer || "Internal"}</span>
                </div>
                <div className="col-3 mt-2">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>PRIORITY</span>
                  <span className={`badge-priority ${activeEvent.priority.toLowerCase()}`} style={{
                fontSize: "9px"
              }}>{activeEvent.priority}</span>
                </div>
                <div className="col-3 mt-2">
                  <span className="text-muted d-block" style={{
                fontSize: "10.5px",
                fontWeight: "700"
              }}>STATUS</span>
                  <span className="badge bg-secondary" style={{
                fontSize: "9px",
                fontWeight: "700"
              }}>{activeEvent.status}</span>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-4 pt-2 border-top flex-wrap gap-2">
              <div className="d-flex gap-2">
                <button type="button" className="btn-profile-secondary" onClick={() => handleToggleStatus(activeEvent)}>
                  {activeEvent.status === "Completed" ? "Reopen" : "Mark Completed"}
                </button>
                <button type="button" className="btn-profile-secondary" onClick={() => handleDuplicateEvent(activeEvent)}>
                  Duplicate
                </button>
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn-profile-secondary" onClick={() => {
              setEditEventForm({
                ...activeEvent
              });
              setShowDetailsModal(false);
              setShowEditModal(true);
            }}>
                  Edit
                </button>
                <button type="button" className="btn-profile-secondary text-danger" onClick={() => {
              setShowDetailsModal(false);
              setShowDeleteConfirm(true);
            }}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>}

      {/* MODAL: Edit Event Form */}
      {showEditModal && activeEvent && <div style={{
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
        maxWidth: "90%",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>
            <div className="card-flat-title-bar">
              <h3><i className="bi bi-pencil-square"></i> Edit Event</h3>
              <button type="button" className="btn-close" style={{
            fontSize: "12px",
            border: "none",
            background: "transparent"
          }} onClick={() => {
            setShowEditModal(false);
            setShowDetailsModal(true);
          }}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="row g-3">
                
                <div className="col-12 modal-form-group">
                  <label>Event Title</label>
                  <input type="text" value={editEventForm.title} onChange={e => setEditEventForm(prev => ({
                ...prev,
                title: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Category</label>
                  <select value={editEventForm.type} onChange={e => setEditEventForm(prev => ({
                ...prev,
                type: e.target.value
              }))}>
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                    <option value="Reminder">Reminder</option>
                    <option value="Demo">Demo</option>
                    <option value="Follow-up">Follow-up</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Date</label>
                  <input type="date" value={editEventForm.date} onChange={e => setEditEventForm(prev => ({
                ...prev,
                date: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Start Time</label>
                  <input type="text" value={editEventForm.startTime} onChange={e => setEditEventForm(prev => ({
                ...prev,
                startTime: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>End Time</label>
                  <input type="text" value={editEventForm.endTime} onChange={e => setEditEventForm(prev => ({
                ...prev,
                endTime: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Assign To</label>
                  <input type="text" value={editEventForm.assignedTo} onChange={e => setEditEventForm(prev => ({
                ...prev,
                assignedTo: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Location</label>
                  <input type="text" value={editEventForm.location} onChange={e => setEditEventForm(prev => ({
                ...prev,
                location: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Customer (optional)</label>
                  <input type="text" value={editEventForm.customer} onChange={e => setEditEventForm(prev => ({
                ...prev,
                customer: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Priority</label>
                  <select value={editEventForm.priority} onChange={e => setEditEventForm(prev => ({
                ...prev,
                priority: e.target.value
              }))}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows={2} value={editEventForm.description} onChange={e => setEditEventForm(prev => ({
                ...prev,
                description: e.target.value
              }))}></textarea>
                </div>

              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => {
              setShowEditModal(false);
              setShowDetailsModal(true);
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

      {/* MODAL: Delete Confirmation Overlay */}
      {showDeleteConfirm && activeEvent && <div style={{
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
        width: "350px",
        maxWidth: "90%"
      }}>
            <h4 style={{
          fontSize: "14px",
          fontWeight: "800",
          color: "#ef4444",
          marginBottom: "14px"
        }}>
              Delete this event?
            </h4>
            <p style={{
          fontSize: "12.5px",
          color: "#64748b"
        }}>Are you sure you want to permanently delete event "<strong>{activeEvent.title}</strong>"?</p>

            <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
              <button type="button" className="btn-profile-secondary font-weight-700" onClick={() => {
            setShowDeleteConfirm(false);
            setShowDetailsModal(true);
          }}>
                Cancel
              </button>
              <button type="button" className="btn-profile-primary bg-danger text-white" style={{
            border: "none"
          }} onClick={handleDeleteConfirmSubmit}>
                Delete
              </button>
            </div>
          </div>
        </div>}
    </div>;
};

// ----------------------------------------------------
// SIMPLE CRM TASKS MODULE COMPONENT (WITH CRUD)
// ----------------------------------------------------

export default CalendarPage;
