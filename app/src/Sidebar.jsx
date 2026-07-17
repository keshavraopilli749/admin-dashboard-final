import React, { useState, useEffect, useRef } from "react";

// ----------------------------------------------------
// SIDEBAR MENU
// ----------------------------------------------------
const Sidebar = ({
  activeMenu,
  setActiveMenu,
  onLogout,
  setMobileActive
}) => {
  const menuItems = [{
    key: "dashboard",
    label: "Dashboard",
    icon: "bi-speedometer2"
  }, {
    key: "me",
    label: "Me",
    icon: "bi-person"
  }, {
    key: "news",
    label: "News",
    icon: "bi-newspaper"
  }, {
    key: "calendar",
    label: "Calendar",
    icon: "bi-calendar-event"
  }, {
    key: "tasks",
    label: "Tasks",
    icon: "bi-check2-square"
  }, {
    key: "team",
    label: "Team",
    icon: "bi-people"
  }, {
    key: "documents",
    label: "Documents",
    icon: "bi-file-earmark-text"
  }, {
    key: "notifications",
    label: "Notifications",
    icon: "bi-bell"
  }, {
    key: "settings",
    label: "Settings",
    icon: "bi-gear"
  }];
  return <aside className="crm-sidebar-menu">
      <ul className="sidebar-links-stack">
        {menuItems.map(item => <li className={activeMenu === item.key ? "active" : ""} key={item.key}>
            <button title={item.label} onClick={() => {
          setActiveMenu(item.key);
          setMobileActive(false);
        }}>
              <i className={`bi ${item.icon}`}></i>
              <span className="sidebar-nav-label">{item.label}</span>
            </button>
          </li>)}
        <li className="sidebar-logout-item">
          <button title="Logout" onClick={onLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span className="sidebar-nav-label">Logout</span>
          </button>
        </li>
      </ul>
    </aside>;
};

// Helper for rendering circular image initials avatar

export default Sidebar;
