
import { useEffect, useState } from "react";
import API_BASE from "../api";

function Dashboard() {
  const [totalEvents, setTotalEvents] = useState(0);
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH DASHBOARD DATA
  // ==========================================

  const fetchDashboardData = async () => {
    try {
      const [eventsResponse, alertsResponse] = await Promise.all([
        fetch(`${API_BASE}/api/events`),
        fetch(`${API_BASE}/api/saved-alerts`),
      ]);

      if (!eventsResponse.ok || !alertsResponse.ok) {
        throw new Error("Unable to fetch dashboard data");
      }

      const eventsData = await eventsResponse.json();
      const alertsData = await alertsResponse.json();

      setTotalEvents(eventsData.total_events ?? 0);
      setEvents(eventsData.events ?? []);
      setAlerts(alertsData.alerts ?? []);

      setError("");
    } catch (err) {
      setError(err.message || "Backend connection failed");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 15000);

    return () => clearInterval(interval);
  }, []);

  // ==========================================
  // ALERT STATISTICS
  // ==========================================

  const getSeverityCount = (severity) => {
    return alerts.filter(
      (alert) =>
        alert.severity?.toLowerCase() === severity.toLowerCase()
    ).length;
  };

  const criticalCount = getSeverityCount("critical");
  const highCount = getSeverityCount("high");
  const mediumCount = getSeverityCount("medium");
  const lowCount = getSeverityCount("low");

  const ruleBasedCount = alerts.filter(
    (alert) =>
      alert.detection_method?.toLowerCase().includes("rule")
  ).length;

  const mlCount = alerts.filter(
    (alert) =>
      alert.detection_method?.toLowerCase().includes("machine learning")
  ).length;

  const hybridCount = alerts.filter(
    (alert) =>
      alert.detection_method?.toLowerCase().includes("hybrid")
  ).length;

  // ==========================================
  // DATE FORMATTER
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Unknown";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown";
    }

    return parsedDate.toLocaleString();
  };

  // ==========================================
  // THREAT DISTRIBUTION
  // ==========================================

  const threatDistribution = [
    { name: "Critical", value: criticalCount },
    { name: "High", value: highCount },
    { name: "Medium", value: mediumCount },
    { name: "Low", value: lowCount },
  ];

  // ==========================================
  // DASHBOARD UI
  // ==========================================

  return (
    <div className="dashboard">

      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Monitor threats and security activity</p>
      </div>

      {error && (
        <div className="analysis-message">
          <span>⚠️</span>
          <div>
            <strong>Dashboard connection error</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="stats-grid">

        <div className="stat-card">
          <span className="stat-icon">🔎</span>
          <div>
            <p>Total Events</p>
            <h2>{loading ? "..." : totalEvents}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">⚠️</span>
          <div>
            <p>Total Alerts</p>
            <h2>{loading ? "..." : alerts.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🚨</span>
          <div>
            <p>Critical Threats</p>
            <h2>{loading ? "..." : criticalCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🔔</span>
          <div>
            <p>High Severity</p>
            <h2>{loading ? "..." : highCount}</h2>
          </div>
        </div>

      </div>

      {/* ======================================
          THREAT OVERVIEW AND DETECTION SUMMARY
      ====================================== */}

      <div className="dashboard-panels">

        <div className="panel">

          <div className="panel-header">
            <h3>Threat Overview</h3>
            <span>Saved alerts</span>
          </div>

          <div className="threat-list">

            {threatDistribution.map((item) => (
              <div className="threat-item" key={item.name}>
                <div>
                  <span className="threat-dot"></span>
                  <span>{item.name}</span>
                </div>

                <strong>
                  {loading ? "..." : item.value}
                </strong>
              </div>
            ))}

          </div>

        </div>

        <div className="panel">

          <div className="panel-header">
            <h3>Detection Summary</h3>
            <span>Detection methods</span>
          </div>

          <div className="threat-list">

            <div className="threat-item">
              <span>Rule-based</span>
              <strong>{loading ? "..." : ruleBasedCount}</strong>
            </div>

            <div className="threat-item">
              <span>Machine Learning</span>
              <strong>{loading ? "..." : mlCount}</strong>
            </div>

            <div className="threat-item">
              <span>Hybrid Detection</span>
              <strong>{loading ? "..." : hybridCount}</strong>
            </div>

          </div>

        </div>

      </div>

      {/* ======================================
          RECENT SECURITY EVENTS
      ====================================== */}

      <div className="panel recent-alerts">

        <div className="panel-header">
          <h3>Recent Security Events</h3>
          <span>{events.length} retrieved events</span>
        </div>

        <div className="alerts-table">

          <div className="alert-row alert-header">
            <span>Event Type</span>
            <span>Source IP</span>
            <span>Severity</span>
            <span>Timestamp</span>
          </div>

          {loading ? (
            <p>Loading security events...</p>
          ) : events.length === 0 ? (
            <p>No security events recorded yet.</p>
          ) : (
            events.slice(0, 5).map((event) => (
              <div className="alert-row" key={event.id}>
                <span>{event.event_type || "Unknown"}</span>

                <span>{event.source_ip || "Unknown"}</span>

                <span
                  className={`severity ${
                    event.severity?.toLowerCase() || "low"
                  }`}
                >
                  {event.severity || "Unknown"}
                </span>

                <span>
                  {formatDate(event.timestamp)}
                </span>
              </div>
            ))
          )}

        </div>

      </div>

      {/* ======================================
          RECENT THREAT ALERTS
      ====================================== */}

      <div className="panel recent-alerts">

        <div className="panel-header">
          <h3>Recent Threat Alerts</h3>
          <span>Latest saved security alerts</span>
        </div>

        <div className="alerts-table">

          <div className="alert-row alert-header">
            <span>Threat</span>
            <span>Source IP</span>
            <span>Severity</span>
            <span>Detection</span>
          </div>

          {loading ? (
            <p>Loading alerts...</p>
          ) : alerts.length === 0 ? (
            <p>No saved alerts yet.</p>
          ) : (
            alerts.slice(0, 5).map((alert) => (
              <div className="alert-row" key={alert.id}>

                <span>{alert.threat || "Unknown threat"}</span>

                <span>{alert.source_ip || "Unknown"}</span>

                <span
                  className={`severity ${
                    alert.severity?.toLowerCase() || "low"
                  }`}
                >
                  {alert.severity || "Unknown"}
                </span>

                <span className="alert-status">
                  {alert.detection_method || "Rule-based"}
                </span>

              </div>
            ))
          )}

        </div>

      </div>

    </div>
  );
}

export default Dashboard;
