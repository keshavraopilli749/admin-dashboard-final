import React, { useState, useEffect, useRef } from "react";

const NewsPage = () => {
  // Read from shared localStorage (written by Admin News page)
  const loadNews = () => {
    try {
      const raw = localStorage.getItem(ADMIN_NEWS_KEY);
      const all = raw ? JSON.parse(raw) : [];
      // Employees only see Published announcements
      return all.filter(n => n.status === "Published");
    } catch {
      return [];
    }
  };
  const [announcements, setAnnouncements] = React.useState(loadNews);

  // Auto-refresh when admin writes to storage in the same browser tab
  React.useEffect(() => {
    const onStorage = () => setAnnouncements(loadNews());
    window.addEventListener("crm_news_updated", onStorage);
    return () => window.removeEventListener("crm_news_updated", onStorage);
  }, []);
  const formatDate = iso => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  const getInitials = (name = "") => {
    const parts = name.trim().split(" ");
    return parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase() : name.slice(0, 2).toUpperCase() || "AD";
  };
  const accentColors = ["#2563eb", "#7c3aed", "#059669", "#d97706", "#dc2626", "#0891b2"];
  const getAccent = (str = "") => accentColors[str.charCodeAt(0) % accentColors.length];
  return <div className="dashboard-card-flat">
      {/* Header */}
      <div className="mb-4 pb-3 border-bottom">
        <h3 style={{
        fontSize: "20px",
        fontWeight: "800",
        color: "var(--crm-dark)",
        margin: "0 0 4px",
        textTransform: "uppercase",
        letterSpacing: "0.04em"
      }}>
          NEWS
        </h3>
        <p className="text-muted mb-0" style={{
        fontSize: "12.5px"
      }}>
          Company announcements and internal updates.
        </p>
      </div>

      {/* Empty State */}
      {announcements.length === 0 && <div className="empty-state-card py-5">
          <i className="bi bi-newspaper empty-state-icon"></i>
          <h4 style={{
        fontSize: "14px",
        fontWeight: "800",
        color: "var(--crm-dark)",
        margin: "0 0 6px"
      }}>No Announcements</h4>
          <p className="text-muted mb-0" style={{
        fontSize: "12px"
      }}>No announcements available at this time.</p>
        </div>}

      {/* Announcements Feed */}
      {announcements.length > 0 && <div className="d-flex flex-column gap-3">
          {announcements.map(item => <div key={item.id} style={{
        background: "#ffffff",
        border: "1px solid #eef0f6",
        borderRadius: "14px",
        padding: "20px 22px",
        boxShadow: "0 1px 5px rgba(15,23,42,0.05)"
      }}>
              {/* Author Row */}
              <div className="d-flex align-items-center gap-3 mb-3">
                <div style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            flexShrink: 0,
            background: getAccent(item.createdBy || "Admin"),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: "800",
            fontSize: "14px",
            letterSpacing: "-0.5px"
          }}>
                  {getInitials(item.createdBy || "Admin")}
                </div>
                <div>
                  <div style={{
              fontSize: "13px",
              fontWeight: "700",
              color: "#0f172a"
            }}>
                    {item.createdBy || "Admin"}
                  </div>
                  <div style={{
              fontSize: "11.5px",
              color: "#64748b"
            }}>
                    Administration &nbsp;•&nbsp; {formatDate(item.date)}
                  </div>
                </div>
                <span style={{
            marginLeft: "auto",
            background: "#ecfdf5",
            color: "#059669",
            fontSize: "10px",
            fontWeight: "750",
            padding: "3px 10px",
            borderRadius: "20px",
            flexShrink: 0
          }}>
                  Published
                </span>
              </div>

              {/* Title */}
              <h4 style={{
          fontSize: "15px",
          fontWeight: "800",
          color: "#2563eb",
          margin: "0 0 8px"
        }}>
                {item.title}
              </h4>

              {/* Content */}
              <p style={{
          fontSize: "13.5px",
          color: "#334155",
          lineHeight: "1.65",
          margin: 0,
          whiteSpace: "pre-line"
        }}>
                {item.message}
              </p>
            </div>)}
        </div>}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>;
};

// ----------------------------------------------------
// MAIN CONTAINER COMPOSITION
// ----------------------------------------------------

export default NewsPage;
