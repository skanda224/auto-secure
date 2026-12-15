
import { useEffect, useState } from "react";
import API_BASE from "../api";

// Alerts cache survives route navigation.
let alertsCache = {
  data: null,
  timestamp: 0,
};

function Alerts() {
  const cached = alertsCache.data;

  const [alerts, setAlerts] = useState(cached ?? []);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [detectionFilter, setDetectionFilter] = useState("All");
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState("");

  useEffect(() => {
    const CACHE_DURATION = 15000;

    const fetchAlerts = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/saved-alerts`);

        if (!response.ok) {
          throw new Error("Unable to retrieve saved alerts");
        }

        const data = await response.json();
        const newAlerts = data.alerts ?? [];

        alertsCache = {
          data: newAlerts,
          timestamp: Date.now(),
        };

        setAlerts(newAlerts);
        setError("");
      } catch (err) {
        setError(err.message || "Backend connection failed");
      } finally {
        setLoading(false);
      }
    };

    const cacheIsFresh =
      alertsCache.data !== null &&
      Date.now() - alertsCache.timestamp < CACHE_DURATION;

    if (!cacheIsFresh) {
      fetchAlerts();
    }

    const interval = setInterval(fetchAlerts, CACHE_DURATION);

    return () => clearInterval(interval);
  }, []);

  const criticalCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "critical"
  ).length;

  const highCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "high"
  ).length;

  const mediumCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "medium"
  ).length;

  const filteredAlerts = alerts.filter((alert) => {
    const title = alert.threat || "";
    const sourceIP = alert.source_ip || "";
    const detection = alert.detection_method || "";
    const id = String(alert.id ?? "");

    const searchText = search.toLowerCase();

    const matchesSearch =
      title.toLowerCase().includes(searchText) ||
      sourceIP.toLowerCase().includes(searchText) ||
      detection.toLowerCase().includes(searchText) ||
      id.toLowerCase().includes(searchText);

    const matchesSeverity =
      severityFilter === "All" ||
      alert.severity?.toLowerCase() === severityFilter.toLowerCase();

    const matchesDetection =
      detectionFilter === "All" ||
      detection === detectionFilter;

    return matchesSearch && matchesSeverity && matchesDetection;
  });

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString();
  };

  const getSeverityClass = (severity) => {
    const value = severity?.toLowerCase();

    if (value === "critical") return "risk-critical";
    if (value === "high") return "risk-high";
    if (value === "medium") return "risk-medium";

    return "risk-low";
  };

  return (
    <div className="page alerts-page">

      <div className="page-header">
        <div>
          <h1>Alerts</h1>
          <p>Monitor, investigate, and manage security alerts.</p>
        </div>
      </div>

      {/* Alert Statistics */}

      <div className="stats-grid alert-stats">

        <div className="stat-card">
          <span className="stat-icon">🚨</span>
          <div>
            <p>Total Alerts</p>
            <h2>{loading ? "..." : alerts.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🔴</span>
          <div>
            <p>Critical</p>
            <h2>{loading ? "..." : criticalCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🟠</span>
          <div>
            <p>High</p>
            <h2>{loading ? "..." : highCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🔵</span>
          <div>
            <p>Medium</p>
            <h2>{loading ? "..." : mediumCount}</h2>
          </div>
        </div>

      </div>

      {/* Filters */}

      <div className="panel alert-filter-panel">

        <div className="alert-filters">

          <input
            type="text"
            placeholder="Search alerts, IP addresses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={detectionFilter}
            onChange={(e) => setDetectionFilter(e.target.value)}
          >
            <option value="All">All Detection Methods</option>
            <option value="Rule-based">Rule-based</option>
            <option value="Machine Learning">Machine Learning</option>
          </select>

        </div>

      </div>

      {/* Alert Table */}

      <div className="panel alerts-list-panel">

        <div className="panel-header">
          <h3>Security Alerts</h3>
          <span>
            {loading ? "Loading..." : `${filteredAlerts.length} alerts`}
          </span>
        </div>

        {error && <p className="no-alerts">{error}</p>}

        <div className="alerts-list">

          <div className="alert-list-row alert-list-header">
            <span>Alert</span>
            <span>Source IP</span>
            <span>Severity</span>
            <span>Detection</span>
            <span>Detected</span>
          </div>

          {filteredAlerts.map((alert) => (

            <div
              className="alert-list-row alert-clickable"
              key={alert.id}
              onClick={() => setSelectedAlert(alert)}
            >

              <div className="alert-name">
                <strong>{alert.threat}</strong>
                <small>ALT-{String(alert.id).padStart(3, "0")}</small>
              </div>

              <span>{alert.source_ip || "Unknown"}</span>

              <span className={getSeverityClass(alert.severity)}>
                {alert.severity}
              </span>

              <span>{alert.detection_method || "Unknown"}</span>

              <span className="alert-time">
                {formatDate(alert.detected_at)}
              </span>

            </div>

          ))}

          {!loading && filteredAlerts.length === 0 && !error && (
            <div className="no-alerts">
              No alerts match your filters.
            </div>
          )}

        </div>

      </div>

      {/* Alert Details */}

      {selectedAlert && (

        <div className="panel alert-details-panel">

          <div className="panel-header">

            <div>
              <h3>{selectedAlert.threat}</h3>
              <span>
                ALT-{String(selectedAlert.id).padStart(3, "0")}
              </span>
            </div>

            <button
              className="close-alert"
              onClick={() => setSelectedAlert(null)}
            >
              ✕
            </button>

          </div>

          <div className="alert-detail-grid">

            <div>
              <span>Source IP</span>
              <strong>{selectedAlert.source_ip || "Unknown"}</strong>
            </div>

            <div>
              <span>Severity</span>
              <strong className={getSeverityClass(selectedAlert.severity)}>
                {selectedAlert.severity}
              </strong>
            </div>

            <div>
              <span>Detection Method</span>
              <strong>{selectedAlert.detection_method || "Unknown"}</strong>
            </div>

            <div>
              <span>Model Agreement</span>
              <strong>{selectedAlert.model_agreement || "Not applicable"}</strong>
            </div>

            <div>
              <span>Detected At</span>
              <strong>{formatDate(selectedAlert.detected_at)}</strong>
            </div>

          </div>

          <div className="alert-description">
            <span>Description</span>
            <p>{selectedAlert.reason || "No additional description available."}</p>
          </div>

          {selectedAlert.ml_predictions && (
            <div className="alert-description">
              <span>Machine Learning Predictions</span>
              <pre>
                {JSON.stringify(selectedAlert.ml_predictions, null, 2)}
              </pre>
            </div>
          )}

        </div>

      )}

    </div>
  );
}

export default Alerts;
