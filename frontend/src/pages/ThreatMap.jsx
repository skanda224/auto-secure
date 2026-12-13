
import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

function getLocationStatus(ip) {
  if (!ip) return "Unknown";

  if (
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    /^172\.(1[6-9]|2[0-9]|3[01])\./.test(ip)
  ) {
    return "Private IP";
  }

  const reservedRanges = [
    /^192\.0\.2\./,
    /^198\.51\.100\./,
    /^203\.0\.113\./,
    /^127\./,
  ];

  if (reservedRanges.some((range) => range.test(ip))) {
    return "Reserved / Test IP";
  }

  return "Geolocation not available";
}

function ThreatMap() {
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedThreat, setSelectedThreat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchThreatData = async () => {
    try {
      const [eventsResponse, alertsResponse] = await Promise.all([
        fetch(`${API_BASE}/api/events`),
        fetch(`${API_BASE}/api/saved-alerts`),
      ]);

      if (!eventsResponse.ok || !alertsResponse.ok) {
        throw new Error("Unable to fetch threat data from backend.");
      }

      const eventsData = await eventsResponse.json();
      const alertsData = await alertsResponse.json();

      setEvents(eventsData.events || []);
      setAlerts(alertsData.alerts || []);
      setError("");
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreatData();

    const interval = setInterval(fetchThreatData, 15000);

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

  const ruleCount = alerts.filter(
    (alert) => alert.detection_method === "Rule-based"
  ).length;

  const mlCount = alerts.filter(
    (alert) => alert.detection_method === "Machine Learning"
  ).length;

  const getSeverityClass = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "risk-critical";
      case "high":
        return "risk-high";
      case "medium":
        return "risk-medium";
      default:
        return "";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Unknown";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "Unknown"
      : parsed.toLocaleString();
  };

  return (
    <div className="page threat-map-page">

      <div className="page-header">
        <div>
          <h1>Threat Map</h1>
          <p>
            Monitor security events, detected threats and source IP activity.
          </p>
        </div>

        <button onClick={fetchThreatData}>
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="panel">
          <p className="risk-critical">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="panel">
          Loading threat intelligence data...
        </div>
      ) : (
        <>
          {/* Threat Statistics */}

          <div className="stats-grid">

            <div className="stat-card">
              <span>Total Events</span>
              <h2>{events.length}</h2>
            </div>

            <div className="stat-card">
              <span>Saved Alerts</span>
              <h2>{alerts.length}</h2>
            </div>

            <div className="stat-card">
              <span>Critical Alerts</span>
              <h2 className="risk-critical">{criticalCount}</h2>
            </div>

            <div className="stat-card">
              <span>High Alerts</span>
              <h2 className="risk-high">{highCount}</h2>
            </div>

          </div>

          {/* Threat Activity Panel */}

          <div className="panel threat-map-panel">

            <div className="panel-header">
              <h3>Global Threat Activity</h3>
              <span>Backend Connected</span>
            </div>

            <div className="world-map">

              <div className="map-grid"></div>

              <div className="map-title">
                AUTO-SECURE THREAT MONITOR
              </div>

              <div className="map-message">
                <div className="map-message-icon">🌐</div>

                <h2>Threat Activity Monitoring</h2>

                <p>
                  {events.length} security events and {alerts.length} saved
                  alerts received from the backend.
                </p>

                <p>
                  Geographic attack locations are unavailable because the
                  current source IPs are private or reserved test addresses.
                </p>

                <span className="map-status">
                  ● LIVE DATA REFRESHES EVERY 15 SECONDS
                </span>
              </div>

            </div>

            <div className="threat-details">

              <div>
                <span>Critical</span>
                <strong className="risk-critical">
                  {criticalCount}
                </strong>
              </div>

              <div>
                <span>High</span>
                <strong className="risk-high">
                  {highCount}
                </strong>
              </div>

              <div>
                <span>Medium</span>
                <strong className="risk-medium">
                  {mediumCount}
                </strong>
              </div>

              <div>
                <span>Rule-based</span>
                <strong>{ruleCount}</strong>
              </div>

              <div>
                <span>Machine Learning</span>
                <strong>{mlCount}</strong>
              </div>

            </div>

          </div>

          {/* Security Events */}

          <div className="panel threat-sources">

            <div className="panel-header">
              <h3>Recent Security Events</h3>
              <span>{events.length} Events</span>
            </div>

            {events.length === 0 ? (
              <p>No security events available.</p>
            ) : (
              <div className="threat-source-table">

                <div className="threat-source-row threat-source-header">
                  <span>Source IP</span>
                  <span>Event Type</span>
                  <span>Severity</span>
                  <span>Location Status</span>
                </div>

                {events.map((event) => (
                  <div
                    className="threat-source-row"
                    key={event.id}
                    onClick={() =>
                      setSelectedThreat({
                        ...event,
                        recordType: "Security Event",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  >
                    <span>{event.source_ip || "Unknown"}</span>

                    <span>{event.event_type || "Unknown"}</span>

                    <span className={getSeverityClass(event.severity)}>
                      {event.severity || "Unknown"}
                    </span>

                    <span>{getLocationStatus(event.source_ip)}</span>
                  </div>
                ))}

              </div>
            )}

          </div>

          {/* Saved Alerts */}

          <div className="panel threat-sources">

            <div className="panel-header">
              <h3>Detected Threat Alerts</h3>
              <span>{alerts.length} Alerts</span>
            </div>

            {alerts.length === 0 ? (
              <p>No saved alerts available.</p>
            ) : (
              <div className="threat-source-table">

                <div className="threat-source-row threat-source-header">
                  <span>Source IP</span>
                  <span>Threat</span>
                  <span>Severity</span>
                  <span>Detection</span>
                </div>

                {alerts.map((alert) => (
                  <div
                    className="threat-source-row"
                    key={alert.id}
                    onClick={() =>
                      setSelectedThreat({
                        ...alert,
                        recordType: "Threat Alert",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  >
                    <span>{alert.source_ip || "Unknown"}</span>

                    <span>{alert.threat || "Unknown"}</span>

                    <span className={getSeverityClass(alert.severity)}>
                      {alert.severity || "Unknown"}
                    </span>

                    <span>{alert.detection_method || "Unknown"}</span>
                  </div>
                ))}

              </div>
            )}

          </div>

          {/* Selected Event Details */}

          {selectedThreat && (
            <div className="panel selected-threat">

              <div className="panel-header">
                <h3>{selectedThreat.recordType} Details</h3>

                <button
                  className="close-threat"
                  onClick={() => setSelectedThreat(null)}
                >
                  ✕
                </button>
              </div>

              <div className="threat-details">

                <div>
                  <span>Source IP</span>
                  <strong>{selectedThreat.source_ip || "Unknown"}</strong>
                </div>

                <div>
                  <span>Location Status</span>
                  <strong>
                    {getLocationStatus(selectedThreat.source_ip)}
                  </strong>
                </div>

                <div>
                  <span>Event / Threat</span>
                  <strong>
                    {selectedThreat.event_type || selectedThreat.threat || "Unknown"}
                  </strong>
                </div>

                <div>
                  <span>Severity</span>
                  <strong className={getSeverityClass(selectedThreat.severity)}>
                    {selectedThreat.severity || "Unknown"}
                  </strong>
                </div>

                <div>
                  <span>Detection Method</span>
                  <strong>
                    {selectedThreat.detection_method || "Rule-based event"}
                  </strong>
                </div>

                <div>
                  <span>Time</span>
                  <strong>
                    {formatDate(
                      selectedThreat.detected_at || selectedThreat.timestamp
                    )}
                  </strong>
                </div>

                <div>
                  <span>Description</span>
                  <strong>
                    {selectedThreat.reason ||
                      selectedThreat.description ||
                      "No description available"}
                  </strong>
                </div>

              </div>

            </div>
          )}

        </>
      )}

    </div>
  );
}

export default ThreatMap;
