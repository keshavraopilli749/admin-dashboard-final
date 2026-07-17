import React, { useState, useEffect, useRef } from "react";

// SYSTEM SETTINGS COMPONENT
// ----------------------------------------------------
const SettingsPage = ({
  profile,
  onSaveSettings
}) => {
  const [settingsData, setSettingsData] = useState({
    theme: profile?.theme || "Light",
    language: profile?.language || "English",
    timeZone: profile?.timeZone || "GMT+5:30 (IST)",
    notifEmail: profile?.notifEmail !== undefined ? profile.notifEmail : true,
    notifPush: profile?.notifPush !== undefined ? profile.notifPush : true
  });
  const [showToast, setShowToast] = useState(false);
  const handleChange = e => {
    const {
      name,
      value,
      checked,
      type
    } = e.target;
    setSettingsData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };
  const handleSave = e => {
    e.preventDefault();
    onSaveSettings(settingsData);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };
  return <div className="dashboard-card-flat">
      <div className="card-flat-title-bar">
        <h3><i className="bi bi-gear"></i> System Settings</h3>
        <span className="text-muted" style={{
        fontSize: "12px",
        fontWeight: "700"
      }}>Manage application preferences</span>
      </div>

      {showToast && <div style={{
      position: "fixed",
      top: "20px",
      right: "20px",
      background: "#10b981",
      color: "white",
      padding: "12px 24px",
      borderRadius: "8px",
      fontWeight: "750",
      zIndex: 1300,
      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    }}>
          <i className="bi bi-check-circle-fill"></i> Settings updated successfully!
        </div>}

      <form onSubmit={handleSave}>
        <div className="row g-4">
          <div className="col-12">
            <div className="p-3 border rounded-3 bg-light">
              <h4 className="mb-3" style={{
              fontSize: "14px",
              fontWeight: "800",
              color: "var(--crm-primary)"
            }}>Preferences</h4>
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
                    <input className="form-check-input" type="checkbox" name="notifEmail" id="setNotifEmail" checked={settingsData.notifEmail} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="setNotifEmail" style={{
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>Enable Email Alerts</label>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" name="notifPush" id="setNotifPush" checked={settingsData.notifPush} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="setNotifPush" style={{
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>Enable Push Notifications</label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-end mt-4">
          <button type="submit" className="btn-profile-primary" style={{
          padding: "10px 24px"
        }}>
            Save Settings
          </button>
        </div>
      </form>
    </div>;
};

// ----------------------------------------------------
// SIMPLE CRM INTERACTIVE CALENDAR COMPONENT (WITH CRUD)
// ----------------------------------------------------

export default SettingsPage;
