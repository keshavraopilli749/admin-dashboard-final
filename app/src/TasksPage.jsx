import React, { useState, useEffect, useRef } from "react";

// ----------------------------------------------------
// SIMPLE CRM TASKS MODULE COMPONENT (WITH CRUD)
// ----------------------------------------------------
const TasksPage = ({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  profile
}) => {
  const [activeCategory, setActiveCategory] = useState("My Tasks");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Selection & Drawer states
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form states (Create)
  const [newTaskForm, setNewTaskForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "2026-07-14",
    dueTime: "12:00 PM",
    assignedTo: profile?.displayName || "Pilli Keshav Rao",
    category: "Sales",
    status: "Pending",
    notes: ""
  });

  // Form states (Edit)
  const [editTaskForm, setEditTaskForm] = useState({
    id: null,
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "2026-07-14",
    dueTime: "12:00 PM",
    assignedTo: "",
    category: "Sales",
    status: "Pending",
    notes: ""
  });

  // Sidebar counters
  const myTasksCount = (tasks || []).filter(t => t.status !== "Completed").length;
  const overdueCount = (tasks || []).filter(t => t.dueDate < "2026-07-14" && t.status !== "Completed").length;
  const newCount = (tasks || []).filter(t => t.status === "Pending").length;
  const dueTodayCount = (tasks || []).filter(t => t.dueDate === "2026-07-14" && t.status !== "Completed").length;
  const upcomingCount = (tasks || []).filter(t => t.dueDate > "2026-07-14" && t.status !== "Completed").length;
  const completedCount = (tasks || []).filter(t => t.status === "Completed").length;
  const allTasksCount = (tasks || []).length;
  const handleCreateSubmit = e => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    onAddTask({
      ...newTaskForm,
      id: Date.now(),
      createdBy: profile?.displayName || "Lakshman Janjanam",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    // Reset Form
    setNewTaskForm({
      title: "",
      description: "",
      priority: "Medium",
      dueDate: "2026-07-14",
      dueTime: "12:00 PM",
      assignedTo: profile?.displayName || "Pilli Keshav Rao",
      category: "Sales",
      status: "Pending",
      notes: ""
    });
    setShowAddModal(false);
  };
  const handleEditSubmit = e => {
    e.preventDefault();
    if (!editTaskForm.title.trim()) return;
    const updated = {
      ...editTaskForm,
      updatedAt: new Date().toISOString()
    };
    onUpdateTask(updated);
    setSelectedTask(updated);
    setShowEditModal(false);
    setShowDetailsDrawer(true);
  };
  const handleToggleTaskStatus = (task, e) => {
    e.stopPropagation(); // Prevent opening details drawer
    const updatedStatus = task.status === "Completed" ? "Pending" : "Completed";
    onUpdateTask({
      ...task,
      status: updatedStatus,
      updatedAt: new Date().toISOString()
    });
    if (selectedTask && selectedTask.id === task.id) {
      setSelectedTask(prev => ({
        ...prev,
        status: updatedStatus
      }));
    }
  };

  // Get active category tasks
  const getCategoryTasks = () => {
    switch (activeCategory) {
      case "My Tasks":
        return (tasks || []).filter(t => t.status !== "Completed");
      case "Overdue":
        return (tasks || []).filter(t => t.dueDate < "2026-07-14" && t.status !== "Completed");
      case "New":
        return (tasks || []).filter(t => t.status === "Pending");
      case "Due Today":
        return (tasks || []).filter(t => t.dueDate === "2026-07-14" && t.status !== "Completed");
      case "Upcoming":
        return (tasks || []).filter(t => t.dueDate > "2026-07-14" && t.status !== "Completed");
      case "Completed":
        return (tasks || []).filter(t => t.status === "Completed");
      case "All Tasks":
      default:
        return tasks || [];
    }
  };
  const categoryTasks = getCategoryTasks();

  // Apply search and dropdown filters
  const finalTasks = categoryTasks.filter(t => {
    const matchesSearch = (t.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || (t.description || "").toLowerCase().includes(searchQuery.toLowerCase()) || (t.category || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === "All" || t.priority === priorityFilter;
    const matchesCategory = categoryFilter === "All" || t.category === categoryFilter;
    let matchesDate = true;
    if (dateFilter === "Today") {
      matchesDate = t.dueDate === "2026-07-14";
    } else if (dateFilter === "This Week") {
      matchesDate = t.dueDate >= "2026-07-12" && t.dueDate <= "2026-07-18";
    } else if (dateFilter === "This Month") {
      matchesDate = (t.dueDate || "").startsWith("2026-07-");
    }
    return matchesSearch && matchesPriority && matchesCategory && matchesDate;
  });
  const formatTaskDueDateText = dateStr => {
    if (dateStr === "2026-07-14") return "Due Today";
    if (dateStr === "2026-07-15") return "Tomorrow";
    if (dateStr === "2026-07-16") return "Thursday";
    if (dateStr === "2026-07-17") return "Friday";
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
      <div className="card-flat-title-bar">
        <h3><i className="bi bi-check2-square"></i> My Tasks</h3>
      </div>

      <div className="tasks-layout-wrapper">
        
        {/* LEFT PANEL: Task categories sidebar */}
        <div className="tasks-left-sidebar">
          {[{
          name: "My Tasks",
          count: myTasksCount
        }, {
          name: "Overdue",
          count: overdueCount
        }, {
          name: "New",
          count: newCount
        }, {
          name: "Due Today",
          count: dueTodayCount
        }, {
          name: "Upcoming",
          count: upcomingCount
        }, {
          name: "Completed",
          count: completedCount
        }, {
          name: "All Tasks",
          count: allTasksCount
        }].map(cat => <button key={cat.name} className={`tasks-sidebar-item ${activeCategory === cat.name ? "active" : ""}`} onClick={() => setActiveCategory(cat.name)}>
              <span>{cat.name}</span>
              <span className="tasks-sidebar-badge">{cat.count}</span>
            </button>)}
        </div>

        {/* RIGHT PANEL: Task List */}
        <div className="tasks-right-content">
          <div className="empty-state-card">
            <i className="bi bi-clipboard empty-state-icon"></i>
            <h4 style={{
            fontSize: "14px",
            fontWeight: "800",
            color: "var(--crm-dark)",
            margin: "0 0 6px 0"
          }}>No Tasks Found</h4>
            <p className="text-muted mb-0" style={{
            fontSize: "12px"
          }}>There are no tasks available.</p>
          </div>
        </div>

      </div>
      {/* MODAL: Create New Task */}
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
              <h3><i className="bi bi-plus-lg"></i> New Task</h3>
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
                  <label>Task Name</label>
                  <input type="text" placeholder="Enter task name..." value={newTaskForm.title} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                title: e.target.value
              }))} required />
                </div>

                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows={2} placeholder="Describe the task..." value={newTaskForm.description} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                description: e.target.value
              }))}></textarea>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Priority</label>
                  <select value={newTaskForm.priority} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                priority: e.target.value
              }))}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Category</label>
                  <select value={newTaskForm.category} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                category: e.target.value
              }))}>
                    <option value="Sales">Sales</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Due Date</label>
                  <input type="date" value={newTaskForm.dueDate} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                dueDate: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Due Time</label>
                  <input type="text" placeholder="e.g. 05:00 PM" value={newTaskForm.dueTime} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                dueTime: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Assign To</label>
                  <input type="text" value={newTaskForm.assignedTo} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                assignedTo: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Status</label>
                  <select value={newTaskForm.status} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                status: e.target.value
              }))}>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Notes</label>
                  <textarea rows={2} placeholder="Internal work notes..." value={newTaskForm.notes} onChange={e => setNewTaskForm(prev => ({
                ...prev,
                notes: e.target.value
              }))}></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                <button type="button" className="btn-profile-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-profile-primary">
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>}

      {/* MODAL: Edit Task */}
      {showEditModal && selectedTask && <div style={{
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
              <h3><i className="bi bi-pencil-square"></i> Edit Task</h3>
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
                <div className="col-12 modal-form-group">
                  <label>Task Name</label>
                  <input type="text" value={editTaskForm.title} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                title: e.target.value
              }))} required />
                </div>

                <div className="col-12 modal-form-group">
                  <label>Description</label>
                  <textarea rows={2} value={editTaskForm.description} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                description: e.target.value
              }))}></textarea>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Priority</label>
                  <select value={editTaskForm.priority} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                priority: e.target.value
              }))}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Category</label>
                  <select value={editTaskForm.category} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                category: e.target.value
              }))}>
                    <option value="Sales">Sales</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Due Date</label>
                  <input type="date" value={editTaskForm.dueDate} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                dueDate: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Due Time</label>
                  <input type="text" value={editTaskForm.dueTime} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                dueTime: e.target.value
              }))} required />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Assign To</label>
                  <input type="text" value={editTaskForm.assignedTo} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                assignedTo: e.target.value
              }))} />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Status</label>
                  <select value={editTaskForm.status} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                status: e.target.value
              }))}>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div className="col-12 modal-form-group">
                  <label>Notes</label>
                  <textarea rows={2} value={editTaskForm.notes} onChange={e => setEditTaskForm(prev => ({
                ...prev,
                notes: e.target.value
              }))}></textarea>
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

      {/* Task Details Side Drawer */}
      {showDetailsDrawer && selectedTask && <>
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
        width: "420px",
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
          }}>Task Details</h3>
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
              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>TITLE</span>
                <strong style={{
              fontSize: "15px",
              color: "var(--crm-dark)"
            }}>{selectedTask.title}</strong>
              </div>

              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>DESCRIPTION</span>
                <p className="mb-0" style={{
              fontSize: "12.5px",
              color: "#475569",
              lineHeight: "1.4"
            }}>{selectedTask.description || "No description provided."}</p>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>ASSIGNED BY</span>
                  <span style={{
                fontSize: "12.5px",
                fontWeight: "600"
              }}>{selectedTask.createdBy || "System"}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>ASSIGNED TO</span>
                  <span style={{
                fontSize: "12.5px",
                fontWeight: "600"
              }}>{selectedTask.assignedTo || "Unassigned"}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>DUE DATE</span>
                  <span style={{
                fontSize: "12.5px",
                fontWeight: "600"
              }}>{selectedTask.dueDate}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>DUE TIME</span>
                  <span style={{
                fontSize: "12.5px",
                fontWeight: "600"
              }}>{selectedTask.dueTime || "None"}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>PRIORITY</span>
                  <span className={`badge-priority ${selectedTask.priority.toLowerCase()}`} style={{
                fontSize: "8.5px"
              }}>{selectedTask.priority}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block" style={{
                fontSize: "10px",
                fontWeight: "700"
              }}>STATUS</span>
                  <span className={`badge bg-${selectedTask.status === "Completed" ? "success" : selectedTask.status === "In Progress" ? "warning" : "secondary"}`} style={{
                fontSize: "8.5px",
                fontWeight: "700"
              }}>{selectedTask.status}</span>
                </div>
              </div>

              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>NOTES</span>
                <p className="mb-0 p-2 border rounded bg-light text-muted" style={{
              fontSize: "11.5px",
              minHeight: "50px"
            }}>
                  {selectedTask.notes || "No notes available."}
                </p>
              </div>

              <div>
                <span className="text-muted d-block" style={{
              fontSize: "10px",
              fontWeight: "700"
            }}>ATTACHMENTS</span>
                <div className="p-2 border rounded bg-light d-flex align-items-center gap-2" style={{
              fontSize: "11.5px"
            }}>
                  <i className="bi bi-file-earmark-arrow-up text-primary"></i>
                  <span className="text-muted">No attachments uploaded</span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="d-flex flex-column gap-2 border-top pt-3 mt-3">
              {selectedTask.status !== "Completed" ? <button type="button" className="btn-profile-primary w-100" style={{
            background: "#10b981"
          }} onClick={() => {
            const updated = {
              ...selectedTask,
              status: "Completed"
            };
            onUpdateTask(updated);
            setSelectedTask(updated);
          }}>
                  <i className="bi bi-check2-circle"></i> Mark Complete
                </button> : <button type="button" className="btn-profile-secondary w-100" onClick={() => {
            const updated = {
              ...selectedTask,
              status: "Pending"
            };
            onUpdateTask(updated);
            setSelectedTask(updated);
          }}>
                  Reopen Task
                </button>}
              <div className="d-flex gap-2">
                <button type="button" className="btn-profile-secondary flex-grow-1" onClick={() => {
              setEditTaskForm({
                ...selectedTask
              });
              setShowDetailsDrawer(false);
              setShowEditModal(true);
            }}>
                  Edit
                </button>
                <button type="button" className="btn-profile-secondary text-danger flex-grow-1" onClick={() => {
              if (confirm("Delete this task?")) {
                onDeleteTask(selectedTask.id);
                setShowDetailsDrawer(false);
                setSelectedTask(null);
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
// CRM TEAM MANAGEMENT COMPONENT (WITH CRUD & SIDE DRAWER)
// ----------------------------------------------------

export default TasksPage;
