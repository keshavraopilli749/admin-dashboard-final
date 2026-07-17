import React, { useState, useEffect } from "react";

const AdminSettingsPage = () => {
  const [settingsData, setSettingsData] = useState(() => {
    try {
      const saved = localStorage.getItem("crm_admin_settings_v1");
      return saved ? JSON.parse(saved) : {
        companyName: "",
        companyEmail: "",
        companyPhone: "",
        companyAddress: "",
        companyLogo: "",
        language: "English",
        timeZone: "GMT+5:30 (IST)",
        notifEmail: true,
        notifSystem: true
      };
    } catch (e) {
      return {
        companyName: "",
        companyEmail: "",
        companyPhone: "",
        companyAddress: "",
        companyLogo: "",
        language: "English",
        timeZone: "GMT+5:30 (IST)",
        notifEmail: true,
        notifSystem: true
      };
    }
  });

  const [showToast, setShowToast] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setSettingsData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettingsData(prev => ({ ...prev, companyLogo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("crm_admin_settings_v1", JSON.stringify(settingsData));
    window.dispatchEvent(new Event("crm_settings_updated"));
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all company settings to default?")) {
      const defaults = {
        companyName: "",
        companyEmail: "",
        companyPhone: "",
        companyAddress: "",
        companyLogo: "",
        language: "English",
        timeZone: "GMT+5:30 (IST)",
        notifEmail: true,
        notifSystem: true
      };
      setSettingsData(defaults);
      localStorage.setItem("crm_admin_settings_v1", JSON.stringify(defaults));
      window.dispatchEvent(new Event("crm_settings_updated"));
    }
  };

  return (
    <div className="dashboard-card-flat">
      <div className="card-flat-title-bar">
        <h3><i className="bi bi-building-gear"></i> Company Settings</h3>
        <span className="text-muted" style={{ fontSize: "12px", fontWeight: "700" }}>Manage company-wide configuration</span>
      </div>

      {showToast && (
        <div style={{
          position: "fixed", top: "20px", right: "20px",
          background: "#10b981", color: "white", padding: "12px 24px",
          borderRadius: "8px", fontWeight: "750", zIndex: 1300,
          boxShadow: "0 4px 12px rgba(16, 185, 129, 0.15)",
          display: "flex", alignItems: "center", gap: "8px"
        }}>
          <i className="bi bi-check-circle-fill"></i> Settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="row g-4">
          <div className="col-12">
            <div className="p-3 border rounded-3 bg-light">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>Company Information</h4>
              <div className="row g-3">
                
                <div className="col-md-6 modal-form-group">
                  <label>Company Name</label>
                  <input type="text" name="companyName" value={settingsData.companyName} onChange={handleChange} placeholder="e.g. Acme Corp" />
                </div>
                
                <div className="col-md-6 modal-form-group">
                  <label>Company Email</label>
                  <input type="email" name="companyEmail" value={settingsData.companyEmail} onChange={handleChange} placeholder="e.g. contact@acme.com" />
                </div>
                
                <div className="col-md-6 modal-form-group">
                  <label>Company Phone</label>
                  <input type="text" name="companyPhone" value={settingsData.companyPhone} onChange={handleChange} placeholder="e.g. +1 800 123 4567" />
                </div>

                <div className="col-md-6 modal-form-group">
                  <label>Company Address</label>
                  <input type="text" name="companyAddress" value={settingsData.companyAddress} onChange={handleChange} placeholder="e.g. 123 Main St, Tech City" />
                </div>

                <div className="col-12 modal-form-group">
                  <label>Company Logo</label>
                  <div className="d-flex align-items-center gap-3">
                    {settingsData.companyLogo ? (
                      <img src={settingsData.companyLogo} alt="Logo" style={{ width: "40px", height: "40px", objectFit: "contain", borderRadius: "4px", background: "#fff", border: "1px solid #e2e8f0" }} />
                    ) : (
                      <div style={{ width: "40px", height: "40px", borderRadius: "4px", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <i className="bi bi-image text-muted"></i>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="form-control form-control-sm" style={{ maxWidth: "250px" }} />
                  </div>
                </div>

              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="p-3 border rounded-3 bg-light">
              <h4 className="mb-3" style={{ fontSize: "14px", fontWeight: "800", color: "var(--crm-primary)" }}>System Preferences</h4>
              <div className="row g-3">
                <div className="col-md-6 modal-form-group">
                  <label>Default Language</label>
                  <select name="language" value={settingsData.language} onChange={handleChange}>
                    <option value="English">English</option>
                    <option value="Spanish">Español</option>
                    <option value="French">Français</option>
                  </select>
                </div>
                <div className="col-md-6 modal-form-group">
                  <label>Default Time Zone</label>
                  <select name="timeZone" value={settingsData.timeZone} onChange={handleChange}>
                    <option value="GMT+5:30 (IST)">GMT+5:30 (IST)</option>
                    <option value="GMT+0:00 (UTC)">GMT+0:00 (UTC)</option>
                    <option value="EST (GMT-5)">EST (GMT-5)</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" name="notifEmail" id="setNotifEmail" checked={settingsData.notifEmail} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="setNotifEmail" style={{ fontSize: "12px", fontWeight: "600" }}>Enable Email Notifications</label>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-check">
                    <input className="form-check-input" type="checkbox" name="notifSystem" id="setNotifSystem" checked={settingsData.notifSystem} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="setNotifSystem" style={{ fontSize: "12px", fontWeight: "600" }}>Enable System Notifications</label>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
        <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top">
          <button type="button" className="btn-profile-secondary" onClick={handleReset} style={{ padding: "10px 24px", color: "#ef4444" }}>
            Reset System Settings
          </button>
          <button type="submit" className="btn-profile-primary" style={{ padding: "10px 24px" }}>
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
